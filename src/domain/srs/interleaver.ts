import type { SrsCardRecord } from "./scheduler";

export interface InterleaveOptions {
  /** Max number of new cards introduced in one daily session (default: 5) */
  maxNewPerSession?: number;
  /** Minimum card gap between sibling cards sharing the same itemId (default: 3) */
  minSiblingGap?: number;
  /** Lookahead window size for greedy penalty minimization (default: 6) */
  lookahead?: number;
  /** Current timestamp for due filtering */
  now?: Date;
  /** Optional whitelist of itemIds (e.g. when focusing a single curriculum module); extracted chunks stay eligible */
  allowedItemIds?: ReadonlySet<string>;
}

/**
 * Returns true if a card has memory fragility (at least one lapse or last rated Again = 1).
 */
export function isFragileCard(card: SrsCardRecord): boolean {
  return card.lapses > 0 || card.lastRating === 1;
}

function greedyInterleaveCards(
  candidates: readonly SrsCardRecord[],
  minSiblingGap: number,
  lookahead: number,
): SrsCardRecord[] {
  const remaining: SrsCardRecord[] = [...candidates];
  if (remaining.length <= 1) return remaining;

  const result: SrsCardRecord[] = [];

  while (remaining.length > 0) {
    const windowSize = Math.min(lookahead, remaining.length);
    let bestIdx = 0;
    let bestPenalty = Number.POSITIVE_INFINITY;

    for (let i = 0; i < windowSize; i += 1) {
      const candidate = remaining[i]!;
      let penalty = i * 0.25; // Slight bias to keep priority order when ties occur

      // Hard penalty: sibling card (same itemId) within last `minSiblingGap` slots
      for (let back = 1; back <= Math.min(minSiblingGap, result.length); back += 1) {
        const prev = result[result.length - back]!;
        if (prev.itemId === candidate.itemId) {
          penalty += 100 / back;
        }
      }

      // Medium penalty: adjacent card from identical semantic cluster
      const immediatePrev = result[result.length - 1];
      if (immediatePrev && immediatePrev.clusterTag === candidate.clusterTag) {
        penalty += 15;
      }

      // Soft penalty: more than 2 consecutive cards of the exact same modality
      const prevTwo = result.slice(-2);
      if (
        prevTwo.length === 2 &&
        prevTwo[0]!.modality === candidate.modality &&
        prevTwo[1]!.modality === candidate.modality
      ) {
        penalty += 12;
      } else if (immediatePrev && immediatePrev.modality === candidate.modality) {
        penalty += 3;
      }

      if (penalty < bestPenalty) {
        bestPenalty = penalty;
        bestIdx = i;
      }
    }

    const [picked] = remaining.splice(bestIdx, 1);
    result.push(picked!);
  }

  return result;
}

/**
 * Builds an evidence-based SRS session queue (ADR-002 / Nakata & Suzuki 2019):
 * 1. Optionally restricts to `allowedItemIds` (keeping extracted dialogue chunks active).
 * 2. Filters due cards (Learning/Relearning/Review) plus up to `maxNewPerSession` New cards.
 * 3. Interleaves across modalities, avoids adjacent semantic clusters (`clusterTag`),
 *    and enforces a sibling gap (`>= 3`) between cards of the same `itemId`.
 */
export function buildInterleavedQueue(
  allCards: readonly SrsCardRecord[],
  options: InterleaveOptions = {},
): SrsCardRecord[] {
  const maxNew = options.maxNewPerSession ?? 5;
  const minSiblingGap = options.minSiblingGap ?? 3;
  const lookahead = options.lookahead ?? 6;
  const nowMs = (options.now ?? new Date()).getTime();
  const allowedItemIds = options.allowedItemIds;

  const eligibleCards = allowedItemIds
    ? allCards.filter((c) => c.itemType === "chunk" || allowedItemIds.has(c.itemId))
    : allCards;

  const dueCards = eligibleCards
    .filter((c) => c.state !== 0 && new Date(c.dueAt).getTime() <= nowMs)
    .sort((a, b) => {
      // Learning/relearning first, then earliest due
      const aUrgent = a.state === 1 || a.state === 3 ? 0 : 1;
      const bUrgent = b.state === 1 || b.state === 3 ? 0 : 1;
      if (aUrgent !== bUrgent) return aUrgent - bUrgent;
      return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    });

  // Select New cards respecting one modality per itemId first to avoid dumping siblings on day 1
  const rawNew = eligibleCards
    .filter((c) => c.state === 0)
    .sort((a, b) => a.introducedAt.localeCompare(b.introducedAt));

  const selectedNew: SrsCardRecord[] = [];
  const seenNewItems = new Set<string>();
  for (const card of rawNew) {
    if (selectedNew.length >= maxNew) break;
    if (!seenNewItems.has(card.itemId)) {
      selectedNew.push(card);
      seenNewItems.add(card.itemId);
    }
  }
  if (selectedNew.length < maxNew) {
    for (const card of rawNew) {
      if (selectedNew.length >= maxNew) break;
      if (!selectedNew.includes(card)) {
        selectedNew.push(card);
      }
    }
  }

  return greedyInterleaveCards([...dueCards, ...selectedNew], minSiblingGap, lookahead);
}

/**
 * Builds an interleaved reinforcement queue containing only fragile/shaky cards
 * (`lapses > 0` or `lastRating === 1`), ordered by fragility urgency.
 */
export function buildFragileReinforcementQueue(
  allCards: readonly SrsCardRecord[],
  options: Pick<InterleaveOptions, "minSiblingGap" | "lookahead" | "allowedItemIds"> = {},
): SrsCardRecord[] {
  const minSiblingGap = options.minSiblingGap ?? 3;
  const lookahead = options.lookahead ?? 6;
  const allowedItemIds = options.allowedItemIds;

  const eligibleCards = allowedItemIds
    ? allCards.filter((c) => c.itemType === "chunk" || allowedItemIds.has(c.itemId))
    : allCards;

  const fragile = eligibleCards.filter(isFragileCard).sort((a, b) => {
    const aAgain = a.lastRating === 1 ? 0 : 1;
    const bAgain = b.lastRating === 1 ? 0 : 1;
    if (aAgain !== bAgain) return aAgain - bAgain;
    if (b.lapses !== a.lapses) return b.lapses - a.lapses;
    if (a.stability !== b.stability) return a.stability - b.stability;
    return a.dueAt.localeCompare(b.dueAt);
  });

  return greedyInterleaveCards(fragile, minSiblingGap, lookahead);
}

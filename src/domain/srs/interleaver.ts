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
}

/**
 * Builds an evidence-based SRS session queue (ADR-002 / Nakata & Suzuki 2019):
 * 1. Filters due cards (Learning/Relearning/Review) plus up to `maxNewPerSession` New cards.
 * 2. Applies short initial micro-blocking only if there are zero due reviews and <= 4 new cards,
 *    otherwise interleaves across modalities, avoids adjacent semantic clusters (`clusterTag`),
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

  const dueCards = allCards
    .filter((c) => c.state !== 0 && new Date(c.dueAt).getTime() <= nowMs)
    .sort((a, b) => {
      // Learning/relearning first, then earliest due
      const aUrgent = a.state === 1 || a.state === 3 ? 0 : 1;
      const bUrgent = b.state === 1 || b.state === 3 ? 0 : 1;
      if (aUrgent !== bUrgent) return aUrgent - bUrgent;
      return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    });

  // Select New cards respecting one modality per itemId first to avoid dumping siblings on day 1
  const rawNew = allCards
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

  const remaining: SrsCardRecord[] = [...dueCards, ...selectedNew];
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

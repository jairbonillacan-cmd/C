import type { SrsCardRecord, SrsReviewLogRecord } from "./scheduler";

export interface NightSessionConfig {
  maxCards?: number;
  maxMinutes?: number;
  now?: Date;
}

export function isSameLocalDay(isoDate: string, reference: Date): boolean {
  const d = new Date(isoDate);
  return (
    d.getFullYear() === reference.getFullYear() &&
    d.getMonth() === reference.getMonth() &&
    d.getDate() === reference.getDate()
  );
}

/**
 * Selects a low-cognitive-load pre-sleep consolidation batch (ADR-002 / Gais et al. 2006 / Mazza et al. 2016):
 * - STRICTLY ZERO unseen new items (never introduces novel load before sleep).
 * - Only cards already interacted with today (reviewed today or introduced & practiced today).
 * - Prioritizes: (1) items lapsed today, (2) items first learned today, (3) lowest stability seen today.
 * - Prefers audio-first modality when multiple cards exist for the same itemId, avoiding duplicates.
 * - Hard cap: 12 cards (<= 5 min).
 */
export function selectNightConsolidationQueue(
  cards: readonly SrsCardRecord[],
  reviewLogs: readonly SrsReviewLogRecord[],
  config: NightSessionConfig = {},
): SrsCardRecord[] {
  const maxCards = config.maxCards ?? 12;
  const now = config.now ?? new Date();

  const todayLogs = reviewLogs.filter((log) => isSameLocalDay(log.reviewedAt, now));
  const reviewedCardIdsToday = new Set(todayLogs.map((l) => l.cardId));
  const lapsedCardIdsToday = new Set(
    todayLogs.filter((l) => l.rating === 1).map((l) => l.cardId),
  );
  const alreadyNightReviewedItemsToday = new Set(
    todayLogs.filter((l) => l.sessionType === "night").map((l) => l.itemId),
  );

  // Strict rule: zero untouched New cards, and max 1 night consolidation pass per itemId per night
  const eligible = cards.filter((card) => {
    if (card.state === 0 || card.reps === 0) return false;
    const touchedToday =
      reviewedCardIdsToday.has(card.id) ||
      (card.lastReviewAt !== null && isSameLocalDay(card.lastReviewAt, now));
    return touchedToday && !alreadyNightReviewedItemsToday.has(card.itemId);
  });

  // Deduplicate by itemId, preferring audio_comprehension for calm pre-sleep audio-first recall
  const byItem = new Map<string, SrsCardRecord>();
  for (const card of eligible) {
    const existing = byItem.get(card.itemId);
    if (!existing) {
      byItem.set(card.itemId, card);
      continue;
    }
    const currScore = card.modality === "audio_comprehension" ? 2 : card.modality === "hanzi_fading" ? 1 : 0;
    const prevScore =
      existing.modality === "audio_comprehension" ? 2 : existing.modality === "hanzi_fading" ? 1 : 0;
    if (currScore > prevScore) {
      byItem.set(card.itemId, card);
    }
  }

  const prioritized = Array.from(byItem.values()).sort((a, b) => {
    const aLapsed = lapsedCardIdsToday.has(a.id) ? 0 : 1;
    const bLapsed = lapsedCardIdsToday.has(b.id) ? 0 : 1;
    if (aLapsed !== bLapsed) return aLapsed - bLapsed;

    const aNewToday = isSameLocalDay(a.introducedAt, now) ? 0 : 1;
    const bNewToday = isSameLocalDay(b.introducedAt, now) ? 0 : 1;
    if (aNewToday !== bNewToday) return aNewToday - bNewToday;

    return a.stability - b.stability;
  });

  return prioritized.slice(0, maxCards);
}

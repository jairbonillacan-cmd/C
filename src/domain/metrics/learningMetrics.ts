import type { FadingLevel } from "../orthography/pinyinFading";
import {
  computeToneConfusionSummary,
  type ToneConfusionSummary,
  type ToneTrialRecord,
} from "../phonology/tonePairs";
import {
  computeCardRetrievability,
  type SrsCardRecord,
  type SrsReviewLogRecord,
} from "../srs/scheduler";

export interface PinyinIndependenceStats {
  totalActiveItems: number;
  level0FullCount: number;
  level1ToneOnlyCount: number;
  level2PureHanziCount: number;
  /** % of active items at Level 1 or Level 2 (free of Latin letters) */
  independentPercent: number;
  /** % of active items at Level 2 (Pure Hanzi) */
  pureHanziPercent: number;
}

export interface SrsRetentionStats {
  totalReviews: number;
  observedRetentionRate: number | null;
  targetRetentionRate: number;
  medianStabilityDays: number | null;
  averageRetrievability: number | null;
  dueNowCount: number;
  activeCardsCount: number;
}

export interface NightEffectivenessStats {
  nightReviewsCount: number;
  nextDayRecallWithNight: number | null;
  nextDayRecallWithoutNight: number | null;
}

export interface LearningMetricsSnapshot {
  toneSummary: ToneConfusionSummary;
  pinyinIndependence: PinyinIndependenceStats;
  srsRetention: SrsRetentionStats;
  nightEffectiveness: NightEffectivenessStats;
  stabilizedChunksCount: number;
  consolidatedComponentsCount: number;
}

export function getItemFadingLevel(
  itemId: string,
  cards: readonly SrsCardRecord[],
): FadingLevel {
  const relevant = cards.filter(
    (c) =>
      c.itemId === itemId &&
      (c.modality === "hanzi_fading" || c.modality === "cloze_context"),
  );
  if (relevant.length === 0) {
    const anyCard = cards.filter((c) => c.itemId === itemId);
    if (anyCard.length === 0) return 0;
    return Math.max(...anyCard.map((c) => c.fadingLevel)) as FadingLevel;
  }
  return Math.max(...relevant.map((c) => c.fadingLevel)) as FadingLevel;
}

export function computeLearningMetrics(params: {
  cards: readonly SrsCardRecord[];
  reviewLogs: readonly SrsReviewLogRecord[];
  toneTrials: readonly ToneTrialRecord[];
  targetRetention?: number;
  now?: Date;
}): LearningMetricsSnapshot {
  const now = params.now ?? new Date();
  const targetRetention = params.targetRetention ?? 0.9;
  const toneSummary = computeToneConfusionSummary(params.toneTrials);

  // Pinyin independence across active lexemes & chunks
  const lexemeItemIds = new Set(
    params.cards
      .filter((c) => (c.itemType === "lexeme" || c.itemType === "chunk") && c.reps > 0)
      .map((c) => c.itemId),
  );

  let l0 = 0;
  let l1 = 0;
  let l2 = 0;
  for (const itemId of lexemeItemIds) {
    const lvl = getItemFadingLevel(itemId, params.cards);
    if (lvl === 0) l0 += 1;
    else if (lvl === 1) l1 += 1;
    else l2 += 1;
  }
  const totalActiveItems = lexemeItemIds.size;
  const pinyinIndependence: PinyinIndependenceStats = {
    totalActiveItems,
    level0FullCount: l0,
    level1ToneOnlyCount: l1,
    level2PureHanziCount: l2,
    independentPercent:
      totalActiveItems > 0 ? Math.round(((l1 + l2) / totalActiveItems) * 100) : 0,
    pureHanziPercent: totalActiveItems > 0 ? Math.round((l2 / totalActiveItems) * 100) : 0,
  };

  // SRS Retention & stability
  const reviewOnlyLogs = params.reviewLogs.filter((l) => l.stateBefore !== 0);
  const nonLapseLogs = reviewOnlyLogs.filter((l) => l.rating !== 1);
  const observedRetentionRate =
    reviewOnlyLogs.length > 0 ? nonLapseLogs.length / reviewOnlyLogs.length : null;

  const activeCards = params.cards.filter((c) => c.state !== 0 && c.stability > 0);
  const stabilities = activeCards.map((c) => c.stability).sort((a, b) => a - b);
  const medianStabilityDays =
    stabilities.length > 0 ? stabilities[Math.floor(stabilities.length / 2)]! : null;

  const retrievabilities = activeCards.map((c) => computeCardRetrievability(c, now));
  const averageRetrievability =
    retrievabilities.length > 0
      ? retrievabilities.reduce((a, b) => a + b, 0) / retrievabilities.length
      : null;

  const nowMs = now.getTime();
  const dueNowCount = params.cards.filter(
    (c) => c.state !== 0 && new Date(c.dueAt).getTime() <= nowMs,
  ).length;

  // Next-day D+1 retention comparison (with vs without night consolidation)
  const logsByCard = new Map<string, SrsReviewLogRecord[]>();
  for (const log of params.reviewLogs) {
    const list = logsByCard.get(log.cardId) ?? [];
    list.push(log);
    logsByCard.set(log.cardId, list);
  }
  let withNightTotal = 0;
  let withNightPass = 0;
  let noNightTotal = 0;
  let noNightPass = 0;

  for (const list of logsByCard.values()) {
    list.sort((a, b) => a.reviewedAt.localeCompare(b.reviewedAt));
    for (let i = 1; i < list.length; i += 1) {
      const prev = list[i - 1]!;
      const curr = list[i]!;
      const gapHours =
        (new Date(curr.reviewedAt).getTime() - new Date(prev.reviewedAt).getTime()) / 3_600_000;
      if (gapHours >= 6 && gapHours <= 36) {
        const passed = curr.rating !== 1 ? 1 : 0;
        if (prev.sessionType === "night") {
          withNightTotal += 1;
          withNightPass += passed;
        } else {
          noNightTotal += 1;
          noNightPass += passed;
        }
      }
    }
  }

  const nightReviewsCount = params.reviewLogs.filter((l) => l.sessionType === "night").length;

  const stabilizedChunksCount = new Set(
    params.cards
      .filter((c) => c.itemType === "chunk" && c.stability >= 7)
      .map((c) => c.itemId),
  ).size;

  const consolidatedComponentsCount = new Set(
    params.cards
      .filter((c) => c.itemType === "component" && c.stability >= 3)
      .map((c) => c.itemId),
  ).size;

  return {
    toneSummary,
    pinyinIndependence,
    srsRetention: {
      totalReviews: params.reviewLogs.length,
      observedRetentionRate,
      targetRetentionRate: targetRetention,
      medianStabilityDays,
      averageRetrievability,
      dueNowCount,
      activeCardsCount: activeCards.length,
    },
    nightEffectiveness: {
      nightReviewsCount,
      nextDayRecallWithNight: withNightTotal > 0 ? withNightPass / withNightTotal : null,
      nextDayRecallWithoutNight: noNightTotal > 0 ? noNightPass / noNightTotal : null,
    },
    stabilizedChunksCount,
    consolidatedComponentsCount,
  };
}

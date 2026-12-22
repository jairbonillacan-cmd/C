import { MODULE1_GRAMMAR_PATTERNS } from "../../data/module1-patterns";
import type { ExtractedChunkRecord, PatternAttemptRecord } from "../../data/schemas";
import type { ToneTrialRecord } from "../phonology/tonePairs";
import type { SrsCardRecord, SrsReviewLogRecord } from "../srs/scheduler";
import type { LearningMetricsSnapshot } from "./learningMetrics";

export interface SkillRadarAxis {
  id: "tones" | "sandhi" | "vwfa" | "fading" | "srs" | "patterns";
  labelEs: string;
  shortLabelEs: string;
  score: number; // 0..100
  detailEs: string;
}

export interface PatternMasteryStat {
  patternId: string;
  attempts: number;
  correct: number;
  masteryPercent: number;
}

export interface WeeklyDayActivity {
  labelEs: string;
  dateKey: string;
  isToday: boolean;
  isFuture: boolean;
  actionsCount: number;
  active: boolean;
}

export function computePatternMastery(
  attempts: readonly PatternAttemptRecord[],
): Record<string, PatternMasteryStat> {
  const byPattern = new Map<string, PatternAttemptRecord[]>();
  for (const att of attempts) {
    const list = byPattern.get(att.patternId) ?? [];
    list.push(att);
    byPattern.set(att.patternId, list);
  }

  const result: Record<string, PatternMasteryStat> = {};
  for (const pat of MODULE1_GRAMMAR_PATTERNS) {
    const list = (byPattern.get(pat.id) ?? []).slice(-6);
    const total = list.length;
    const correct = list.filter((a) => a.correct).length;
    // Scale gently up to 100% once at least 3 exercises are answered accurately
    const confidenceWeight = Math.min(1, total / 3);
    const masteryPercent =
      total > 0 ? Math.round((correct / total) * confidenceWeight * 100) : 0;
    result[pat.id] = {
      patternId: pat.id,
      attempts: (byPattern.get(pat.id) ?? []).length,
      correct: (byPattern.get(pat.id) ?? []).filter((a) => a.correct).length,
      masteryPercent,
    };
  }
  return result;
}

/**
 * Computes the 6-axis neurocognitive skill radar (inspired by Lemma's multi-skill profile,
 * grounded 100% in C's local IndexedDB learning telemetry).
 */
export function computeSkillRadar(params: {
  metrics: LearningMetricsSnapshot;
  cards: readonly SrsCardRecord[];
  toneTrials: readonly ToneTrialRecord[];
  extractedChunks: readonly ExtractedChunkRecord[];
  patternAttempts: readonly PatternAttemptRecord[];
}): SkillRadarAxis[] {
  const { metrics, cards, toneTrials, extractedChunks, patternAttempts } = params;

  // 1. Oído Tonal (HVPT)
  const toneAcc = metrics.toneSummary.overallAccuracy ?? 0;
  const pairsTested = Object.values(metrics.toneSummary.pairStats).filter(
    (s) => s.attempts > 0,
  ).length;
  const toneCoverage = Math.min(1, pairsTested / 12);
  const tonesScore =
    toneTrials.length > 0
      ? Math.round(toneAcc * 70 + toneCoverage * 30)
      : 0;

  // 2. Tone Sandhi
  const sandhiTrials = toneTrials.filter((t) => t.isSandhi);
  const sandhiAcc =
    sandhiTrials.length > 0
      ? sandhiTrials.filter((t) => t.correct).length / sandhiTrials.length
      : 0;
  const sandhiCardsStudied = cards.filter(
    (c) => c.modality === "sandhi_contrast" && c.reps > 0,
  ).length;
  const sandhiScore =
    sandhiTrials.length > 0 || sandhiCardsStudied > 0
      ? Math.min(100, Math.round(sandhiAcc * 75 + Math.min(1, sandhiCardsStudied / 4) * 25))
      : 0;

  // 3. Forma Hanzi (VWFA)
  const activeLexemes = new Set(
    cards.filter((c) => c.itemType === "lexeme" && c.reps > 0).map((c) => c.itemId),
  ).size;
  const activeComps = new Set(
    cards.filter((c) => c.itemType === "component" && c.reps > 0).map((c) => c.itemId),
  ).size;
  const vwfaScore = Math.min(
    100,
    Math.round(Math.min(1, activeLexemes / 25) * 70 + Math.min(1, activeComps / 8) * 30),
  );

  // 4. Independencia del Pinyin (Progressive Fading)
  const pi = metrics.pinyinIndependence;
  const fadingScore = Math.min(
    100,
    Math.round(pi.independentPercent * 0.65 + pi.pureHanziPercent * 0.35),
  );

  // 5. Memoria FSRS-6
  const srsRet = metrics.srsRetention.observedRetentionRate ?? 0;
  const srsActiveRatio = Math.min(1, metrics.srsRetention.activeCardsCount / 25);
  const srsScore =
    metrics.srsRetention.totalReviews > 0
      ? Math.round(
          (metrics.srsRetention.observedRetentionRate !== null ? srsRet : 0.75) * 65 +
            srsActiveRatio * 35,
        )
      : 0;

  // 6. Patrones y Contexto
  const patMap = computePatternMastery(patternAttempts);
  const patValues = Object.values(patMap).map((p) => p.masteryPercent);
  const avgPatternMastery =
    patValues.length > 0
      ? patValues.reduce((a, b) => a + b, 0) / patValues.length
      : 0;
  const chunkBonus = Math.min(1, extractedChunks.length / 5) * 30;
  const patternsScore = Math.min(100, Math.round(avgPatternMastery * 0.7 + chunkBonus));

  return [
    {
      id: "tones",
      labelEs: "Oído Tonal (HVPT)",
      shortLabelEs: "Tonos",
      score: tonesScore,
      detailEs:
        toneTrials.length > 0
          ? `${Math.round(toneAcc * 100)}% acierto · ${pairsTested}/20 pares`
          : "Sin ensayos todavía",
    },
    {
      id: "sandhi",
      labelEs: "Tone Sandhi",
      shortLabelEs: "Sandhi",
      score: sandhiScore,
      detailEs:
        sandhiTrials.length > 0
          ? `${Math.round(sandhiAcc * 100)}% en ensayos sandhi`
          : `${sandhiCardsStudied} tarjetas sandhi`,
    },
    {
      id: "vwfa",
      labelEs: "Forma Hanzi (VWFA)",
      shortLabelEs: "Hanzi",
      score: vwfaScore,
      detailEs: `${activeLexemes} palabras · ${activeComps} componentes`,
    },
    {
      id: "fading",
      labelEs: "Sin Pinyin (Fading)",
      shortLabelEs: "Sin Pinyin",
      score: fadingScore,
      detailEs: `${pi.independentPercent}% sin letras latinas`,
    },
    {
      id: "srs",
      labelEs: "Memoria FSRS-6",
      shortLabelEs: "Memoria",
      score: srsScore,
      detailEs:
        metrics.srsRetention.observedRetentionRate !== null
          ? `${Math.round(srsRet * 100)}% retención real`
          : `${metrics.srsRetention.totalReviews} repasos`,
    },
    {
      id: "patterns",
      labelEs: "Patrones y Contexto",
      shortLabelEs: "Patrones",
      score: patternsScore,
      detailEs: `${Math.round(avgPatternMastery)}% patrones · ${extractedChunks.length} chunks`,
    },
  ];
}

const WEEKDAY_LABELS_ES = ["L", "M", "X", "J", "V", "S", "D"] as const;

function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Calm current-week activity strip (Mon–Sun) inspired by Lemma's weekly view —
 * explicitly NO multi-day streak counter or broken-streak penalty.
 */
export function computeWeeklyActivityStrip(params: {
  reviewLogs: readonly SrsReviewLogRecord[];
  toneTrials: readonly ToneTrialRecord[];
  patternAttempts: readonly PatternAttemptRecord[];
  now?: Date;
}): WeeklyDayActivity[] {
  const now = params.now ?? new Date();
  const todayKey = toLocalDateKey(now);

  // Monday of current local week
  const jsDay = now.getDay(); // 0=Sun..6=Sat
  const offsetFromMonday = jsDay === 0 ? 6 : jsDay - 1;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offsetFromMonday);

  const counts = new Map<string, number>();
  const tally = (iso: string) => {
    const key = toLocalDateKey(new Date(iso));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  };
  for (const log of params.reviewLogs) tally(log.reviewedAt);
  for (const t of params.toneTrials) tally(t.createdAt);
  for (const p of params.patternAttempts) tally(p.createdAt);

  return WEEKDAY_LABELS_ES.map((labelEs, idx) => {
    const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    const dateKey = toLocalDateKey(date);
    const actionsCount = counts.get(dateKey) ?? 0;
    return {
      labelEs,
      dateKey,
      isToday: dateKey === todayKey,
      isFuture: dateKey > todayKey,
      actionsCount,
      active: actionsCount > 0,
    };
  });
}

export interface FsrsForecastDay {
  offsetDays: number;
  labelEs: string;
  dueCount: number;
}

/**
 * Projects upcoming FSRS-6 review workload over the next 7 calendar days
 * (Day 0 includes overdue + due today; excludes untouched New cards).
 */
export function computeUpcomingFsrsForecast(
  cards: readonly SrsCardRecord[],
  now: Date = new Date(),
): FsrsForecastDay[] {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const DAY_MS = 86_400_000;
  const counts = [0, 0, 0, 0, 0, 0, 0];

  for (const card of cards) {
    if (card.state === 0) continue;
    const dueMs = new Date(card.dueAt).getTime();
    if (dueMs < startOfToday + DAY_MS) {
      counts[0] = (counts[0] ?? 0) + 1;
    } else {
      const diffDays = Math.floor((dueMs - startOfToday) / DAY_MS);
      if (diffDays >= 1 && diffDays <= 6) {
        counts[diffDays] = (counts[diffDays] ?? 0) + 1;
      }
    }
  }

  return counts.map((dueCount, idx) => ({
    offsetDays: idx,
    labelEs: idx === 0 ? "Hoy" : `+${idx}d`,
    dueCount,
  }));
}

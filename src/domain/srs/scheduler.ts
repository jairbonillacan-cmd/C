import {
  Rating,
  State,
  dateChrono,
  defaultLearningSteps,
  defaultRelearningSteps,
  defineScheduler,
  schedulerDesiredRetentionMiddleware,
  schedulerFuzzingMiddleware,
  schedulerLearningStepsMiddleware,
  schedulerMaximumIntervalMiddleware,
  schedulerMonotonicIntervalMiddleware,
  schedulerScheduledDaysMiddleware,
  schedulerStatsMiddleware,
  type Grade,
  type StepUnit,
} from "ts-fsrs";
import {
  FSRS6Model,
  FSRS6_DEFAULT_WEIGHTS,
  forgettingCurve,
  migrateFSRS6Parameters,
} from "ts-fsrs/models/fsrs-6";
import { computeFadingLevel, type FadingLevel } from "../orthography/pinyinFading";

export type SrsModality =
  | "audio_comprehension"
  | "hanzi_fading"
  | "cloze_context"
  | "sandhi_contrast";

export type SrsSessionType = "daily" | "night";

export type SrsRatingValue = 1 | 2 | 3 | 4;

export interface SrsCardRecord {
  id: string;
  itemId: string;
  itemType: "lexeme" | "component" | "chunk";
  modality: SrsModality;
  clusterTag: string;
  /** FSRS-6 memory & scheduling fields */
  state: 0 | 1 | 2 | 3; // 0=New, 1=Learning, 2=Review, 3=Relearning
  dueAt: string; // ISO UTC
  lastReviewAt: string | null;
  stability: number;
  difficulty: number;
  scheduledDays: number;
  learningStep: number;
  reps: number;
  lapses: number;
  /** App domain fields */
  fadingLevel: FadingLevel;
  lastRating?: SrsRatingValue;
  introducedAt: string;
  updatedAt: string;
  deviceId: string;
}

export interface SrsReviewLogRecord {
  id?: number;
  clientEventId: string;
  cardId: string;
  itemId: string;
  modality: SrsModality;
  rating: SrsRatingValue;
  stateBefore: 0 | 1 | 2 | 3;
  stateAfter: 0 | 1 | 2 | 3;
  stabilityBefore: number;
  stabilityAfter: number;
  difficultyAfter: number;
  scheduledDays: number;
  sessionType: SrsSessionType;
  reviewedAt: string;
}

export interface SrsSchedulerOptions {
  desiredRetention?: number;
  enableFuzz?: boolean;
  maximumInterval?: number;
  learningSteps?: readonly StepUnit[];
  relearningSteps?: readonly StepUnit[];
  weights?: readonly number[];
}

export interface RatingPreview {
  rating: SrsRatingValue;
  labelEs: string;
  shortcut: string;
  nextDueAt: string;
  intervalLabelEs: string;
  scheduledDays: number;
  nextFadingLevel: FadingLevel;
}

const FSRS6_SCHEDULER_DEF = defineScheduler({
  model: FSRS6Model,
  chrono: dateChrono,
}).use(
  schedulerDesiredRetentionMiddleware,
  schedulerFuzzingMiddleware,
  schedulerStatsMiddleware,
  schedulerScheduledDaysMiddleware,
  schedulerLearningStepsMiddleware,
  schedulerMaximumIntervalMiddleware,
  schedulerMonotonicIntervalMiddleware,
);

export function createFsrs6Scheduler(options: SrsSchedulerOptions = {}) {
  const desiredRetention = options.desiredRetention ?? 0.9;
  const enableFuzz = options.enableFuzz ?? true;
  const maximumInterval = options.maximumInterval ?? 36500;
  const learningSteps = options.learningSteps ?? defaultLearningSteps;
  const relearningSteps = options.relearningSteps ?? defaultRelearningSteps;
  const enableShortTerm = true;
  const weights = migrateFSRS6Parameters(
    options.weights ? Array.from(options.weights) : Array.from(FSRS6_DEFAULT_WEIGHTS),
  );

  return FSRS6_SCHEDULER_DEF.create({
    config: {
      fractionalDays: false,
      weights,
      enableShortTerm,
      numRelearningSteps: relearningSteps.length,
      desiredRetention,
      learningSteps: Array.from(learningSteps),
      relearningSteps: Array.from(relearningSteps),
      graduatingInterval: 1,
      allowModelOverride: false,
      enableFuzz,
      maximumInterval,
      clearStatsOnForget: false,
    },
  });
}

function stateToScheduleStatus(
  state: 0 | 1 | 2 | 3,
): "new" | "learning" | "review" {
  switch (state) {
    case 0:
      return "new";
    case 1:
    case 3:
      return "learning";
    case 2:
      return "review";
  }
}

function toFsrsCardInput(card: SrsCardRecord) {
  return {
    cardId: card.id,
    state: card.state as State,
    scheduleStatus: stateToScheduleStatus(card.state),
    dueAt: new Date(card.dueAt),
    lastReviewAt: card.lastReviewAt ? new Date(card.lastReviewAt) : null,
    stability: card.state === 0 && card.reps === 0 ? 0 : Math.max(0.01, card.stability),
    difficulty: card.state === 0 && card.reps === 0 ? 0 : Math.max(1, Math.min(10, card.difficulty)),
    scheduledDays: card.scheduledDays,
    learningStep: card.learningStep,
    reps: card.reps,
    lapses: card.lapses,
  };
}

export function createNewSrsCard(params: {
  id: string;
  itemId: string;
  itemType: "lexeme" | "component" | "chunk";
  modality: SrsModality;
  clusterTag: string;
  now?: Date;
  deviceId?: string;
}): SrsCardRecord {
  const now = params.now ?? new Date();
  const iso = now.toISOString();
  return {
    id: params.id,
    itemId: params.itemId,
    itemType: params.itemType,
    modality: params.modality,
    clusterTag: params.clusterTag,
    state: 0,
    dueAt: iso,
    lastReviewAt: null,
    stability: 0,
    difficulty: 0,
    scheduledDays: 0,
    learningStep: 0,
    reps: 0,
    lapses: 0,
    fadingLevel: 0,
    introducedAt: iso,
    updatedAt: iso,
    deviceId: params.deviceId ?? "local",
  };
}

export function formatIntervalEs(from: Date, to: Date): string {
  const diffMs = Math.max(0, to.getTime() - from.getTime());
  const minutes = Math.round(diffMs / 60_000);
  if (minutes < 1) return "< 1 min";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.round(diffMs / 86_400_000);
  if (days === 1) return "1 día";
  if (days < 14) return `${days} días`;
  const weeks = Math.round(days / 7);
  if (days < 60) return `${weeks} sem.`;
  const months = Math.round(days / 30);
  return `${months} mes${months === 1 ? "" : "es"}`;
}

const RATING_META: Record<SrsRatingValue, { grade: Grade; labelEs: string; shortcut: string }> = {
  1: { grade: Rating.Again, labelEs: "Otra vez", shortcut: "1" },
  2: { grade: Rating.Hard, labelEs: "Difícil", shortcut: "2" },
  3: { grade: Rating.Good, labelEs: "Bien", shortcut: "3" },
  4: { grade: Rating.Easy, labelEs: "Fácil", shortcut: "4" },
};

export function previewSrsRatings(
  card: SrsCardRecord,
  now: Date = new Date(),
  options: SrsSchedulerOptions = {},
): RatingPreview[] {
  const scheduler = createFsrs6Scheduler({ ...options, enableFuzz: false });
  const inputCard = toFsrsCardInput(card);
  const previews = Array.from(scheduler.preview({ card: inputCard, now }));

  const byGrade = new Map<number, (typeof previews)[number]>();
  for (const item of previews) {
    byGrade.set(item.grade, item);
  }

  return ([1, 2, 3, 4] as SrsRatingValue[]).map((rating) => {
    const meta = RATING_META[rating];
    const item = byGrade.get(meta.grade)!;
    const nextStability = item.card.stability ?? 0;
    const nextFading = computeFadingLevel({
      reps: item.card.reps,
      stability: nextStability,
      lapses: item.card.lapses,
      lastRating: rating,
      previousLevel: card.fadingLevel,
    });
    return {
      rating,
      labelEs: meta.labelEs,
      shortcut: meta.shortcut,
      nextDueAt: item.card.dueAt.toISOString(),
      intervalLabelEs: formatIntervalEs(now, item.card.dueAt),
      scheduledDays: item.card.scheduledDays,
      nextFadingLevel: nextFading,
    };
  });
}

export function reviewSrsCard(params: {
  card: SrsCardRecord;
  rating: SrsRatingValue;
  sessionType: SrsSessionType;
  now?: Date;
  options?: SrsSchedulerOptions;
  eventId?: string;
}): { updatedCard: SrsCardRecord; reviewLog: SrsReviewLogRecord } {
  const now = params.now ?? new Date();
  const scheduler = createFsrs6Scheduler(params.options);
  const meta = RATING_META[params.rating];
  const inputCard = toFsrsCardInput(params.card);
  const result = scheduler.review({
    card: inputCard,
    grade: meta.grade,
    now,
  });

  const nextStability = result.card.stability ?? 0;
  const nextDifficulty = result.card.difficulty ?? 0;
  const nextFadingLevel = computeFadingLevel({
    reps: result.card.reps,
    stability: nextStability,
    lapses: result.card.lapses,
    lastRating: params.rating,
    previousLevel: params.card.fadingLevel,
  });

  const isoNow = now.toISOString();

  const updatedCard: SrsCardRecord = {
    ...params.card,
    state: result.card.state as 0 | 1 | 2 | 3,
    dueAt: result.card.dueAt.toISOString(),
    lastReviewAt: isoNow,
    stability: Number(nextStability.toFixed(4)),
    difficulty: Number(nextDifficulty.toFixed(4)),
    scheduledDays: result.card.scheduledDays,
    learningStep: result.card.learningStep,
    reps: result.card.reps,
    lapses: result.card.lapses,
    fadingLevel: nextFadingLevel,
    lastRating: params.rating,
    updatedAt: isoNow,
  };

  const reviewLog: SrsReviewLogRecord = {
    clientEventId:
      params.eventId ??
      (typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `rev-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`),
    cardId: params.card.id,
    itemId: params.card.itemId,
    modality: params.card.modality,
    rating: params.rating,
    stateBefore: params.card.state,
    stateAfter: updatedCard.state,
    stabilityBefore: params.card.stability,
    stabilityAfter: updatedCard.stability,
    difficultyAfter: updatedCard.difficulty,
    scheduledDays: updatedCard.scheduledDays,
    sessionType: params.sessionType,
    reviewedAt: isoNow,
  };

  return { updatedCard, reviewLog };
}

export function computeCardRetrievability(
  card: SrsCardRecord,
  now: Date = new Date(),
  weights: readonly number[] = FSRS6_DEFAULT_WEIGHTS,
): number {
  if (card.state === 0 || card.stability <= 0 || !card.lastReviewAt) {
    return 0;
  }
  const elapsedDays = Math.max(
    0,
    (now.getTime() - new Date(card.lastReviewAt).getTime()) / 86_400_000,
  );
  return forgettingCurve(weights, elapsedDays, card.stability);
}

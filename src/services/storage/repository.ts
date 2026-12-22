import type {
  ExtractedChunkRecord,
  PatternAttemptRecord,
  UserSettings,
} from "../../data/schemas";
import type { ToneTrialRecord } from "../../domain/phonology/tonePairs";
import type { SrsCardRecord, SrsReviewLogRecord } from "../../domain/srs/scheduler";

export interface FullLearningState {
  cards: SrsCardRecord[];
  reviewLogs: SrsReviewLogRecord[];
  toneTrials: ToneTrialRecord[];
  extractedChunks: ExtractedChunkRecord[];
  patternAttempts: PatternAttemptRecord[];
  userSettings: UserSettings;
}

/**
 * Storage port decoupling domain & UI from IndexedDB/Dexie (ADR-005).
 * Enables clean unit/integration tests and future remote sync adapters (e.g. Cloudflare D1).
 */
export interface LearningRepository {
  initialize(): Promise<FullLearningState>;
  getAllState(): Promise<FullLearningState>;
  saveCardAndLog(card: SrsCardRecord, log: SrsReviewLogRecord): Promise<void>;
  undoReview(previousCard: SrsCardRecord, clientEventId: string): Promise<void>;
  upsertCards(cards: SrsCardRecord[]): Promise<void>;
  addToneTrial(trial: ToneTrialRecord): Promise<void>;
  addPatternAttempt(attempt: PatternAttemptRecord): Promise<void>;
  extractDialogueChunk(
    chunk: ExtractedChunkRecord,
    newCards: SrsCardRecord[],
  ): Promise<{ alreadyExists: boolean }>;
  saveUserSettings(settings: UserSettings): Promise<void>;
  replaceAllData(state: FullLearningState): Promise<void>;
  resetAllProgress(): Promise<FullLearningState>;
}

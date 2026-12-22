import Dexie, { type EntityTable } from "dexie";
import { buildInitialSeedCards } from "../../data/curriculumIndex";
import type {
  ExtractedChunkRecord,
  PatternAttemptRecord,
  UserSettings,
} from "../../data/schemas";
import type { ToneTrialRecord } from "../../domain/phonology/tonePairs";
import type { SrsCardRecord, SrsReviewLogRecord } from "../../domain/srs/scheduler";
import type { FullLearningState, LearningRepository } from "./repository";

class MandarinDatabase extends Dexie {
  cards!: EntityTable<SrsCardRecord, "id">;
  reviewLogs!: EntityTable<SrsReviewLogRecord, "id">;
  toneTrials!: EntityTable<ToneTrialRecord, "id">;
  extractedChunks!: EntityTable<ExtractedChunkRecord, "id">;
  patternAttempts!: EntityTable<PatternAttemptRecord, "id">;
  userSettings!: EntityTable<UserSettings, "key">;

  constructor(name = "C_MandarinDB") {
    super(name);
    this.version(1).stores({
      cards: "id, itemId, itemType, modality, state, dueAt, [state+dueAt], updatedAt",
      reviewLogs: "++id, clientEventId, cardId, itemId, reviewedAt, sessionType, [itemId+reviewedAt]",
      toneTrials: "++id, clientEventId, pairKey, expectedPair, chosenPair, createdAt, [pairKey+createdAt]",
      extractedChunks: "id, dialogueId, turnId, createdAt",
      userSettings: "key",
    });
    this.version(2).stores({
      patternAttempts: "++id, clientEventId, patternId, createdAt",
    });
  }
}

export function createDefaultUserSettings(deviceId?: string): UserSettings {
  const id =
    deviceId ??
    (typeof crypto !== "undefined" && "randomUUID" in crypto
      ? `dev-${crypto.randomUUID().slice(0, 12)}`
      : `dev-${Date.now().toString(36)}`);
  return {
    key: "profile",
    onboardingCompleted: false,
    themeId: "obsidian",
    colorScheme: "system",
    desiredRetention: 0.9,
    playbackRate: 1,
    maxNewPerSession: 5,
    activeModuleFocus: "all",
    nightModeAutoTheme: true,
    deviceId: id,
    updatedAt: new Date().toISOString(),
  };
}

export class DexieLearningRepository implements LearningRepository {
  private readonly db: MandarinDatabase;
  private readonly channel: BroadcastChannel | null;

  constructor(dbName = "C_MandarinDB") {
    this.db = new MandarinDatabase(dbName);
    this.channel =
      typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("c-mandarin-sync") : null;
  }

  subscribeExternalChanges(onChange: () => void): () => void {
    if (!this.channel) return () => {};
    const handler = () => onChange();
    this.channel.addEventListener("message", handler);
    return () => this.channel?.removeEventListener("message", handler);
  }

  private notifyTabs() {
    try {
      this.channel?.postMessage({ type: "state-updated", at: Date.now() });
    } catch {
      // Ignore closed channel
    }
  }

  async initialize(): Promise<FullLearningState> {
    // Request durable local storage silently when supported (ADR-005)
    try {
      if (typeof navigator !== "undefined" && navigator.storage?.persist) {
        void navigator.storage.persist();
      }
    } catch {
      // Non-critical
    }

    await this.db.transaction("rw", this.db.userSettings, this.db.cards, async () => {
      let settings = await this.db.userSettings.get("profile");
      if (!settings) {
        settings = createDefaultUserSettings();
        await this.db.userSettings.put(settings);
      }

      const existingIds = new Set(await this.db.cards.toCollection().primaryKeys());
      const seedCards = buildInitialSeedCards(new Date(), settings.deviceId);
      const missingSeedCards = seedCards.filter((card) => !existingIds.has(card.id));
      if (missingSeedCards.length > 0) {
        await this.db.cards.bulkPut(missingSeedCards);
      }
    });

    return this.getAllState();
  }

  async getAllState(): Promise<FullLearningState> {
    const [cards, reviewLogs, toneTrials, extractedChunks, patternAttempts, existingSettings] =
      await Promise.all([
        this.db.cards.toArray(),
        this.db.reviewLogs.orderBy("reviewedAt").toArray(),
        this.db.toneTrials.orderBy("createdAt").toArray(),
        this.db.extractedChunks.orderBy("createdAt").toArray(),
        this.db.patternAttempts.orderBy("createdAt").toArray(),
        this.db.userSettings.get("profile"),
      ]);

    const userSettings: UserSettings = existingSettings
      ? {
          ...existingSettings,
          activeModuleFocus: existingSettings.activeModuleFocus ?? "all",
          maxNewPerSession: existingSettings.maxNewPerSession ?? 5,
        }
      : createDefaultUserSettings();
    return {
      cards,
      reviewLogs,
      toneTrials,
      extractedChunks,
      patternAttempts,
      userSettings,
    };
  }

  async saveCardAndLog(card: SrsCardRecord, log: SrsReviewLogRecord): Promise<void> {
    await this.db.transaction("rw", this.db.cards, this.db.reviewLogs, async () => {
      await this.db.cards.put(card);
      await this.db.reviewLogs.add(log);
    });
    this.notifyTabs();
  }

  async undoReview(previousCard: SrsCardRecord, clientEventId: string): Promise<void> {
    await this.db.transaction("rw", this.db.cards, this.db.reviewLogs, async () => {
      await this.db.cards.put(previousCard);
      await this.db.reviewLogs.where("clientEventId").equals(clientEventId).delete();
    });
    this.notifyTabs();
  }

  async upsertCards(cards: SrsCardRecord[]): Promise<void> {
    await this.db.cards.bulkPut(cards);
    this.notifyTabs();
  }

  async addToneTrial(trial: ToneTrialRecord): Promise<void> {
    await this.db.toneTrials.add(trial);
    this.notifyTabs();
  }

  async addPatternAttempt(attempt: PatternAttemptRecord): Promise<void> {
    await this.db.patternAttempts.add(attempt);
    this.notifyTabs();
  }

  async extractDialogueChunk(
    chunk: ExtractedChunkRecord,
    newCards: SrsCardRecord[],
  ): Promise<{ alreadyExists: boolean }> {
    let alreadyExists = false;
    await this.db.transaction("rw", this.db.extractedChunks, this.db.cards, async () => {
      const existing = await this.db.extractedChunks.get(chunk.id);
      if (existing) {
        alreadyExists = true;
        return;
      }
      await this.db.extractedChunks.put(chunk);
      await this.db.cards.bulkPut(newCards);
    });
    if (!alreadyExists) this.notifyTabs();
    return { alreadyExists };
  }

  async saveUserSettings(settings: UserSettings): Promise<void> {
    await this.db.userSettings.put({
      ...settings,
      updatedAt: new Date().toISOString(),
    });
    this.notifyTabs();
  }

  async replaceAllData(state: FullLearningState): Promise<void> {
    await this.db.transaction(
      "rw",
      [
        this.db.cards,
        this.db.reviewLogs,
        this.db.toneTrials,
        this.db.extractedChunks,
        this.db.patternAttempts,
        this.db.userSettings,
      ],
      async () => {
        await Promise.all([
          this.db.cards.clear(),
          this.db.reviewLogs.clear(),
          this.db.toneTrials.clear(),
          this.db.extractedChunks.clear(),
          this.db.patternAttempts.clear(),
          this.db.userSettings.clear(),
        ]);
        await Promise.all([
          this.db.cards.bulkPut(state.cards),
          this.db.reviewLogs.bulkAdd(state.reviewLogs.map(({ id: _id, ...rest }) => rest)),
          this.db.toneTrials.bulkAdd(state.toneTrials.map(({ id: _id, ...rest }) => rest)),
          this.db.extractedChunks.bulkPut(state.extractedChunks),
          this.db.patternAttempts.bulkAdd(
            (state.patternAttempts ?? []).map(({ id: _id, ...rest }) => rest),
          ),
          this.db.userSettings.put(state.userSettings),
        ]);
      },
    );
    this.notifyTabs();
  }

  async resetAllProgress(): Promise<FullLearningState> {
    const prevSettings = await this.db.userSettings.get("profile");
    const freshSettings = createDefaultUserSettings(prevSettings?.deviceId);
    const seedCards = buildInitialSeedCards(new Date(), freshSettings.deviceId);
    const freshState: FullLearningState = {
      cards: seedCards,
      reviewLogs: [],
      toneTrials: [],
      extractedChunks: [],
      patternAttempts: [],
      userSettings: freshSettings,
    };
    await this.replaceAllData(freshState);
    return this.getAllState();
  }

  async close(): Promise<void> {
    this.channel?.close();
    this.db.close();
  }
}

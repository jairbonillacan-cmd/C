import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  ExtractedChunkRecord,
  PatternAttemptRecord,
  UserSettings,
} from "../data/schemas";
import {
  computeLearningMetrics,
  computeTodaySessionProgress,
} from "../domain/metrics/learningMetrics";
import {
  computePatternMastery,
  computeSkillRadar,
  computeUpcomingFsrsForecast,
  computeWeeklyActivityStrip,
} from "../domain/metrics/skillRadar";
import type { ToneTrialRecord } from "../domain/phonology/tonePairs";
import { buildInterleavedQueue } from "../domain/srs/interleaver";
import { selectNightConsolidationQueue } from "../domain/srs/nightMode";
import {
  createNewSrsCard,
  reviewSrsCard,
  type SrsCardRecord,
  type SrsRatingValue,
  type SrsSessionType,
} from "../domain/srs/scheduler";
import {
  importValidatedBackup,
  serializeBackup,
} from "../services/storage/backupService";
import { DexieLearningRepository } from "../services/storage/dexieRepository";
import type { FullLearningState } from "../services/storage/repository";

interface UndoReviewEntry {
  previousCard: SrsCardRecord;
  clientEventId: string;
  sessionType: SrsSessionType;
}

export function useLearningStore() {
  const repoRef = useRef<DexieLearningRepository | null>(null);
  const [state, setState] = useState<FullLearningState | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorEs, setErrorEs] = useState<string | null>(null);
  const [undoStack, setUndoStack] = useState<UndoReviewEntry[]>([]);

  const reload = useCallback(async () => {
    if (!repoRef.current) return;
    const fresh = await repoRef.current.getAllState();
    setState(fresh);
  }, []);

  useEffect(() => {
    const repo = new DexieLearningRepository("C_MandarinDB");
    repoRef.current = repo;
    let active = true;

    repo
      .initialize()
      .then((initial) => {
        if (!active) return;
        setState(initial);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setErrorEs("No se pudo abrir la base de datos local (IndexedDB).");
        setLoading(false);
      });

    const unsub = repo.subscribeExternalChanges(() => {
      void reload();
    });

    return () => {
      active = false;
      unsub();
      void repo.close();
    };
  }, [reload]);

  const recordToneTrial = useCallback(
    async (trial: Omit<ToneTrialRecord, "id" | "clientEventId" | "createdAt">) => {
      if (!repoRef.current) return;
      const entry: ToneTrialRecord = {
        ...trial,
        clientEventId:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `tone-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      await repoRef.current.addToneTrial(entry);
      await reload();
    },
    [reload],
  );

  const recordPatternAttempt = useCallback(
    async (attempt: Omit<PatternAttemptRecord, "id" | "clientEventId" | "createdAt">) => {
      if (!repoRef.current) return;
      const entry: PatternAttemptRecord = {
        ...attempt,
        clientEventId:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `pat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      };
      await repoRef.current.addPatternAttempt(entry);
      await reload();
    },
    [reload],
  );

  const submitSrsReview = useCallback(
    async (card: SrsCardRecord, rating: SrsRatingValue, sessionType: SrsSessionType) => {
      if (!repoRef.current || !state) return null;
      const { updatedCard, reviewLog } = reviewSrsCard({
        card,
        rating,
        sessionType,
        now: new Date(),
        options: {
          desiredRetention: state.userSettings.desiredRetention,
          enableFuzz: true,
        },
      });
      await repoRef.current.saveCardAndLog(updatedCard, reviewLog);
      setUndoStack((prev) => [
        ...prev.slice(-19),
        {
          previousCard: card,
          clientEventId: reviewLog.clientEventId,
          sessionType,
        },
      ]);
      await reload();
      return { updatedCard, reviewLog };
    },
    [reload, state],
  );

  const canUndoDailyReview = useMemo(
    () => undoStack.some((entry) => entry.sessionType === "daily"),
    [undoStack],
  );

  const undoLastDailyReview = useCallback(async () => {
    if (!repoRef.current) return false;
    let targetIndex = -1;
    for (let i = undoStack.length - 1; i >= 0; i -= 1) {
      if (undoStack[i]?.sessionType === "daily") {
        targetIndex = i;
        break;
      }
    }
    if (targetIndex === -1) return false;
    const entry = undoStack[targetIndex]!;
    await repoRef.current.undoReview(entry.previousCard, entry.clientEventId);
    setUndoStack((prev) => prev.filter((_, idx) => idx !== targetIndex));
    await reload();
    return true;
  }, [reload, undoStack]);

  const extractChunkToSrs = useCallback(
    async (params: {
      dialogueId: string;
      turnId: string;
      hanzi: string;
      syllables: ExtractedChunkRecord["syllables"];
      meaningEs: string;
      contextSentenceHanzi: string;
      contextSentenceEs: string;
      audioKey: string;
    }) => {
      if (!repoRef.current || !state) return { alreadyExists: false };
      const now = new Date();
      const iso = now.toISOString();
      const id = `chunk:${params.dialogueId}:${params.hanzi}`;
      const chunk: ExtractedChunkRecord = {
        id,
        dialogueId: params.dialogueId,
        turnId: params.turnId,
        hanzi: params.hanzi,
        syllables: params.syllables,
        meaningEs: params.meaningEs,
        contextSentenceHanzi: params.contextSentenceHanzi,
        contextSentenceEs: params.contextSentenceEs,
        audioKey: params.audioKey,
        createdAt: iso,
        updatedAt: iso,
        deviceId: state.userSettings.deviceId,
      };
      const newCards: SrsCardRecord[] = [
        createNewSrsCard({
          id: `card:${id}:audio_comprehension`,
          itemId: id,
          itemType: "chunk",
          modality: "audio_comprehension",
          clusterTag: `dialogue-${params.dialogueId}`,
          now,
          deviceId: state.userSettings.deviceId,
        }),
        createNewSrsCard({
          id: `card:${id}:cloze_context`,
          itemId: id,
          itemType: "chunk",
          modality: "cloze_context",
          clusterTag: `dialogue-${params.dialogueId}`,
          now: new Date(now.getTime() + 150),
          deviceId: state.userSettings.deviceId,
        }),
      ];

      const res = await repoRef.current.extractDialogueChunk(chunk, newCards);
      await reload();
      return res;
    },
    [reload, state],
  );

  const updateSettings = useCallback(
    async (patch: Partial<Omit<UserSettings, "key" | "deviceId" | "updatedAt">>) => {
      if (!repoRef.current || !state) return;
      const next: UserSettings = {
        ...state.userSettings,
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      await repoRef.current.saveUserSettings(next);
      await reload();
    },
    [reload, state],
  );

  const exportBackupJson = useCallback(() => {
    if (!state) return "";
    return serializeBackup(state);
  }, [state]);

  const importBackupJson = useCallback(
    async (rawJson: string) => {
      if (!repoRef.current) return { ok: false as const, errorEs: "Repositorio no inicializado." };
      const res = await importValidatedBackup(repoRef.current, rawJson);
      if (res.ok) {
        setUndoStack([]);
        setState(res.state);
      }
      return res;
    },
    [],
  );

  const resetProgress = useCallback(async () => {
    if (!repoRef.current) return;
    const fresh = await repoRef.current.resetAllProgress();
    setUndoStack([]);
    setState(fresh);
  }, []);

  const metrics = useMemo(() => {
    if (!state) return null;
    return computeLearningMetrics({
      cards: state.cards,
      reviewLogs: state.reviewLogs,
      toneTrials: state.toneTrials,
      targetRetention: state.userSettings.desiredRetention,
    });
  }, [state]);

  const dailyQueue = useMemo(() => {
    if (!state) return [];
    return buildInterleavedQueue(state.cards, {
      maxNewPerSession: state.userSettings.maxNewPerSession ?? 5,
    });
  }, [state]);

  const nightQueue = useMemo(() => {
    if (!state) return [];
    return selectNightConsolidationQueue(state.cards, state.reviewLogs, { maxCards: 12 });
  }, [state]);

  const todayProgress = useMemo(() => {
    if (!state) return null;
    return computeTodaySessionProgress({
      toneTrials: state.toneTrials,
      reviewLogs: state.reviewLogs,
      extractedChunks: state.extractedChunks,
      dailyQueueCount: dailyQueue.length,
      nightQueueCount: nightQueue.length,
    });
  }, [dailyQueue.length, nightQueue.length, state]);

  const patternMastery = useMemo(() => {
    if (!state) return {};
    return computePatternMastery(state.patternAttempts);
  }, [state]);

  const skillRadar = useMemo(() => {
    if (!state || !metrics) return [];
    return computeSkillRadar({
      metrics,
      cards: state.cards,
      toneTrials: state.toneTrials,
      extractedChunks: state.extractedChunks,
      patternAttempts: state.patternAttempts,
    });
  }, [metrics, state]);

  const weeklyActivity = useMemo(() => {
    if (!state) return [];
    return computeWeeklyActivityStrip({
      reviewLogs: state.reviewLogs,
      toneTrials: state.toneTrials,
      patternAttempts: state.patternAttempts,
    });
  }, [state]);

  const upcomingForecast = useMemo(() => {
    if (!state) return [];
    return computeUpcomingFsrsForecast(state.cards);
  }, [state]);

  return {
    state,
    loading,
    errorEs,
    metrics,
    todayProgress,
    skillRadar,
    weeklyActivity,
    upcomingForecast,
    patternMastery,
    dailyQueue,
    nightQueue,
    canUndoDailyReview,
    recordToneTrial,
    recordPatternAttempt,
    submitSrsReview,
    undoLastDailyReview,
    extractChunkToSrs,
    updateSettings,
    exportBackupJson,
    importBackupJson,
    resetProgress,
  };
}

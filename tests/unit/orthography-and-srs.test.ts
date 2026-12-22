import { describe, expect, it } from "vitest";
import {
  computeFadingLevel,
  renderSyllableCue,
} from "../../src/domain/orthography/pinyinFading";
import { resolveToneSandhi } from "../../src/domain/phonology/toneSandhi";
import {
  computeCardRetrievability,
  createNewSrsCard,
  previewSrsRatings,
  reviewSrsCard,
  type SrsCardRecord,
  type SrsReviewLogRecord,
} from "../../src/domain/srs/scheduler";
import {
  buildFragileReinforcementQueue,
  buildInterleavedQueue,
  isFragileCard,
} from "../../src/domain/srs/interleaver";
import { selectNightConsolidationQueue } from "../../src/domain/srs/nightMode";
import {
  computeLearningMetrics,
  computeTodaySessionProgress,
} from "../../src/domain/metrics/learningMetrics";
import {
  computePatternMastery,
  computeSkillRadar,
  computeUpcomingFsrsForecast,
  computeWeeklyActivityStrip,
} from "../../src/domain/metrics/skillRadar";
import { getItemFamiliarity } from "../../src/domain/orthography/familiarity";
import {
  ALL_COMPONENTS,
  ALL_DIALOGUES,
  ALL_GRAMMAR_PATTERNS,
  ALL_LEXEMES,
  ALL_QUICK_READINGS,
  QUICK_READINGS,
  buildInitialSeedCards,
  rankQuickReadingsForLearner,
} from "../../src/data/curriculumIndex";
import {
  BASIC_LEVELS,
  buildLevelCheckpointQuestions,
  computeBasicLevelsProgress,
  computeOverallBasicRoadmapSummary,
  evaluateLevelCheckpoint,
  getLexemeModuleNumber,
  getPatternModuleNumber,
  type StudyModuleNumber,
} from "../../src/domain/curriculum/levelRoadmap";
import type { ToneTrialRecord } from "../../src/domain/phonology/tonePairs";
import { ALL_TONE_PAIR_KEYS } from "../../src/domain/phonology/tonePairs";

describe("Progressive Pinyin Fading", () => {
  it("progresses from Level 0 -> Level 1 -> Level 2 and demotes gently on lapse", () => {
    expect(computeFadingLevel({ reps: 0, stability: 0, lapses: 0 })).toBe(0);
    expect(computeFadingLevel({ reps: 2, stability: 2.1, lapses: 0 })).toBe(1);
    expect(computeFadingLevel({ reps: 4, stability: 8.5, lapses: 0, lastRating: 3 })).toBe(2);

    // Gentle demotion: Level 2 + Again (1) -> Level 1 (not abrupt 0)
    expect(
      computeFadingLevel({
        reps: 5,
        stability: 0.9,
        lapses: 1,
        lastRating: 1,
        previousLevel: 2,
      }),
    ).toBe(1);
  });

  it("renders zero Latin letters at Level 1 and empty string at Level 2", () => {
    const resolved = resolveToneSandhi([
      { hanzi: "你", basePinyin: "ni", lexicalTone: 3 },
      { hanzi: "好", basePinyin: "hao", lexicalTone: 3 },
    ]);
    const first = resolved[0]!;

    const l0 = renderSyllableCue(first, 0);
    expect(l0.displayText).toBe("ní");
    expect(l0.isSandhiAltered).toBe(true);
    expect(l0.deferredFeedbackText).toBe("nǐ → ní");

    const l1 = renderSyllableCue(first, 1);
    expect(l1.displayText).toBe("ˊ");
    expect(/[a-zA-Z]/.test(l1.displayText)).toBe(false);

    const l2 = renderSyllableCue(first, 2);
    expect(l2.displayText).toBe("");
    expect(l2.deferredFeedbackText).toBe("nǐ → ní");
  });
});

describe("FSRS-6 Scheduler, Interleaver & Night Consolidation Mode", () => {
  it("previews all 4 ratings and updates card stability, dueAt and retrievability", () => {
    const t0 = new Date("2026-12-21T09:00:00.000Z");
    const card = createNewSrsCard({
      id: "card:lex-nihao:hanzi_fading",
      itemId: "lex-nihao",
      itemType: "lexeme",
      modality: "hanzi_fading",
      clusterTag: "greetings",
      now: t0,
    });

    const previews = previewSrsRatings(card, t0);
    expect(previews).toHaveLength(4);
    expect(previews.map((p) => p.rating)).toEqual([1, 2, 3, 4]);

    const { updatedCard, reviewLog } = reviewSrsCard({
      card,
      rating: 3,
      sessionType: "daily",
      now: t0,
      options: { enableFuzz: false },
    });

    expect(updatedCard.reps).toBe(1);
    expect(updatedCard.stability).toBeGreaterThan(0);
    expect(reviewLog.sessionType).toBe("daily");

    // Retrievability decays over time
    const r0 = computeCardRetrievability(updatedCard, t0);
    const r5 = computeCardRetrievability(
      updatedCard,
      new Date(t0.getTime() + 5 * 86_400_000),
    );
    expect(r0).toBeCloseTo(1, 3);
    expect(r5).toBeLessThan(r0);
  });

  it("enforces sibling separation and reduces consecutive cluster/modality clustering", () => {
    const now = new Date("2026-12-21T12:00:00.000Z");
    const past = new Date("2026-12-20T12:00:00.000Z").toISOString();
    const makeDue = (
      id: string,
      itemId: string,
      modality: SrsCardRecord["modality"],
      clusterTag: string,
    ): SrsCardRecord => ({
      ...createNewSrsCard({ id, itemId, itemType: "lexeme", modality, clusterTag, now }),
      state: 2,
      dueAt: past,
      stability: 3,
      difficulty: 5,
      reps: 3,
    });

    const dueCards = [
      makeDue("c1", "itemA", "audio_comprehension", "food"),
      makeDue("c2", "itemA", "hanzi_fading", "food"),
      makeDue("c3", "itemB", "audio_comprehension", "food"),
      makeDue("c4", "itemC", "cloze_context", "greetings"),
      makeDue("c5", "itemD", "hanzi_fading", "time"),
      makeDue("c6", "itemE", "sandhi_contrast", "courtesy"),
    ];

    const queue = buildInterleavedQueue(dueCards, { now, minSiblingGap: 3 });
    expect(queue).toHaveLength(6);

    const idxA1 = queue.findIndex((c) => c.id === "c1");
    const idxA2 = queue.findIndex((c) => c.id === "c2");
    expect(Math.abs(idxA2 - idxA1)).toBeGreaterThanOrEqual(3);
  });

  it("selects strictly non-new today-touched cards capped at 12 for Night Mode", () => {
    const morning = new Date("2026-12-21T09:00:00");
    const night = new Date("2026-12-21T22:30:00");
    const cards: SrsCardRecord[] = [];
    const logs: SrsReviewLogRecord[] = [];

    // 1 untouched New card -> must NEVER enter Night Mode
    cards.push(
      createNewSrsCard({
        id: "new-untouched",
        itemId: "untouched",
        itemType: "lexeme",
        modality: "audio_comprehension",
        clusterTag: "food",
        now: morning,
      }),
    );

    // 15 cards reviewed this morning (card #7 lapsed)
    for (let i = 0; i < 15; i += 1) {
      const base = createNewSrsCard({
        id: `c-${i}`,
        itemId: `item-${i}`,
        itemType: "lexeme",
        modality: "audio_comprehension",
        clusterTag: "core",
        now: morning,
      });
      const { updatedCard, reviewLog } = reviewSrsCard({
        card: base,
        rating: i === 7 ? 1 : 3,
        sessionType: "daily",
        now: morning,
        options: { enableFuzz: false },
      });
      cards.push(updatedCard);
      logs.push(reviewLog);
    }

    const nightQueue = selectNightConsolidationQueue(cards, logs, { now: night, maxCards: 12 });
    expect(nightQueue).toHaveLength(12);
    expect(nightQueue.some((c) => c.id === "new-untouched")).toBe(false);
    // Lapsed card today must be prioritized first
    expect(nightQueue[0]?.id).toBe("c-7");

    // Reviewing item-7 in night mode must remove ALL sibling cards of item-7 from tonight's queue
    const siblingCard = createNewSrsCard({
      id: "c-7-sibling",
      itemId: "item-7",
      itemType: "lexeme",
      modality: "hanzi_fading",
      clusterTag: "core",
      now: morning,
    });
    const reviewedSibling = reviewSrsCard({
      card: siblingCard,
      rating: 3,
      sessionType: "daily",
      now: morning,
      options: { enableFuzz: false },
    });
    const nightPass = reviewSrsCard({
      card: nightQueue[0]!,
      rating: 3,
      sessionType: "night",
      now: night,
      options: { enableFuzz: false },
    });
    const afterNight = selectNightConsolidationQueue(
      [...cards, reviewedSibling.updatedCard],
      [...logs, reviewedSibling.reviewLog, nightPass.reviewLog],
      { now: night, maxCards: 12 },
    );
    expect(afterNight.some((c) => c.itemId === "item-7")).toBe(false);
  });

  it("computes pinyin independence and D+1 night retention effectiveness", () => {
    const day1Morning = new Date("2026-12-20T09:00:00.000Z");
    const day1Night = new Date("2026-12-20T22:00:00.000Z");
    const day2Morning = new Date("2026-12-21T09:00:00.000Z");

    const c1: SrsCardRecord = {
      ...createNewSrsCard({
        id: "c1",
        itemId: "lex-nihao",
        itemType: "lexeme",
        modality: "hanzi_fading",
        clusterTag: "greetings",
        now: day1Morning,
      }),
      state: 2,
      reps: 5,
      stability: 9,
      difficulty: 4,
      fadingLevel: 2,
      lastReviewAt: day1Night.toISOString(),
    };

    const logs: SrsReviewLogRecord[] = [
      {
        clientEventId: "e1",
        cardId: "c1",
        itemId: "lex-nihao",
        modality: "hanzi_fading",
        rating: 3,
        stateBefore: 2,
        stateAfter: 2,
        stabilityBefore: 4,
        stabilityAfter: 8,
        difficultyAfter: 4,
        scheduledDays: 8,
        sessionType: "night",
        reviewedAt: day1Night.toISOString(),
      },
      {
        clientEventId: "e2",
        cardId: "c1",
        itemId: "lex-nihao",
        modality: "hanzi_fading",
        rating: 3,
        stateBefore: 2,
        stateAfter: 2,
        stabilityBefore: 8,
        stabilityAfter: 12,
        difficultyAfter: 4,
        scheduledDays: 12,
        sessionType: "daily",
        reviewedAt: day2Morning.toISOString(),
      },
    ];

    const metrics = computeLearningMetrics({
      cards: [c1],
      reviewLogs: logs,
      toneTrials: [],
      now: day2Morning,
    });

    expect(metrics.pinyinIndependence.pureHanziPercent).toBe(100);
    expect(metrics.nightEffectiveness.nightReviewsCount).toBe(1);
    expect(metrics.nightEffectiveness.nextDayRecallWithNight).toBe(1);
  });

  it("computes today-only session progress without multi-day streaks and guides the next step", () => {
    const today = new Date("2026-12-22T15:00:00");
    const yesterdayIso = new Date("2026-12-21T15:00:00").toISOString();
    const todayIso = new Date("2026-12-22T10:00:00").toISOString();

    const makeTrial = (createdAt: string, i: number) => ({
      clientEventId: `t-${i}-${createdAt}`,
      drillId: "pair-1-2",
      pairKey: "1-2" as const,
      expectedPair: "1-2" as const,
      chosenPair: "1-2" as const,
      correct: true,
      speakerId: "zf_xiaobei",
      isSandhi: false,
      responseMs: 800,
      createdAt,
    });

    // Yesterday's trials must NOT count toward today's progress
    const fresh = computeTodaySessionProgress({
      toneTrials: [makeTrial(yesterdayIso, 0), makeTrial(todayIso, 1)],
      reviewLogs: [],
      extractedChunks: [],
      dailyQueueCount: 5,
      nightQueueCount: 0,
      now: today,
    });
    expect(fresh.toneTrialsToday).toBe(1);
    expect(fresh.toneCompleted).toBe(false);
    expect(fresh.recommendedRoute).toBe("tones");

    // Once 15 tone trials are done today and SRS cards remain, recommend SRS
    const afterTones = computeTodaySessionProgress({
      toneTrials: Array.from({ length: 15 }, (_, i) => makeTrial(todayIso, i)),
      reviewLogs: [],
      extractedChunks: [],
      dailyQueueCount: 4,
      nightQueueCount: 0,
      now: today,
    });
    expect(afterTones.toneCompleted).toBe(true);
    expect(afterTones.recommendedRoute).toBe("srs");
  });

  it("classifies FSRS familiarity, ranks Quick Readings for i+1, and computes 6-axis Skill Radar & weekly strip", () => {
    const now = new Date("2026-12-22T15:00:00");
    const solidCard: SrsCardRecord = {
      ...createNewSrsCard({
        id: "card:lex-cha:hanzi_fading",
        itemId: "lex-cha",
        itemType: "lexeme",
        modality: "hanzi_fading",
        clusterTag: "food",
        now,
      }),
      state: 2,
      reps: 5,
      stability: 8,
      fadingLevel: 2,
    };
    const shakyCard: SrsCardRecord = {
      ...createNewSrsCard({
        id: "card:lex-he:hanzi_fading",
        itemId: "lex-he",
        itemType: "lexeme",
        modality: "hanzi_fading",
        clusterTag: "food",
        now,
      }),
      state: 3,
      reps: 2,
      lapses: 1,
      stability: 0.6,
      lastRating: 1,
    };

    expect(getItemFamiliarity("lex-cha", [solidCard, shakyCard])).toBe("solid");
    expect(getItemFamiliarity("lex-he", [solidCard, shakyCard])).toBe("shaky");
    expect(getItemFamiliarity("lex-unseen", [solidCard, shakyCard])).toBe("unseen");

    const ranked = rankQuickReadingsForLearner(QUICK_READINGS, [solidCard, shakyCard]);
    expect(ranked).toHaveLength(QUICK_READINGS.length);
    expect(ranked.some((r) => r.familiarTokens >= 1)).toBe(true);

    const patternAttempts = [
      {
        clientEventId: "p1",
        patternId: "pat-shi",
        exerciseId: "pat-shi-1",
        correct: true,
        createdAt: now.toISOString(),
      },
      {
        clientEventId: "p2",
        patternId: "pat-shi",
        exerciseId: "pat-shi-2",
        correct: true,
        createdAt: now.toISOString(),
      },
      {
        clientEventId: "p3",
        patternId: "pat-shi",
        exerciseId: "pat-shi-3",
        correct: true,
        createdAt: now.toISOString(),
      },
    ];

    const patMastery = computePatternMastery(patternAttempts);
    expect(patMastery["pat-shi"]?.masteryPercent).toBe(100);
    expect(patMastery["pat-hen"]?.masteryPercent).toBe(0);

    const metrics = computeLearningMetrics({
      cards: [solidCard, shakyCard],
      reviewLogs: [],
      toneTrials: [],
      now,
    });
    const radar = computeSkillRadar({
      metrics,
      cards: [solidCard, shakyCard],
      toneTrials: [],
      extractedChunks: [],
      patternAttempts,
    });
    expect(radar).toHaveLength(6);
    expect(radar.every((a) => a.score >= 0 && a.score <= 100)).toBe(true);
    expect(radar.find((a) => a.id === "patterns")?.score).toBeGreaterThan(0);

    const week = computeWeeklyActivityStrip({
      reviewLogs: [],
      toneTrials: [],
      patternAttempts,
      now,
    });
    expect(week).toHaveLength(7);
    expect(week.filter((d) => d.isToday)).toHaveLength(1);
    expect(week.find((d) => d.isToday)?.active).toBe(true);

    // 7-day upcoming FSRS forecast buckets overdue/today at Day 0 and ignores New cards
    const future2d: SrsCardRecord = {
      ...solidCard,
      id: "card:due-in-2d",
      dueAt: new Date(now.getTime() + 2 * 86_400_000).toISOString(),
    };
    const untouchedNew = createNewSrsCard({
      id: "card:new-ignored",
      itemId: "lex-new",
      itemType: "lexeme",
      modality: "hanzi_fading",
      clusterTag: "food",
      now,
    });
    const forecast = computeUpcomingFsrsForecast([solidCard, future2d, untouchedNew], now);
    expect(forecast).toHaveLength(7);
    expect(forecast[0]?.dueCount).toBe(1);
    expect(forecast[2]?.dueCount).toBe(1);
  });

  it("filters daily SRS queue by module focus (allowedItemIds) while preserving extracted chunks and fragile cards", () => {
    const now = new Date("2026-12-22T12:00:00.000Z");
    const seedCards = buildInitialSeedCards(now);

    // Progressive mode (no allowedItemIds) must surface M1 lexemes first for Day-0 beginners
    const day0Progressive = buildInterleavedQueue(seedCards, { maxNewPerSession: 5, now });
    expect(day0Progressive).toHaveLength(5);
    for (const card of day0Progressive) {
      const lex = ALL_LEXEMES.find((l) => l.id === card.itemId);
      expect(lex).toBeDefined();
      expect(getLexemeModuleNumber(lex!)).toBe(1);
    }

    // Module-focused queue (M4) must include ONLY M4 items + extracted dialogue chunks
    const m4Ids = new Set(
      ALL_LEXEMES.filter((l) => getLexemeModuleNumber(l) === 4).map((l) => l.id),
    );
    const extractedChunkCard: SrsCardRecord = {
      ...createNewSrsCard({
        id: "card:chunk:dlg-10:坐地铁:audio_comprehension",
        itemId: "chunk:dlg-10:坐地铁",
        itemType: "chunk",
        modality: "audio_comprehension",
        clusterTag: "dialogue-dlg-10",
        now: new Date(now.getTime() - 10_000),
      }),
      state: 1,
      reps: 1,
      lapses: 1,
      lastRating: 1,
      dueAt: new Date(now.getTime() - 5_000).toISOString(),
    };

    const m4FocusedQueue = buildInterleavedQueue([...seedCards, extractedChunkCard], {
      maxNewPerSession: 5,
      now,
      allowedItemIds: m4Ids,
    });
    expect(m4FocusedQueue.some((c) => c.id === extractedChunkCard.id)).toBe(true);
    for (const card of m4FocusedQueue) {
      expect(card.itemType === "chunk" || m4Ids.has(card.itemId)).toBe(true);
    }

    // Fragile queue selects lapses > 0 or lastRating === 1, prioritizes lastRating === 1 first, and respects allowedItemIds
    const m1LapsedCard: SrsCardRecord = {
      ...seedCards[0]!,
      state: 2,
      reps: 3,
      lapses: 2,
      lastRating: 3,
      stability: 2.5,
    };
    const m4LapsedCard: SrsCardRecord = {
      ...seedCards.find((c) => m4Ids.has(c.itemId))!,
      state: 2,
      reps: 3,
      lapses: 1,
      lastRating: 3,
      stability: 1.5,
    };
    const m4AgainCard: SrsCardRecord = {
      ...seedCards.filter((c) => m4Ids.has(c.itemId))[4]!,
      state: 3,
      reps: 2,
      lapses: 1,
      lastRating: 1,
      stability: 0.5,
    };
    const cleanCard = seedCards[10]!;

    expect(isFragileCard(m1LapsedCard)).toBe(true);
    expect(isFragileCard(m4AgainCard)).toBe(true);
    expect(isFragileCard(cleanCard)).toBe(false);

    const fragileAll = buildFragileReinforcementQueue([
      cleanCard,
      m1LapsedCard,
      m4LapsedCard,
      m4AgainCard,
      extractedChunkCard,
    ]);
    expect(fragileAll).toHaveLength(4);
    expect(fragileAll.some((c) => c.id === cleanCard.id)).toBe(false);
    // Again (lastRating === 1) cards must appear ahead of recovered lapsed cards
    expect(fragileAll[0]?.lastRating).toBe(1);

    const fragileM4Only = buildFragileReinforcementQueue(
      [cleanCard, m1LapsedCard, m4LapsedCard, m4AgainCard, extractedChunkCard],
      { allowedItemIds: m4Ids },
    );
    expect(fragileM4Only).toHaveLength(3);
    expect(fragileM4Only.some((c) => c.id === m1LapsedCard.id)).toBe(false);
    expect(fragileM4Only.some((c) => c.id === extractedChunkCard.id)).toBe(true);
  });
});

describe("Basic Mandarin Levels Roadmap (M0–M5) & Multimodal Checkpoints", () => {
  it("computes M0–M5 status transitions, percentages, and roadmap summary accurately without hard-locking", () => {
    const now = new Date("2026-12-22T15:00:00.000Z");
    const seedCards = buildInitialSeedCards(now);

    // 1. Fresh Day-0 learner: M0 ready & recommended, M1..M5 upcoming
    const fresh = computeBasicLevelsProgress({
      cards: seedCards,
      toneTrials: [],
      patternAttempts: [],
      extractedChunks: [],
      components: ALL_COMPONENTS,
      lexemes: ALL_LEXEMES,
      dialogues: ALL_DIALOGUES,
      quickReadings: ALL_QUICK_READINGS,
      patterns: ALL_GRAMMAR_PATTERNS,
    });
    expect(fresh).toHaveLength(6);
    expect(BASIC_LEVELS).toHaveLength(6);
    expect(fresh[0]?.status).toBe("ready");
    expect(fresh[0]?.isRecommendedNext).toBe(true);
    expect(fresh[0]?.overallPercent).toBe(0);
    for (let m = 1; m <= 5; m += 1) {
      expect(fresh[m]?.status).toBe("upcoming");
      expect(fresh[m]?.overallPercent).toBe(0);
    }

    const freshSummary = computeOverallBasicRoadmapSummary(fresh);
    expect(freshSummary.totalModules).toBe(6);
    expect(freshSummary.totalComponents).toBe(42);
    expect(freshSummary.totalLexemes).toBe(135);
    expect(freshSummary.totalDialogues).toBe(13);
    expect(freshSummary.totalQuickReadings).toBe(10);
    expect(freshSummary.totalPatterns).toBe(16);
    expect(freshSummary.recommendedLevel?.level.id).toBe(0);

    // 2. Master M0 (>=12 tone pairs, >=80% accuracy, >=6 sandhi trials) + Master M1 + Explore M5 directly
    const m0Trials: ToneTrialRecord[] = ALL_TONE_PAIR_KEYS.slice(0, 14).map((key, idx) => ({
      clientEventId: `m0-t-${idx}`,
      drillId: `pair-${key}`,
      pairKey: key,
      expectedPair: key,
      chosenPair: key,
      correct: true,
      speakerId: "zf_xiaobei",
      isSandhi: idx < 6,
      responseMs: 750,
      createdAt: now.toISOString(),
    }));

    const m1LexIds = new Set(
      ALL_LEXEMES.filter((l) => getLexemeModuleNumber(l) === 1).map((l) => l.id),
    );
    const m5FirstLex = ALL_LEXEMES.find((l) => getLexemeModuleNumber(l) === 5)!;

    const progressedCards = seedCards.map((card) => {
      if (m1LexIds.has(card.itemId)) {
        return {
          ...card,
          state: 2 as const,
          reps: 4,
          stability: 6,
          fadingLevel: 2 as const,
        };
      }
      if (card.itemId === m5FirstLex.id) {
        return {
          ...card,
          state: 2 as const,
          reps: 3,
          stability: 4,
          fadingLevel: 1 as const,
        };
      }
      return card;
    });

    const m1Patterns = ALL_GRAMMAR_PATTERNS.filter((p) => getPatternModuleNumber(p) === 1);
    const m1PatternAttempts = m1Patterns.flatMap((pat) =>
      pat.exercises.map((ex, idx) => ({
        clientEventId: `att-${pat.id}-${idx}`,
        patternId: pat.id,
        exerciseId: ex.id,
        correct: true,
        createdAt: now.toISOString(),
      })),
    );

    const progressed = computeBasicLevelsProgress({
      cards: progressedCards,
      toneTrials: m0Trials,
      patternAttempts: m1PatternAttempts,
      extractedChunks: [],
      components: ALL_COMPONENTS,
      lexemes: ALL_LEXEMES,
      dialogues: ALL_DIALOGUES,
      quickReadings: ALL_QUICK_READINGS,
      patterns: ALL_GRAMMAR_PATTERNS,
    });

    expect(progressed[0]?.status).toBe("mastered");
    expect(progressed[0]?.overallPercent).toBeGreaterThanOrEqual(80);
    expect(progressed[1]?.status).toBe("mastered");
    expect(progressed[1]?.overallPercent).toBe(100);
    expect(progressed[1]?.pinyinIndependentPercent).toBe(100);
    // M2 becomes ready and recommended next after M1 is mastered
    expect(progressed[2]?.status).toBe("ready");
    expect(progressed[2]?.isRecommendedNext).toBe(true);
    // M5 can be explored anytime without hard-locks and shows in_progress
    expect(progressed[5]?.status).toBe("in_progress");
    expect(progressed[5]?.lexemesActive).toBe(1);
    expect(progressed[5]?.overallPercent).toBeGreaterThan(0);

    const summary = computeOverallBasicRoadmapSummary(progressed);
    expect(summary.masteredModulesCount).toBe(2);
    expect(summary.inProgressModulesCount).toBe(1);
    expect(summary.recommendedLevel?.level.id).toBe(2);
  });

  it("builds 5 valid deterministic multimodal checkpoint questions for every module 1–5 and evaluates diagnostics", () => {
    const modules: readonly StudyModuleNumber[] = [1, 2, 3, 4, 5];

    for (const moduleNumber of modules) {
      const qSeed0 = buildLevelCheckpointQuestions({
        moduleNumber,
        lexemes: ALL_LEXEMES,
        patterns: ALL_GRAMMAR_PATTERNS,
        seed: 0,
      });
      const qSeed0Repeat = buildLevelCheckpointQuestions({
        moduleNumber,
        lexemes: ALL_LEXEMES,
        patterns: ALL_GRAMMAR_PATTERNS,
        seed: 0,
      });
      const qSeed1 = buildLevelCheckpointQuestions({
        moduleNumber,
        lexemes: ALL_LEXEMES,
        patterns: ALL_GRAMMAR_PATTERNS,
        seed: 1,
      });

      expect(qSeed0).toEqual(qSeed0Repeat);
      expect(qSeed0).toHaveLength(5);
      expect(qSeed1).toHaveLength(5);
      expect(qSeed0.map((q) => q.kind)).toEqual([
        "tone_sandhi",
        "hanzi_meaning",
        "hanzi_meaning",
        "pattern_structure",
        "contextual_cloze",
      ]);
      expect(new Set(qSeed0.map((q) => q.skillAxis))).toEqual(
        new Set(["tones", "hanzi", "patterns", "context"]),
      );

      // Distinct stimuli across Q2 and Q3 pure-Hanzi questions
      expect(qSeed0[1]?.hanziStimulus).toBeTruthy();
      expect(qSeed0[2]?.hanziStimulus).toBeTruthy();
      expect(qSeed0[1]?.hanziStimulus).not.toBe(qSeed0[2]?.hanziStimulus);
      // Cloze stimulus must contain blank placeholder
      expect(qSeed0[4]?.hanziStimulus).toContain("____");

      for (const q of [...qSeed0, ...qSeed1]) {
        expect(q.moduleNumber).toBe(moduleNumber);
        expect(q.promptEs.length).toBeGreaterThan(5);
        expect(q.explanationEs.length).toBeGreaterThan(5);
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options.map((o) => o.id)).size).toBe(4);
        expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
        expect(q.options.some((o) => o.id === q.correctOptionId)).toBe(true);
      }
    }

    // Evaluate diagnostic scoring across perfect (100%), partial (60%), and early (20%) runs
    const sampleQuestions = buildLevelCheckpointQuestions({
      moduleNumber: 4,
      lexemes: ALL_LEXEMES,
      patterns: ALL_GRAMMAR_PATTERNS,
      seed: 0,
    });

    const perfectAnswers = Object.fromEntries(
      sampleQuestions.map((q) => [q.id, q.correctOptionId]),
    );
    const perfectEval = evaluateLevelCheckpoint(sampleQuestions, perfectAnswers);
    expect(perfectEval.correctCount).toBe(5);
    expect(perfectEval.accuracyPercent).toBe(100);
    expect(perfectEval.bySkill).toHaveLength(4);
    expect(perfectEval.diagnosticSummaryEs).toMatch(/sólida/i);

    const partialAnswers: Record<string, string> = {};
    sampleQuestions.forEach((q, idx) => {
      const wrong = q.options.find((o) => o.id !== q.correctOptionId)!.id;
      partialAnswers[q.id] = idx < 3 ? q.correctOptionId : wrong;
    });
    const partialEval = evaluateLevelCheckpoint(sampleQuestions, partialAnswers);
    expect(partialEval.correctCount).toBe(3);
    expect(partialEval.accuracyPercent).toBe(60);
    expect(partialEval.recommendedNextStepEs.length).toBeGreaterThan(10);

    const lowAnswers: Record<string, string> = {};
    sampleQuestions.forEach((q, idx) => {
      const wrong = q.options.find((o) => o.id !== q.correctOptionId)!.id;
      lowAnswers[q.id] = idx === 0 ? q.correctOptionId : wrong;
    });
    const lowEval = evaluateLevelCheckpoint(sampleQuestions, lowAnswers);
    expect(lowEval.correctCount).toBe(1);
    expect(lowEval.accuracyPercent).toBe(20);
    expect(lowEval.diagnosticSummaryEs).toMatch(/consolidándose/i);
  });
});

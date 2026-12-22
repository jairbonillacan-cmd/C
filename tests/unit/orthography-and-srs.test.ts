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
import { buildInterleavedQueue } from "../../src/domain/srs/interleaver";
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
  QUICK_READINGS,
  rankQuickReadingsForLearner,
} from "../../src/data/module1-patterns";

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
});

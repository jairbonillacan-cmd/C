import type { ToneNumber } from "./toneSandhi";

export type FirstTone = 1 | 2 | 3 | 4;
export type SecondTone = 0 | 1 | 2 | 3 | 4;
export type TonePairKey = `${FirstTone}-${SecondTone}`;

export const FIRST_TONES: readonly FirstTone[] = [1, 2, 3, 4];
export const SECOND_TONES: readonly SecondTone[] = [1, 2, 3, 4, 0];

export const ALL_TONE_PAIR_KEYS: readonly TonePairKey[] = FIRST_TONES.flatMap((t1) =>
  SECOND_TONES.map((t2) => `${t1}-${t2}` as TonePairKey),
);

export type DrillTier = "anchor" | "core" | "confusable";

export interface ToneTrialRecord {
  id?: number;
  clientEventId: string;
  drillId: string;
  pairKey: TonePairKey;
  expectedPair: TonePairKey;
  chosenPair: TonePairKey;
  correct: boolean;
  speakerId: string;
  isSandhi: boolean;
  responseMs: number;
  createdAt: string;
}

export interface PairAccuracyStat {
  pairKey: TonePairKey;
  attempts: number;
  correct: number;
  accuracy: number | null;
  recentAccuracy: number | null;
  status: "unseen" | "weak" | "learning" | "mastered";
}

export interface ToneConfusionSummary {
  totalTrials: number;
  overallAccuracy: number | null;
  pairStats: Record<TonePairKey, PairAccuracyStat>;
  /** Key: "expectedPair->chosenPair" -> count (only mismatches) */
  topConfusions: Array<{ expected: TonePairKey; chosen: TonePairKey; count: number }>;
  /** Specific Spanish-L1 bottleneck metric: T2 <-> T3 confusion rate */
  t2t3ConfusionRate: number | null;
  weakestPairs: TonePairKey[];
}

export function makeTonePairKey(t1: FirstTone, t2: SecondTone): TonePairKey {
  return `${t1}-${t2}`;
}

export function parseTonePairKey(key: TonePairKey): [FirstTone, SecondTone] {
  const [a, b] = key.split("-").map(Number);
  return [a as FirstTone, b as SecondTone];
}

export function computeToneConfusionSummary(
  trials: readonly ToneTrialRecord[],
  recentWindow = 10,
): ToneConfusionSummary {
  const byPair = new Map<TonePairKey, ToneTrialRecord[]>();
  for (const key of ALL_TONE_PAIR_KEYS) {
    byPair.set(key, []);
  }

  const confusionCounts = new Map<string, number>();
  let totalCorrect = 0;
  let t2t3Opportunities = 0;
  let t2t3Errors = 0;

  for (const trial of trials) {
    const list = byPair.get(trial.expectedPair);
    if (list) list.push(trial);
    if (trial.correct) {
      totalCorrect += 1;
    } else {
      const ck = `${trial.expectedPair}->${trial.chosenPair}`;
      confusionCounts.set(ck, (confusionCounts.get(ck) ?? 0) + 1);
    }

    const [e1, e2] = parseTonePairKey(trial.expectedPair);
    const [c1, c2] = parseTonePairKey(trial.chosenPair);
    if (e1 === 2 || e1 === 3) {
      t2t3Opportunities += 1;
      if ((e1 === 2 && c1 === 3) || (e1 === 3 && c1 === 2)) {
        t2t3Errors += 1;
      }
    }
    if (e2 === 2 || e2 === 3) {
      t2t3Opportunities += 1;
      if ((e2 === 2 && c2 === 3) || (e2 === 3 && c2 === 2)) {
        t2t3Errors += 1;
      }
    }
  }

  const pairStats = {} as Record<TonePairKey, PairAccuracyStat>;
  for (const key of ALL_TONE_PAIR_KEYS) {
    const list = byPair.get(key)!;
    const attempts = list.length;
    const correct = list.filter((t) => t.correct).length;
    const recent = list.slice(-recentWindow);
    const recentAcc =
      recent.length > 0 ? recent.filter((t) => t.correct).length / recent.length : null;
    const accuracy = attempts > 0 ? correct / attempts : null;

    let status: PairAccuracyStat["status"] = "unseen";
    if (attempts === 0) {
      status = "unseen";
    } else if (attempts >= 4 && (recentAcc ?? 0) >= 0.85) {
      status = "mastered";
    } else if ((recentAcc ?? 0) < 0.65) {
      status = "weak";
    } else {
      status = "learning";
    }

    pairStats[key] = {
      pairKey: key,
      attempts,
      correct,
      accuracy,
      recentAccuracy: recentAcc,
      status,
    };
  }

  const topConfusions = Array.from(confusionCounts.entries())
    .map(([k, count]) => {
      const [expected, chosen] = k.split("->") as [TonePairKey, TonePairKey];
      return { expected, chosen, count };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const weakestPairs = ALL_TONE_PAIR_KEYS.filter((k) => pairStats[k].attempts > 0)
    .sort((a, b) => (pairStats[a].recentAccuracy ?? 1) - (pairStats[b].recentAccuracy ?? 1))
    .slice(0, 5);

  return {
    totalTrials: trials.length,
    overallAccuracy: trials.length > 0 ? totalCorrect / trials.length : null,
    pairStats,
    topConfusions,
    t2t3ConfusionRate: t2t3Opportunities > 0 ? t2t3Errors / t2t3Opportunities : null,
    weakestPairs,
  };
}

export interface SelectableDrill {
  id: string;
  pairKey: TonePairKey;
  difficultyTier: DrillTier;
  isSandhi: boolean;
}

export type ToneLabMode = "adaptive" | "anchor" | "confusable" | "sandhi" | "all20";

/**
 * Perrachione-informed adaptive HVPT drill selector:
 * - In early trials (< 8), biases toward high-contrast 'anchor' pairs so beginners establish baselines.
 * - Gradually shifts weight toward weak pairs, unseen pairs, and T2/T3 or sandhi contrasts.
 * - Never repeats the exact previous drill when alternatives exist.
 */
export function selectNextToneDrill<T extends SelectableDrill>(
  drills: readonly T[],
  trials: readonly ToneTrialRecord[],
  mode: ToneLabMode,
  lastDrillId?: string,
  rng: () => number = Math.random,
): T {
  if (drills.length === 0) {
    throw new Error("No hay ejercicios tonales disponibles.");
  }

  let pool = drills.filter((d) => {
    if (mode === "anchor") return d.difficultyTier === "anchor";
    if (mode === "confusable") return d.difficultyTier === "confusable";
    if (mode === "sandhi") return d.isSandhi;
    return true;
  });

  if (pool.length === 0) pool = [...drills];
  if (pool.length > 1 && lastDrillId) {
    pool = pool.filter((d) => d.id !== lastDrillId);
  }

  const summary = computeToneConfusionSummary(trials);

  const weighted = pool.map((drill) => {
    const stat = summary.pairStats[drill.pairKey];
    let weight = 1;

    if (mode === "adaptive" && summary.totalTrials < 8) {
      weight = drill.difficultyTier === "anchor" ? 4.5 : drill.difficultyTier === "core" ? 1.2 : 0.4;
    } else {
      if (stat.status === "weak") weight = 5;
      else if (stat.status === "unseen") weight = 3.2;
      else if (stat.status === "learning") weight = 2.2;
      else weight = 0.7;

      if (drill.isSandhi && summary.totalTrials >= 10) {
        weight *= 1.25;
      }
    }

    return { drill, weight };
  });

  const totalWeight = weighted.reduce((acc, item) => acc + item.weight, 0);
  let cursor = rng() * totalWeight;
  for (const item of weighted) {
    cursor -= item.weight;
    if (cursor <= 0) return item.drill;
  }
  return weighted[weighted.length - 1]!.drill;
}

/**
 * Generates 4 plausible tone-pair choices including the expected pair,
 * weighting cognitively confusable distractors (T2<->T3, same first/second tone).
 */
export function generateTonePairChoices(
  expected: TonePairKey,
  rng: () => number = Math.random,
): TonePairKey[] {
  const [t1, t2] = parseTonePairKey(expected);
  const candidates = new Set<TonePairKey>();

  const confusableSwap = (t: ToneNumber): ToneNumber => {
    if (t === 2) return 3;
    if (t === 3) return 2;
    if (t === 1) return 4;
    if (t === 4) return 1;
    return 3;
  };

  // High-value confusable distractors
  const swapFirst = confusableSwap(t1) as FirstTone;
  const swapSecond = confusableSwap(t2) as SecondTone;
  candidates.add(makeTonePairKey(swapFirst, t2));
  candidates.add(makeTonePairKey(t1, swapSecond));
  candidates.add(makeTonePairKey(swapFirst, swapSecond));

  // Add neighboring pairs if needed
  for (const key of ALL_TONE_PAIR_KEYS) {
    if (candidates.size >= 8) break;
    if (key !== expected) {
      const [c1, c2] = parseTonePairKey(key);
      if (c1 === t1 || c2 === t2) candidates.add(key);
    }
  }

  candidates.delete(expected);
  const distractorArr = Array.from(candidates);
  // Fisher-Yates shuffle
  for (let i = distractorArr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [distractorArr[i], distractorArr[j]] = [distractorArr[j]!, distractorArr[i]!];
  }

  const finalChoices: TonePairKey[] = [expected, ...distractorArr.slice(0, 3)];
  for (let i = finalChoices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [finalChoices[i], finalChoices[j]] = [finalChoices[j]!, finalChoices[i]!];
  }
  return finalChoices;
}

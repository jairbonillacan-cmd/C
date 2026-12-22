import { describe, expect, it } from "vitest";
import {
  applyPinyinToneMark,
  hasActiveSandhi,
  resolveToneSandhi,
} from "../../src/domain/phonology/toneSandhi";
import {
  ALL_TONE_PAIR_KEYS,
  computeToneConfusionSummary,
  generateTonePairChoices,
  selectNextToneDrill,
  type ToneTrialRecord,
} from "../../src/domain/phonology/tonePairs";
import {
  computeContourSimilarity,
  computeRms,
  gatePitchFrame,
  medianFilter,
  normalizeToChaoScale,
} from "../../src/domain/phonology/pitchDsp";
import { TONE_PAIR_DRILLS } from "../../src/data/curriculumIndex";

describe("Tone Sandhi & Pinyin Diacritics", () => {
  it("applies official Hanyu Pinyin tone placement rules", () => {
    expect(applyPinyinToneMark("ma", 1)).toBe("mā");
    expect(applyPinyinToneMark("hao", 3)).toBe("hǎo");
    expect(applyPinyinToneMark("shou", 3)).toBe("shǒu");
    expect(applyPinyinToneMark("niu", 2)).toBe("niú"); // iu -> second vowel
    expect(applyPinyinToneMark("shui", 3)).toBe("shuǐ"); // ui -> second vowel
    expect(applyPinyinToneMark("nv", 3)).toBe("nǚ"); // v -> ü
    expect(applyPinyinToneMark("ma", 0)).toBe("ma"); // neutral tone
  });

  it("applies Third Tone Sandhi (T3 + T3 -> T2 + T3)", () => {
    const resolved = resolveToneSandhi([
      { hanzi: "你", basePinyin: "ni", lexicalTone: 3 },
      { hanzi: "好", basePinyin: "hao", lexicalTone: 3 },
    ]);
    expect(resolved[0]?.surfaceTone).toBe(2);
    expect(resolved[0]?.surfacePinyin).toBe("ní");
    expect(resolved[0]?.sandhiRule).toBe("t3_t3");
    expect(resolved[1]?.surfaceTone).toBe(3);
    expect(resolved[1]?.acousticContour).toBe("214");
    expect(hasActiveSandhi(resolved)).toBe(true);
  });

  it("respects prosodic groups in multi-T3 phrases and marks half-third [21]", () => {
    const resolved = resolveToneSandhi([
      { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 },
      { hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 1 },
      { hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 1 },
    ]);
    expect(resolved[0]?.surfaceTone).toBe(3);
    expect(resolved[0]?.acousticContour).toBe("21"); // half-third before T2
    expect(resolved[1]?.surfaceTone).toBe(2); // 很 changes before 好
    expect(resolved[2]?.surfaceTone).toBe(3);
  });

  it("applies 不 (bù) sandhi only before Tone 4", () => {
    const beforeT4 = resolveToneSandhi([
      { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
      { hanzi: "是", basePinyin: "shi", lexicalTone: 4 },
    ]);
    expect(beforeT4[0]?.surfaceTone).toBe(2);
    expect(beforeT4[0]?.surfacePinyin).toBe("bú");
    expect(beforeT4[0]?.sandhiRule).toBe("bu_sandhi");

    const beforeT1 = resolveToneSandhi([
      { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
      { hanzi: "吃", basePinyin: "chi", lexicalTone: 1 },
    ]);
    expect(beforeT1[0]?.surfaceTone).toBe(4);
    expect(beforeT1[0]?.sandhiRule).toBe("none");
  });

  it("applies 一 (yī) sandhi before T4, T1-T3, and preserves counting/ordinal contexts", () => {
    const beforeT4 = resolveToneSandhi([
      { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
      { hanzi: "个", basePinyin: "ge", lexicalTone: 4 },
    ]);
    expect(beforeT4[0]?.surfaceTone).toBe(2);
    expect(beforeT4[0]?.sandhiRule).toBe("yi_before_t4");

    const beforeT1 = resolveToneSandhi([
      { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
      { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
    ]);
    expect(beforeT1[0]?.surfaceTone).toBe(4);
    expect(beforeT1[0]?.sandhiRule).toBe("yi_before_t123");

    const ordinal = resolveToneSandhi([
      { hanzi: "第", basePinyin: "di", lexicalTone: 4 },
      { hanzi: "一", basePinyin: "yi", lexicalTone: 1, yiContext: "ordinal" },
    ]);
    expect(ordinal[1]?.surfaceTone).toBe(1);
    expect(ordinal[1]?.sandhiRule).toBe("none");
  });
});

describe("HVPT 20 Tone Pairs Matrix & Adaptive Selector", () => {
  it("covers all 20 Mandarin disyllabic tone combinations across 66 HVPT words (>=3 per pair) with accurate lexical tones & sandhi flags", () => {
    expect(ALL_TONE_PAIR_KEYS.length).toBe(20);
    expect(TONE_PAIR_DRILLS.length).toBe(66);
    expect(new Set(TONE_PAIR_DRILLS.map((d) => d.id)).size).toBe(66);

    for (const key of ALL_TONE_PAIR_KEYS) {
      const matching = TONE_PAIR_DRILLS.filter((d) => d.pairKey === key);
      expect(matching.length).toBeGreaterThanOrEqual(3);
      for (const drill of matching) {
        expect(`${drill.syllables[0]?.lexicalTone}-${drill.syllables[1]?.lexicalTone}`).toBe(key);
        expect(`${drill.firstTone}-${drill.secondTone}`).toBe(key);
        const resolved = resolveToneSandhi(drill.syllables);
        expect(hasActiveSandhi(resolved)).toBe(drill.isSandhi);
      }
    }
  });

  it("tracks T2 <-> T3 confusion rate and weakest pairs accurately", () => {
    const trials: ToneTrialRecord[] = [
      {
        clientEventId: "t1",
        drillId: "pair-2-3",
        pairKey: "2-3",
        expectedPair: "2-3",
        chosenPair: "3-2",
        correct: false,
        speakerId: "zf_xiaobei",
        isSandhi: false,
        responseMs: 1200,
        createdAt: "2026-12-21T10:00:00.000Z",
      },
      {
        clientEventId: "t2",
        drillId: "pair-1-4",
        pairKey: "1-4",
        expectedPair: "1-4",
        chosenPair: "1-4",
        correct: true,
        speakerId: "zm_yunxi",
        isSandhi: false,
        responseMs: 900,
        createdAt: "2026-12-21T10:01:00.000Z",
      },
    ];

    const summary = computeToneConfusionSummary(trials);
    expect(summary.totalTrials).toBe(2);
    expect(summary.overallAccuracy).toBe(0.5);
    expect(summary.t2t3ConfusionRate).toBe(1); // Both syllables in 2-3 were flipped to 3-2
    expect(summary.weakestPairs[0]).toBe("2-3");
    expect(summary.topConfusions[0]).toEqual({ expected: "2-3", chosen: "3-2", count: 1 });
  });

  it("never repeats the immediate previous drill and always includes expected pair in 4 choices", () => {
    const next = selectNextToneDrill(TONE_PAIR_DRILLS, [], "adaptive", "pair-1-1", () => 0.1);
    expect(next.id).not.toBe("pair-1-1");

    const choices = generateTonePairChoices("2-3", () => 0.42);
    expect(choices).toHaveLength(4);
    expect(new Set(choices).size).toBe(4);
    expect(choices).toContain("2-3");
  });
});

describe("Pitch DSP (Voicing Gate, Median Smoothing & Speaker Normalization)", () => {
  it("gates silence, low clarity, and out-of-range frequencies", () => {
    expect(computeRms(new Float32Array([0, 0, 0, 0]))).toBe(0);
    expect(gatePitchFrame({ frequency: 220, clarity: 0.92, rms: 0.05 })).toBe(220);
    expect(gatePitchFrame({ frequency: 220, clarity: 0.6, rms: 0.05 })).toBeNull();
    expect(gatePitchFrame({ frequency: 220, clarity: 0.95, rms: 0.002 })).toBeNull();
    expect(gatePitchFrame({ frequency: 900, clarity: 0.95, rms: 0.05 })).toBeNull();
  });

  it("removes isolated octave jump errors with temporal median filter", () => {
    const raw = [150, 152, 304, 151, 149];
    const smoothed = medianFilter(raw, 5);
    expect(smoothed[2]).toBe(151);
  });

  it("normalizes deep male (120Hz) and high female (240Hz) Tone 4 drops identically onto Chao scale", () => {
    // Same relative pitch trajectory (+3 semitones down to -3 semitones)
    const maleHz = [142.7, 134.7, 120, 106.9, 100.9];
    const femaleHz = maleHz.map((h) => h * 2);

    const maleChao = normalizeToChaoScale(maleHz, 120);
    const femaleChao = normalizeToChaoScale(femaleHz, 240);

    for (let i = 0; i < maleChao.length; i += 1) {
      expect(maleChao[i]).toBeCloseTo(femaleChao[i]!, 2);
    }

    const score = computeContourSimilarity(
      maleChao.filter((v): v is number => v !== null),
      femaleChao,
    );
    expect(score).toBe(100);
  });
});

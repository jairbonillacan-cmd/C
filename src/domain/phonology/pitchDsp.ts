export interface PitchFrameInput {
  frequency: number;
  clarity: number;
  rms: number;
}

export interface PitchGateOptions {
  minClarity?: number;
  minRms?: number;
  minHz?: number;
  maxHz?: number;
}

const DEFAULT_GATE: Required<PitchGateOptions> = {
  minClarity: 0.85,
  minRms: 0.012,
  minHz: 75,
  maxHz: 500,
};

export function computeRms(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const v = samples[i]!;
    sum += v * v;
  }
  return Math.sqrt(sum / samples.length);
}

/**
 * Discards unvoiced consonants, background noise, and out-of-speech-range frequencies.
 */
export function gatePitchFrame(
  frame: PitchFrameInput,
  opts: PitchGateOptions = {},
): number | null {
  const cfg = { ...DEFAULT_GATE, ...opts };
  if (!Number.isFinite(frame.frequency) || !Number.isFinite(frame.clarity)) return null;
  if (frame.rms < cfg.minRms) return null;
  if (frame.clarity < cfg.minClarity) return null;
  if (frame.frequency < cfg.minHz || frame.frequency > cfg.maxHz) return null;
  return frame.frequency;
}

/**
 * Sliding temporal median filter to suppress single-frame octave errors.
 */
export function medianFilter(
  values: ReadonlyArray<number | null>,
  windowSize = 5,
): Array<number | null> {
  const half = Math.floor(Math.max(1, windowSize) / 2);
  return values.map((val, idx) => {
    if (val === null) return null;
    const windowVals: number[] = [];
    const start = Math.max(0, idx - half);
    const end = Math.min(values.length - 1, idx + half);
    for (let i = start; i <= end; i += 1) {
      const candidate = values[i];
      if (candidate !== null && candidate !== undefined) {
        windowVals.push(candidate);
      }
    }
    if (windowVals.length === 0) return null;
    windowVals.sort((a, b) => a - b);
    return windowVals[Math.floor(windowVals.length / 2)]!;
  });
}

export function computeMedianHz(values: ReadonlyArray<number | null>): number | null {
  const voiced = values.filter((v): v is number => v !== null && Number.isFinite(v) && v > 0);
  if (voiced.length === 0) return null;
  voiced.sort((a, b) => a - b);
  return voiced[Math.floor(voiced.length / 2)]!;
}

/**
 * Speaker-adaptive normalization in semitones relative to speaker median F0,
 * mapped cleanly onto the Chao 1..5 tonal pitch scale so both deep male and high female
 * voices align to identical visual contour shapes.
 */
export function normalizeToChaoScale(
  f0Series: ReadonlyArray<number | null>,
  speakerMedianHz?: number,
): Array<number | null> {
  const median = speakerMedianHz ?? computeMedianHz(f0Series);
  if (!median || median <= 0) {
    return f0Series.map(() => null);
  }

  return f0Series.map((hz) => {
    if (hz === null || hz <= 0) return null;
    const semitones = 12 * Math.log2(hz / median);
    // Typical conversational Mandarin spans roughly +/- 6 semitones around speaker median
    const chao = 3 + (semitones / 6) * 2;
    return Math.max(1, Math.min(5, chao));
  });
}

/**
 * Shape-matching score (0..100) comparing normalized user contour against canonical reference
 * using linear resampling of voiced span so speaking speed differences don't penalize shape.
 */
export function computeContourSimilarity(
  referenceChao: readonly number[],
  userChao: ReadonlyArray<number | null>,
): number | null {
  const voiced = userChao.filter((v): v is number => v !== null);
  if (voiced.length < 4 || referenceChao.length < 2) return null;

  const targetLen = referenceChao.length;
  let totalAbsDiff = 0;

  for (let i = 0; i < targetLen; i += 1) {
    const ratio = i / (targetLen - 1);
    const srcIdx = ratio * (voiced.length - 1);
    const lo = Math.floor(srcIdx);
    const hi = Math.min(voiced.length - 1, lo + 1);
    const frac = srcIdx - lo;
    const userVal = voiced[lo]! * (1 - frac) + voiced[hi]! * frac;
    totalAbsDiff += Math.abs(referenceChao[i]! - userVal);
  }

  const meanAbsError = totalAbsDiff / targetLen; // Max plausible error ~4 Chao units
  const score = Math.round(Math.max(0, Math.min(100, (1 - meanAbsError / 2.2) * 100)));
  return score;
}

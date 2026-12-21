import type { AcousticContourId, ResolvedSyllable, ToneNumber } from "./toneSandhi";

export interface ContourPoint {
  /** Normalized time 0..1 within the syllable */
  t: number;
  /** Chao pitch level 1..5 */
  pitch: number;
}

/**
 * Canonical Chao pitch trajectories (scale 1..5) for Mandarin tones.
 * Neutral tone pitch height adapts authentically to the preceding tone.
 */
export function getSingleSyllableContour(
  contour: AcousticContourId,
  previousTone?: ToneNumber,
): ContourPoint[] {
  switch (contour) {
    case "55":
      return [
        { t: 0, pitch: 4.8 },
        { t: 0.5, pitch: 4.85 },
        { t: 1, pitch: 4.8 },
      ];
    case "35":
      return [
        { t: 0, pitch: 2.7 },
        { t: 0.35, pitch: 3.1 },
        { t: 0.75, pitch: 4.2 },
        { t: 1, pitch: 4.8 },
      ];
    case "214":
      return [
        { t: 0, pitch: 2.2 },
        { t: 0.45, pitch: 1.15 },
        { t: 0.72, pitch: 1.7 },
        { t: 1, pitch: 3.6 },
      ];
    case "21":
      return [
        { t: 0, pitch: 2.15 },
        { t: 0.55, pitch: 1.25 },
        { t: 1, pitch: 1.15 },
      ];
    case "51":
      return [
        { t: 0, pitch: 4.9 },
        { t: 0.35, pitch: 4.1 },
        { t: 0.75, pitch: 2.1 },
        { t: 1, pitch: 1.2 },
      ];
    case "neutral": {
      const target =
        previousTone === 1
          ? 2.2
          : previousTone === 2
            ? 3.0
            : previousTone === 3
              ? 3.9
              : previousTone === 4
                ? 1.5
                : 2.8;
      return [
        { t: 0, pitch: target },
        { t: 0.6, pitch: target - 0.15 },
        { t: 1, pitch: target - 0.25 },
      ];
    }
  }
}

export function interpolateContour(points: readonly ContourPoint[], t: number): number {
  if (points.length === 0) return 3;
  if (points.length === 1) return points[0]!.pitch;
  const clamped = Math.max(0, Math.min(1, t));

  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i]!;
    const p1 = points[i + 1]!;
    if (clamped >= p0.t && clamped <= p1.t) {
      const span = p1.t - p0.t || 1;
      const local = (clamped - p0.t) / span;
      // Smoothstep interpolation for natural vocal glide
      const smooth = local * local * (3 - 2 * local);
      return p0.pitch + (p1.pitch - p0.pitch) * smooth;
    }
  }
  return points[points.length - 1]!.pitch;
}

export interface PhraseContourSample {
  /** Normalized phrase timeline 0..1 */
  t: number;
  /** Chao level 1..5 */
  pitch: number;
  syllableIndex: number;
  tone: ToneNumber;
}

export function samplePhraseContour(
  resolved: readonly ResolvedSyllable[],
  samplesPerSyllable = 20,
): PhraseContourSample[] {
  if (resolved.length === 0) return [];
  const result: PhraseContourSample[] = [];
  const gapRatio = 0.08;
  const totalSyllables = resolved.length;
  const slotWidth = (1 - gapRatio * Math.max(0, totalSyllables - 1)) / totalSyllables;

  resolved.forEach((syl, idx) => {
    const prevTone = idx > 0 ? resolved[idx - 1]!.surfaceTone : undefined;
    const pts = getSingleSyllableContour(syl.acousticContour, prevTone);
    const startT = idx * (slotWidth + gapRatio);
    for (let s = 0; s < samplesPerSyllable; s += 1) {
      const localT = samplesPerSyllable === 1 ? 0.5 : s / (samplesPerSyllable - 1);
      result.push({
        t: startT + localT * slotWidth,
        pitch: interpolateContour(pts, localT),
        syllableIndex: idx,
        tone: syl.surfaceTone,
      });
    }
  });

  return result;
}

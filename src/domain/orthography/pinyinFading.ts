import {
  getToneSymbol,
  type ResolvedSyllable,
  type ToneNumber,
} from "../phonology/toneSandhi";

/**
 * Progressive Pinyin Fading levels (ADR-002):
 * 0 = Full pinyin with tone marks + tone color/symbol
 * 1 = Tone-only cue (contour/symbol + accessible color, ZERO Latin letters)
 * 2 = Hidden (Pure Hanzi; pinyin only revealed as deferred feedback after recall)
 */
export type FadingLevel = 0 | 1 | 2;

export interface FadingCardSnapshot {
  reps: number;
  stability: number;
  lapses: number;
  lastRating?: 1 | 2 | 3 | 4;
  previousLevel?: FadingLevel;
}

export function computeFadingLevel(snapshot: FadingCardSnapshot): FadingLevel {
  const { reps, stability, lapses, lastRating, previousLevel } = snapshot;

  // Gentle demotion on lapse from pure Hanzi (Level 2 -> Level 1, never abrupt reset to 0)
  if (previousLevel === 2 && lastRating === 1) {
    return 1;
  }

  // Repeated lapses at Level 1 bring back full support temporarily
  if (previousLevel === 1 && lastRating === 1 && lapses >= 2 && stability < 1.5) {
    return 0;
  }

  if (reps >= 4 && stability >= 7 && lastRating !== 1) {
    return 2;
  }

  if (reps >= 2 && stability >= 1.5) {
    return 1;
  }

  return 0;
}

export interface RenderedPinyinCue {
  level: FadingLevel;
  /** Visible text above/below Hanzi before recall attempt */
  displayText: string;
  /** Surface tone used for accessible color/badge styling */
  surfaceTone: ToneNumber;
  /** True if sandhi altered the lexical tone */
  isSandhiAltered: boolean;
  /** Full deferred feedback string (lexical -> surface if sandhi) */
  deferredFeedbackText: string;
}

export function renderSyllableCue(
  syllable: ResolvedSyllable,
  level: FadingLevel,
  showSurfaceSandhi = true,
): RenderedPinyinCue {
  const isSandhiAltered = syllable.lexicalTone !== syllable.surfaceTone;
  const shownPinyin = showSurfaceSandhi ? syllable.surfacePinyin : syllable.lexicalPinyin;
  const deferredFeedbackText = isSandhiAltered
    ? `${syllable.lexicalPinyin} → ${syllable.surfacePinyin}`
    : syllable.surfacePinyin;

  if (level === 0) {
    return {
      level,
      displayText: shownPinyin,
      surfaceTone: syllable.surfaceTone,
      isSandhiAltered,
      deferredFeedbackText,
    };
  }

  if (level === 1) {
    // Strictly ZERO Latin letters: only tone diacritic/contour symbol
    return {
      level,
      displayText: getToneSymbol(syllable.surfaceTone),
      surfaceTone: syllable.surfaceTone,
      isSandhiAltered,
      deferredFeedbackText,
    };
  }

  return {
    level: 2,
    displayText: "",
    surfaceTone: syllable.surfaceTone,
    isSandhiAltered,
    deferredFeedbackText,
  };
}

export function getFadingLabelEs(level: FadingLevel): string {
  switch (level) {
    case 0:
      return "Nivel 0 · Pinyin completo";
    case 1:
      return "Nivel 1 · Solo pista tonal";
    case 2:
      return "Nivel 2 · Hanzi puro";
  }
}

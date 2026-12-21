export type ToneNumber = 0 | 1 | 2 | 3 | 4;

export type AcousticContourId = "55" | "35" | "214" | "21" | "51" | "neutral";

export type SandhiRuleKind =
  | "none"
  | "t3_t3"
  | "bu_sandhi"
  | "yi_before_t4"
  | "yi_before_t123"
  | "half_third";

export interface SyllableInput {
  hanzi: string;
  basePinyin: string;
  lexicalTone: ToneNumber;
  yiContext?: "default" | "counting" | "ordinal" | "final";
  prosodicGroup?: number;
}

export interface ResolvedSyllable {
  hanzi: string;
  basePinyin: string;
  lexicalTone: ToneNumber;
  surfaceTone: ToneNumber;
  lexicalPinyin: string;
  surfacePinyin: string;
  acousticContour: AcousticContourId;
  sandhiRule: SandhiRuleKind;
  explanationEs?: string;
}

const TONE_MARKS: Record<string, [string, string, string, string]> = {
  a: ["ā", "á", "ǎ", "à"],
  e: ["ē", "é", "ě", "è"],
  i: ["ī", "í", "ǐ", "ì"],
  o: ["ō", "ó", "ǒ", "ò"],
  u: ["ū", "ú", "ǔ", "ù"],
  ü: ["ǖ", "ǘ", "ǚ", "ǜ"],
};

const VOWELS = new Set(["a", "e", "i", "o", "u", "ü"]);

/**
 * Applies standard Hanyu Pinyin tone placement rules:
 * 1. Neutral tone (0) has no diacritic.
 * 2. 'a' or 'e' always takes the mark.
 * 3. In 'ou', 'o' takes the mark.
 * 4. Otherwise the final vowel takes the mark (e.g., iu -> iú, ui -> uì).
 */
export function applyPinyinToneMark(basePinyin: string, tone: ToneNumber): string {
  const normalized = basePinyin.trim().replaceAll("v", "ü").replaceAll("V", "Ü");
  if (tone === 0 || normalized.length === 0) {
    return normalized;
  }

  const lower = normalized.toLowerCase();
  const markIndex = tone - 1;

  let targetIdx = -1;
  if (lower.includes("a")) {
    targetIdx = lower.indexOf("a");
  } else if (lower.includes("e")) {
    targetIdx = lower.indexOf("e");
  } else if (lower.includes("ou")) {
    targetIdx = lower.indexOf("o");
  } else {
    for (let i = lower.length - 1; i >= 0; i -= 1) {
      const ch = lower[i];
      if (ch && VOWELS.has(ch)) {
        targetIdx = i;
        break;
      }
    }
  }

  if (targetIdx === -1) {
    return normalized;
  }

  const vowel = lower[targetIdx]!;
  const replacementSet = TONE_MARKS[vowel];
  if (!replacementSet) {
    return normalized;
  }

  const marked = replacementSet[markIndex]!;
  const originalChar = normalized[targetIdx]!;
  const finalChar =
    originalChar === originalChar.toUpperCase() && originalChar !== originalChar.toLowerCase()
      ? marked.toUpperCase()
      : marked;

  return normalized.slice(0, targetIdx) + finalChar + normalized.slice(targetIdx + 1);
}

export function toneToBaseContour(tone: ToneNumber): AcousticContourId {
  switch (tone) {
    case 1:
      return "55";
    case 2:
      return "35";
    case 3:
      return "214";
    case 4:
      return "51";
    case 0:
      return "neutral";
  }
}

export function resolveToneSandhi(syllables: readonly SyllableInput[]): ResolvedSyllable[] {
  const surfaceTones: ToneNumber[] = syllables.map((s) => s.lexicalTone);
  const rules: SandhiRuleKind[] = syllables.map(() => "none");
  const explanations: Array<string | undefined> = syllables.map(() => undefined);

  // Pass 1: Morphophonological sandhi for 不 (bù) and 一 (yī)
  for (let i = 0; i < syllables.length - 1; i += 1) {
    const curr = syllables[i]!;
    const next = syllables[i + 1]!;
    const sameGroup =
      curr.prosodicGroup === undefined ||
      next.prosodicGroup === undefined ||
      curr.prosodicGroup === next.prosodicGroup;

    if (!sameGroup) continue;

    if (curr.hanzi === "不" && curr.lexicalTone === 4 && next.lexicalTone === 4) {
      surfaceTones[i] = 2;
      rules[i] = "bu_sandhi";
      explanations[i] = "不 (bù) sube a tono 2 (bú) antes de otro tono 4.";
      continue;
    }

    if (curr.hanzi === "一" && curr.lexicalTone === 1) {
      const ctx = curr.yiContext ?? "default";
      if (ctx === "default") {
        if (next.lexicalTone === 4) {
          surfaceTones[i] = 2;
          rules[i] = "yi_before_t4";
          explanations[i] = "一 (yī) sube a tono 2 (yí) antes de un tono 4.";
        } else if (next.lexicalTone === 1 || next.lexicalTone === 2 || next.lexicalTone === 3) {
          surfaceTones[i] = 4;
          rules[i] = "yi_before_t123";
          explanations[i] = "一 (yī) baja a tono 4 (yì) antes de tonos 1, 2 o 3.";
        }
      }
    }
  }

  // Pass 2: Third Tone Sandhi (T3 + T3 -> T2 + T3), respecting prosodic groups
  for (let i = 0; i < syllables.length - 1; i += 1) {
    const curr = syllables[i]!;
    const next = syllables[i + 1]!;
    const sameGroup =
      curr.prosodicGroup === undefined ||
      next.prosodicGroup === undefined ||
      curr.prosodicGroup === next.prosodicGroup;

    if (!sameGroup) continue;

    if (surfaceTones[i] === 3 && surfaceTones[i + 1] === 3) {
      surfaceTones[i] = 2;
      rules[i] = "t3_t3";
      explanations[i] = "Doble tono 3: el primer tono 3 se pronuncia como tono 2 ascendente.";
    }
  }

  // Pass 3: Acoustic contour annotation (including half-third [21] before T1/T2/T4/T0)
  return syllables.map((s, i) => {
    const surfaceTone = surfaceTones[i]!;
    let rule = rules[i]!;
    let explanation = explanations[i];
    let acousticContour = toneToBaseContour(surfaceTone);

    const hasFollowing = i < syllables.length - 1;
    if (surfaceTone === 3 && hasFollowing) {
      const nextSurface = surfaceTones[i + 1]!;
      if (nextSurface !== 3) {
        acousticContour = "21";
        if (rule === "none") {
          rule = "half_third";
          explanation =
            "Medio tono 3 [21]: en habla real ante otro tono, baja grave y no vuelve a subir.";
        }
      }
    }

    return {
      hanzi: s.hanzi,
      basePinyin: s.basePinyin,
      lexicalTone: s.lexicalTone,
      surfaceTone,
      lexicalPinyin: applyPinyinToneMark(s.basePinyin, s.lexicalTone),
      surfacePinyin: applyPinyinToneMark(s.basePinyin, surfaceTone),
      acousticContour,
      sandhiRule: rule,
      explanationEs: explanation,
    };
  });
}

export function hasActiveSandhi(resolved: readonly ResolvedSyllable[]): boolean {
  return resolved.some(
    (s) =>
      s.sandhiRule === "t3_t3" ||
      s.sandhiRule === "bu_sandhi" ||
      s.sandhiRule === "yi_before_t4" ||
      s.sandhiRule === "yi_before_t123",
  );
}

export function getToneSymbol(tone: ToneNumber): string {
  switch (tone) {
    case 1:
      return "ˉ";
    case 2:
      return "ˊ";
    case 3:
      return "ˇ";
    case 4:
      return "ˋ";
    case 0:
      return "·";
  }
}

export function getToneLabelEs(tone: ToneNumber): string {
  switch (tone) {
    case 1:
      return "Tono 1 · Alto plano [55]";
    case 2:
      return "Tono 2 · Ascendente [35]";
    case 3:
      return "Tono 3 · Bajo [21 / 214]";
    case 4:
      return "Tono 4 · Descendente [51]";
    case 0:
      return "Tono neutro · Ligero";
  }
}

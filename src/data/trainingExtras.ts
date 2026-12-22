import type { SyllableInput } from "../domain/phonology/toneSandhi";

/**
 * Curated minimal-pair auditory contrasts specifically targeting Spanish-L1 bottlenecks
 * documented in docs/01-research.md (VOT aspiration, retroflex vs. alveolo-palatal, u vs. ü).
 */
export interface SpanishMinimalPair {
  id: string;
  categoryEs: string;
  contrastLabel: string;
  explanationEs: string;
  left: {
    hanzi: string;
    syllables: readonly SyllableInput[];
    meaningEs: string;
    cueEs: string;
  };
  right: {
    hanzi: string;
    syllables: readonly SyllableInput[];
    meaningEs: string;
    cueEs: string;
  };
}

export const SPANISH_MINIMAL_PAIRS: readonly SpanishMinimalPair[] = [
  {
    id: "mp-vot-bp",
    categoryEs: "Aspiración (VOT)",
    contrastLabel: "b [p] vs. p [pʰ]",
    explanationEs: "«b» es sorda sin aire; «p» expulsa un soplo de aire claro.",
    left: {
      hanzi: "不",
      syllables: [{ hanzi: "不", basePinyin: "bu", lexicalTone: 4 }],
      meaningEs: "no",
      cueEs: "Sin aire (bù)",
    },
    right: {
      hanzi: "怕",
      syllables: [{ hanzi: "怕", basePinyin: "pa", lexicalTone: 4 }],
      meaningEs: "temer",
      cueEs: "Con soplo fuerte (pà)",
    },
  },
  {
    id: "mp-vot-dt",
    categoryEs: "Aspiración (VOT)",
    contrastLabel: "d [t] vs. t [tʰ]",
    explanationEs: "«d» suena como una «t» suave española; «t» añade aspiración notoria.",
    left: {
      hanzi: "大",
      syllables: [{ hanzi: "大", basePinyin: "da", lexicalTone: 4 }],
      meaningEs: "grande",
      cueEs: "Sin aire (dà)",
    },
    right: {
      hanzi: "他",
      syllables: [{ hanzi: "他", basePinyin: "ta", lexicalTone: 1 }],
      meaningEs: "él",
      cueEs: "Con aire (tā)",
    },
  },
  {
    id: "mp-retro-palatal-cq",
    categoryEs: "Retrofleja vs. Palatal",
    contrastLabel: "ch [tʂʰ] vs. q [tɕʰ]",
    explanationEs: "En «ch» la lengua se curva atrás; en «q» la lengua se aplana adelante con «i/ü».",
    left: {
      hanzi: "吃",
      syllables: [{ hanzi: "吃", basePinyin: "chi", lexicalTone: 1 }],
      meaningEs: "comer",
      cueEs: "Lengua atrás (chī)",
    },
    right: {
      hanzi: "七",
      syllables: [{ hanzi: "七", basePinyin: "qi", lexicalTone: 1 }],
      meaningEs: "siete",
      cueEs: "Lengua plana (qī)",
    },
  },
  {
    id: "mp-retro-palatal-sx",
    categoryEs: "Retrofleja vs. Palatal",
    contrastLabel: "sh [ʂ] vs. x [ɕ]",
    explanationEs: "«sh» suena más hueca/retrofleja; «x» es aguda con sonrisa suave.",
    left: {
      hanzi: "是",
      syllables: [{ hanzi: "是", basePinyin: "shi", lexicalTone: 4 }],
      meaningEs: "ser",
      cueEs: "Retrofleja (shì)",
    },
    right: {
      hanzi: "谢",
      syllables: [{ hanzi: "谢", basePinyin: "xie", lexicalTone: 4 }],
      meaningEs: "agradecer",
      cueEs: "Palatal aguda (xiè)",
    },
  },
  {
    id: "mp-vowel-u-umlaut",
    categoryEs: "Vocal u vs. ü",
    contrastLabel: "u [u] vs. ü [y]",
    explanationEs: "Para «ü» mantén labios en círculo de «u» pronunciando una «i».",
    left: {
      hanzi: "书",
      syllables: [{ hanzi: "书", basePinyin: "shu", lexicalTone: 1 }],
      meaningEs: "libro",
      cueEs: "u normal (shū)",
    },
    right: {
      hanzi: "去",
      syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
      meaningEs: "ir",
      cueEs: "ü redondeada (qù)",
    },
  },
];

/**
 * Curated VWFA visual confusable discrimination sets (Guan et al. 2011; Cao et al. 2013).
 * Trains posterior VWFA to discriminate fine stroke/component differences rapidly.
 */
export interface VisualConfusableSet {
  id: string;
  hintEs: string;
  differenceEs: string;
  options: Array<{
    hanzi: string;
    pinyin: string;
    meaningEs: string;
  }>;
}

export const VISUAL_CONFUSABLE_SETS: readonly VisualConfusableSet[] = [
  {
    id: "vc-ren-da-tian",
    hintEs: "Distingue el trazo horizontal superior",
    differenceEs: "人 (2 trazos) → añade brazos = 大 (grande) → añade cielo arriba = 天 (día).",
    options: [
      { hanzi: "人", pinyin: "rén", meaningEs: "persona" },
      { hanzi: "大", pinyin: "dà", meaningEs: "grande" },
      { hanzi: "天", pinyin: "tiān", meaningEs: "cielo / día" },
    ],
  },
  {
    id: "vc-kou-ri-yue",
    hintEs: "Cuenta los trazos horizontales interiores",
    differenceEs: "口 (vacío: boca) · 日 (1 raya: sol) · 月 (2 rayas + patas: luna).",
    options: [
      { hanzi: "口", pinyin: "kǒu", meaningEs: "boca" },
      { hanzi: "日", pinyin: "rì", meaningEs: "sol / día" },
      { hanzi: "月", pinyin: "yuè", meaningEs: "luna / mes" },
    ],
  },
  {
    id: "vc-ma-family",
    hintEs: "Mira el radical de la izquierda (todos suenan «ma»)",
    differenceEs: "马 (base: caballo) · 女+马 = 妈 (mamá) · 口+马 = 吗 (pregunta).",
    options: [
      { hanzi: "马", pinyin: "mǎ", meaningEs: "caballo" },
      { hanzi: "妈", pinyin: "mā", meaningEs: "mamá" },
      { hanzi: "吗", pinyin: "ma", meaningEs: "partícula pregunta" },
    ],
  },
  {
    id: "vc-ta-pronouns",
    hintEs: "Misma pronunciación tā, distinto radical semántico",
    differenceEs: "亻+也 = 他 (él) · 女+也 = 她 (ella) · 也 solo = también.",
    options: [
      { hanzi: "他", pinyin: "tā", meaningEs: "él" },
      { hanzi: "她", pinyin: "tā", meaningEs: "ella" },
      { hanzi: "也", pinyin: "yě", meaningEs: "también" },
    ],
  },
  {
    id: "vc-men-wen-men-pl",
    hintEs: "Puerta 门 como semántico o como pista fonética",
    differenceEs: "门 (puerta) · 口 dentro de 门 = 问 (preguntar) · 亻+门 = 们 (plural).",
    options: [
      { hanzi: "门", pinyin: "mén", meaningEs: "puerta" },
      { hanzi: "问", pinyin: "wèn", meaningEs: "preguntar" },
      { hanzi: "们", pinyin: "men", meaningEs: "plural de personas" },
    ],
  },
  {
    id: "vc-mu-mi-shui",
    hintEs: "Fíjate en los trazos diagonales y gotas",
    differenceEs: "木 (árbol) · 米 (arroz: añade 2 granos arriba) · 水 (agua: flujo sin horizontal superior).",
    options: [
      { hanzi: "木", pinyin: "mù", meaningEs: "árbol / madera" },
      { hanzi: "米", pinyin: "mǐ", meaningEs: "arroz" },
      { hanzi: "水", pinyin: "shuǐ", meaningEs: "agua" },
    ],
  },
];

import type { TonePairDrill } from "./schemas";
import type { SpanishMinimalPair, VisualConfusableSet } from "./trainingExtras";

/**
 * 20 additional HVPT tone-pair drills (1 per each of the 20 Mandarin disyllabic tone pairs),
 * expanding the Tone Lab corpus from 46 to 66 words (>= 3 distinct lexical items per pair)
 * and adding 4 high-frequency Tone Sandhi contrasts (一年, 一半, 可以, 不要).
 */
export const EXTRA_TONE_PAIR_DRILLS: readonly TonePairDrill[] = [
  // Row 1: T1 + {1, 2, 3, 4, 0}
  {
    id: "pair-1-1-c",
    pairKey: "1-1",
    firstTone: 1,
    secondTone: 1,
    hanzi: "飞机",
    syllables: [
      { hanzi: "飞", basePinyin: "fei", lexicalTone: 1 },
      { hanzi: "机", basePinyin: "ji", lexicalTone: 1 },
    ],
    meaningEs: "avión",
    isSandhi: false,
    difficultyTier: "anchor",
    audioKey: "pair-1-1-c",
  },
  {
    id: "pair-1-2-c",
    pairKey: "1-2",
    firstTone: 1,
    secondTone: 2,
    hanzi: "一年",
    syllables: [
      { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
      { hanzi: "年", basePinyin: "nian", lexicalTone: 2 },
    ],
    meaningEs: "un año",
    isSandhi: true,
    sandhiExplanationEs: "Regla de 一: ante tono 2 (nián), yī baja a tono 4 (yì nián).",
    difficultyTier: "confusable",
    audioKey: "pair-1-2-c",
  },
  {
    id: "pair-1-3-c",
    pairKey: "1-3",
    firstTone: 1,
    secondTone: 3,
    hanzi: "中午",
    syllables: [
      { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
      { hanzi: "午", basePinyin: "wu", lexicalTone: 3 },
    ],
    meaningEs: "mediodía",
    isSandhi: false,
    difficultyTier: "core",
    audioKey: "pair-1-3-c",
  },
  {
    id: "pair-1-4-c",
    pairKey: "1-4",
    firstTone: 1,
    secondTone: 4,
    hanzi: "一半",
    syllables: [
      { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
      { hanzi: "半", basePinyin: "ban", lexicalTone: 4 },
    ],
    meaningEs: "la mitad",
    isSandhi: true,
    sandhiExplanationEs: "Regla de 一: ante tono 4 (bàn), yī sube a tono 2 (yí bàn).",
    difficultyTier: "confusable",
    audioKey: "pair-1-4-c",
  },
  {
    id: "pair-1-0-c",
    pairKey: "1-0",
    firstTone: 1,
    secondTone: 0,
    hanzi: "衣服",
    syllables: [
      { hanzi: "衣", basePinyin: "yi", lexicalTone: 1 },
      { hanzi: "服", basePinyin: "fu", lexicalTone: 0 },
    ],
    meaningEs: "ropa",
    isSandhi: false,
    difficultyTier: "anchor",
    audioKey: "pair-1-0-c",
  },

  // Row 2: T2 + {1, 2, 3, 4, 0}
  {
    id: "pair-2-1-c",
    pairKey: "2-1",
    firstTone: 2,
    secondTone: 1,
    hanzi: "昨天",
    syllables: [
      { hanzi: "昨", basePinyin: "zuo", lexicalTone: 2 },
      { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
    ],
    meaningEs: "ayer",
    isSandhi: false,
    difficultyTier: "core",
    audioKey: "pair-2-1-c",
  },
  {
    id: "pair-2-2-c",
    pairKey: "2-2",
    firstTone: 2,
    secondTone: 2,
    hanzi: "明年",
    syllables: [
      { hanzi: "明", basePinyin: "ming", lexicalTone: 2 },
      { hanzi: "年", basePinyin: "nian", lexicalTone: 2 },
    ],
    meaningEs: "el año que viene",
    isSandhi: false,
    difficultyTier: "confusable",
    audioKey: "pair-2-2-c",
  },
  {
    id: "pair-2-3-c",
    pairKey: "2-3",
    firstTone: 2,
    secondTone: 3,
    hanzi: "没有",
    syllables: [
      { hanzi: "没", basePinyin: "mei", lexicalTone: 2 },
      { hanzi: "有", basePinyin: "you", lexicalTone: 3 },
    ],
    meaningEs: "no tener / no haber",
    isSandhi: false,
    difficultyTier: "confusable",
    audioKey: "pair-2-3-c",
  },
  {
    id: "pair-2-4-c",
    pairKey: "2-4",
    firstTone: 2,
    secondTone: 4,
    hanzi: "城市",
    syllables: [
      { hanzi: "城", basePinyin: "cheng", lexicalTone: 2 },
      { hanzi: "市", basePinyin: "shi", lexicalTone: 4 },
    ],
    meaningEs: "ciudad",
    isSandhi: false,
    difficultyTier: "core",
    audioKey: "pair-2-4-c",
  },
  {
    id: "pair-2-0-c",
    pairKey: "2-0",
    firstTone: 2,
    secondTone: 0,
    hanzi: "便宜",
    syllables: [
      { hanzi: "便", basePinyin: "pian", lexicalTone: 2 },
      { hanzi: "宜", basePinyin: "yi", lexicalTone: 0 },
    ],
    meaningEs: "barato / económico",
    isSandhi: false,
    difficultyTier: "core",
    audioKey: "pair-2-0-c",
  },

  // Row 3: T3 + {1, 2, 3, 4, 0}
  {
    id: "pair-3-1-c",
    pairKey: "3-1",
    firstTone: 3,
    secondTone: 1,
    hanzi: "火车",
    syllables: [
      { hanzi: "火", basePinyin: "huo", lexicalTone: 3 },
      { hanzi: "车", basePinyin: "che", lexicalTone: 1 },
    ],
    meaningEs: "tren",
    isSandhi: false,
    difficultyTier: "core",
    audioKey: "pair-3-1-c",
  },
  {
    id: "pair-3-2-c",
    pairKey: "3-2",
    firstTone: 3,
    secondTone: 2,
    hanzi: "起床",
    syllables: [
      { hanzi: "起", basePinyin: "qi", lexicalTone: 3 },
      { hanzi: "床", basePinyin: "chuang", lexicalTone: 2 },
    ],
    meaningEs: "levantarse de la cama",
    isSandhi: false,
    difficultyTier: "confusable",
    audioKey: "pair-3-2-c",
  },
  {
    id: "pair-3-3-c",
    pairKey: "3-3",
    firstTone: 3,
    secondTone: 3,
    hanzi: "可以",
    syllables: [
      { hanzi: "可", basePinyin: "ke", lexicalTone: 3 },
      { hanzi: "以", basePinyin: "yi", lexicalTone: 3 },
    ],
    meaningEs: "poder / estar permitido",
    isSandhi: true,
    sandhiExplanationEs: "Doble tono 3: léxicamente kě yǐ (3-3), pero se pronuncia ké yǐ (2-3).",
    difficultyTier: "confusable",
    audioKey: "pair-3-3-c",
  },
  {
    id: "pair-3-4-c",
    pairKey: "3-4",
    firstTone: 3,
    secondTone: 4,
    hanzi: "准备",
    syllables: [
      { hanzi: "准", basePinyin: "zhun", lexicalTone: 3 },
      { hanzi: "备", basePinyin: "bei", lexicalTone: 4 },
    ],
    meaningEs: "preparar / estar listo",
    isSandhi: false,
    difficultyTier: "confusable",
    audioKey: "pair-3-4-c",
  },
  {
    id: "pair-3-0-c",
    pairKey: "3-0",
    firstTone: 3,
    secondTone: 0,
    hanzi: "晚上",
    syllables: [
      { hanzi: "晚", basePinyin: "wan", lexicalTone: 3 },
      { hanzi: "上", basePinyin: "shang", lexicalTone: 0 },
    ],
    meaningEs: "noche / por la noche",
    isSandhi: false,
    difficultyTier: "core",
    audioKey: "pair-3-0-c",
  },

  // Row 4: T4 + {1, 2, 3, 4, 0}
  {
    id: "pair-4-1-c",
    pairKey: "4-1",
    firstTone: 4,
    secondTone: 1,
    hanzi: "唱歌",
    syllables: [
      { hanzi: "唱", basePinyin: "chang", lexicalTone: 4 },
      { hanzi: "歌", basePinyin: "ge", lexicalTone: 1 },
    ],
    meaningEs: "cantar",
    isSandhi: false,
    difficultyTier: "anchor",
    audioKey: "pair-4-1-c",
  },
  {
    id: "pair-4-2-c",
    pairKey: "4-2",
    firstTone: 4,
    secondTone: 2,
    hanzi: "大学",
    syllables: [
      { hanzi: "大", basePinyin: "da", lexicalTone: 4 },
      { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
    ],
    meaningEs: "universidad",
    isSandhi: false,
    difficultyTier: "core",
    audioKey: "pair-4-2-c",
  },
  {
    id: "pair-4-3-c",
    pairKey: "4-3",
    firstTone: 4,
    secondTone: 3,
    hanzi: "电影",
    syllables: [
      { hanzi: "电", basePinyin: "dian", lexicalTone: 4 },
      { hanzi: "影", basePinyin: "ying", lexicalTone: 3 },
    ],
    meaningEs: "película / cine",
    isSandhi: false,
    difficultyTier: "core",
    audioKey: "pair-4-3-c",
  },
  {
    id: "pair-4-4-c",
    pairKey: "4-4",
    firstTone: 4,
    secondTone: 4,
    hanzi: "不要",
    syllables: [
      { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
      { hanzi: "要", basePinyin: "yao", lexicalTone: 4 },
    ],
    meaningEs: "no querer / no hagas",
    isSandhi: true,
    sandhiExplanationEs: "Regla de 不: ante tono 4 (yào), bù sube a tono 2 (bú yào).",
    difficultyTier: "confusable",
    audioKey: "pair-4-4-c",
  },
  {
    id: "pair-4-0-c",
    pairKey: "4-0",
    firstTone: 4,
    secondTone: 0,
    hanzi: "认识",
    syllables: [
      { hanzi: "认", basePinyin: "ren", lexicalTone: 4 },
      { hanzi: "识", basePinyin: "shi", lexicalTone: 0 },
    ],
    meaningEs: "conocer (a alguien)",
    isSandhi: false,
    difficultyTier: "anchor",
    audioKey: "pair-4-0-c",
  },
];

/**
 * 5 additional Spanish-L1 segmental minimal pairs (g/k, z/c, zh/j, r/l, en/eng),
 * expanding the Minimal Pairs Trainer from 5 to 10 high-yield contrasts.
 */
export const EXTRA_SPANISH_MINIMAL_PAIRS: readonly SpanishMinimalPair[] = [
  {
    id: "mp-vot-gk",
    categoryEs: "Aspiración (VOT)",
    contrastLabel: "g [k] vs. k [kʰ]",
    explanationEs:
      "«g» es sorda sin aire (parecida a una «k» muy suave); «k» libera un golpe velar fuerte de aire.",
    left: {
      hanzi: "个",
      syllables: [{ hanzi: "个", basePinyin: "ge", lexicalTone: 4 }],
      meaningEs: "clasificador universal",
      cueEs: "Sin aire (gè)",
    },
    right: {
      hanzi: "课",
      syllables: [{ hanzi: "课", basePinyin: "ke", lexicalTone: 4 }],
      meaningEs: "clase / lección",
      cueEs: "Con soplo velar (kè)",
    },
  },
  {
    id: "mp-affricate-zc",
    categoryEs: "Africadas dentales",
    contrastLabel: "z [ts] vs. c [tsʰ]",
    explanationEs:
      "Ambas se articulan con la lengua detrás de los dientes («ts»): «z» no expulsa aire, mientras «c» añade una aspiración nítida.",
    left: {
      hanzi: "在",
      syllables: [{ hanzi: "在", basePinyin: "zai", lexicalTone: 4 }],
      meaningEs: "estar en",
      cueEs: "«ts» sin aire (zài)",
    },
    right: {
      hanzi: "菜",
      syllables: [{ hanzi: "菜", basePinyin: "cai", lexicalTone: 4 }],
      meaningEs: "plato / verdura",
      cueEs: "«ts» con aire fuerte (cài)",
    },
  },
  {
    id: "mp-retro-palatal-zhj",
    categoryEs: "Retrofleja vs. Palatal",
    contrastLabel: "zh [tʂ] vs. j [tɕ]",
    explanationEs:
      "«zh» curva la punta de la lengua hacia atrás (vocal apagada en zhi); «j» aplana la lengua contra el paladar con «i» clara.",
    left: {
      hanzi: "知",
      syllables: [{ hanzi: "知", basePinyin: "zhi", lexicalTone: 1 }],
      meaningEs: "saber (en 知道)",
      cueEs: "Lengua atrás (zhī)",
    },
    right: {
      hanzi: "机",
      syllables: [{ hanzi: "机", basePinyin: "ji", lexicalTone: 1 }],
      meaningEs: "máquina / avión (en 飞机)",
      cueEs: "Lengua plana + i aguda (jī)",
    },
  },
  {
    id: "mp-liquid-rl",
    categoryEs: "Retrofleja r vs. Lateral l",
    contrastLabel: "r [ʐ] vs. l [l]",
    explanationEs:
      "La «r» del mandarín NO vibra como la «r» española: la punta de la lengua se curva sin tocar el paladar; la «l» sí toca los alvéolos.",
    left: {
      hanzi: "入",
      syllables: [{ hanzi: "入", basePinyin: "ru", lexicalTone: 4 }],
      meaningEs: "entrar",
      cueEs: "Lengua atrás sin vibrar (rù)",
    },
    right: {
      hanzi: "路",
      syllables: [{ hanzi: "路", basePinyin: "lu", lexicalTone: 4 }],
      meaningEs: "camino / calle",
      cueEs: "Lateral clara (lù)",
    },
  },
  {
    id: "mp-nasal-en-eng",
    categoryEs: "Final nasal -n vs. -ng",
    contrastLabel: "en [ən] vs. eng [əŋ]",
    explanationEs:
      "En «-n» la punta de la lengua cierra detrás de los dientes superiores; en «-ng» la lengua se mantiene abajo y resuena en la garganta.",
    left: {
      hanzi: "分",
      syllables: [{ hanzi: "分", basePinyin: "fen", lexicalTone: 1 }],
      meaningEs: "minuto / dividir",
      cueEs: "Cierre frontal -n (fēn)",
    },
    right: {
      hanzi: "风",
      syllables: [{ hanzi: "风", basePinyin: "feng", lexicalTone: 1 }],
      meaningEs: "viento",
      cueEs: "Resonancia trasera -ng (fēng)",
    },
  },
];

/**
 * 6 additional VWFA visual confusable discrimination trios built from M2–M5 characters,
 * expanding visual fine-detail training from 6 to 12 sets.
 */
export const EXTRA_VISUAL_CONFUSABLE_SETS: readonly VisualConfusableSet[] = [
  {
    id: "vc-ri-mu-tian",
    hintEs: "Cuenta las divisiones interiores dentro del rectángulo",
    differenceEs:
      "日 (1 línea horizontal: sol/día) · 目 (2 líneas horizontales: ojo) · 田 (cruz interior en 4 cuadros: campo).",
    options: [
      { hanzi: "日", pinyin: "rì", meaningEs: "sol / día" },
      { hanzi: "目", pinyin: "mù", meaningEs: "ojo" },
      { hanzi: "田", pinyin: "tián", meaningEs: "campo cultivado" },
    ],
  },
  {
    id: "vc-wu-niu-nian",
    hintEs: "Observa si el eje central sobresale por arriba",
    differenceEs:
      "午 (no sobresale arriba: mediodía en 中午) · 牛 (el eje central asoma arriba: vaca/leche 牛奶) · 年 (añade soporte superior e inferior: año).",
    options: [
      { hanzi: "午", pinyin: "wǔ", meaningEs: "mediodía" },
      { hanzi: "牛", pinyin: "niú", meaningEs: "vaca / buey" },
      { hanzi: "年", pinyin: "nián", meaningEs: "año" },
    ],
  },
  {
    id: "vc-qi-qi-chi",
    hintEs: "El radical izquierdo cambia significado y lectura al instante",
    differenceEs:
      "气 (aire/clima en 天气) · 氵+气 = 汽 (vapor en 汽车 coche) · 口+乞 = 吃 (boca sin raya extra → comer).",
    options: [
      { hanzi: "气", pinyin: "qì", meaningEs: "aire / clima" },
      { hanzi: "汽", pinyin: "qì", meaningEs: "vapor (en 汽车)" },
      { hanzi: "吃", pinyin: "chī", meaningEs: "comer" },
    ],
  },
  {
    id: "vc-jian-bei-ye",
    hintEs: "Fíjate en la curva inferior y en la barra horizontal superior",
    differenceEs:
      "见 (pierna curvada a la derecha: ver) · 贝 (dos patas abiertas sin techo: concha/valor) · 页 (barra superior + 贝: cabeza/página).",
    options: [
      { hanzi: "见", pinyin: "jiàn", meaningEs: "ver / encontrarse" },
      { hanzi: "贝", pinyin: "bèi", meaningEs: "concha / valor" },
      { hanzi: "页", pinyin: "yè", meaningEs: "página / cabeza" },
    ],
  },
  {
    id: "vc-xiu-ti-zhu",
    hintEs: "Todos empiezan con 亻 (persona); compara el componente derecho",
    differenceEs:
      "亻+木 = 休 (persona junto al árbol = descansar) · 亻+本 = 体 (añade raya base: cuerpo) · 亻+主 = 住 (vivir/residir).",
    options: [
      { hanzi: "休", pinyin: "xiū", meaningEs: "descansar" },
      { hanzi: "体", pinyin: "tǐ", meaningEs: "cuerpo" },
      { hanzi: "住", pinyin: "zhù", meaningEs: "vivir / residir" },
    ],
  },
  {
    id: "vc-mai-mai-shi",
    hintEs: "La cruz 十 arriba invierte el significado entre comprar y vender",
    differenceEs:
      "买 (sin cruz superior: comprar) · 十+买 = 卖 (añade 十 arriba: vender) · 宀+头 = 实 (techo con punto: real/verdadero).",
    options: [
      { hanzi: "买", pinyin: "mǎi", meaningEs: "comprar" },
      { hanzi: "卖", pinyin: "mài", meaningEs: "vender" },
      { hanzi: "实", pinyin: "shí", meaningEs: "real / verdadero" },
    ],
  },
];

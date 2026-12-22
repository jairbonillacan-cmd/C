import type { SyllableInput } from "../domain/phonology/toneSandhi";
import type { SrsCardRecord } from "../domain/srs/scheduler";
import { getItemFamiliarity } from "../domain/orthography/familiarity";

export interface PatternChunkToken {
  id: string;
  hanzi: string;
  syllables: readonly SyllableInput[];
  glossEs: string;
}

export interface GrammarPatternExercise {
  id: string;
  promptEs: string;
  targetHanzi: string;
  tokens: readonly PatternChunkToken[];
  noteEs: string;
}

export interface GrammarPattern {
  id: string;
  formula: string;
  titleEs: string;
  levelTag: string;
  explanationEs: string;
  spanishTrapEs: string;
  exercises: readonly GrammarPatternExercise[];
}

/**
 * 6 foundational Level 0–1 Mandarin structural patterns (Lemma-inspired pattern mastery),
 * trained via active morphosyntactic chunk assembly — zero isolated word translation.
 */
export const MODULE1_GRAMMAR_PATTERNS: readonly GrammarPattern[] = [
  {
    id: "pat-shi",
    formula: "S + 是 + Sustantivo",
    titleEs: "Identidad con 是 (ser)",
    levelTag: "HSK 1 · Ecuación",
    explanationEs: "Conecta dos sustantivos (persona = profesión, nombre o relación). Nunca se conjuga.",
    spanishTrapEs: "Nunca uses 是 para adjetivos simples («soy feliz / estoy bien»); para adjetivos usa 很.",
    exercises: [
      {
        id: "pat-shi-1",
        promptEs: "Construye: «Ella es profesora.»",
        targetHanzi: "她是老师",
        tokens: [
          { id: "t1", hanzi: "她", syllables: [{ hanzi: "她", basePinyin: "ta", lexicalTone: 1 }], glossEs: "ella" },
          { id: "t2", hanzi: "是", syllables: [{ hanzi: "是", basePinyin: "shi", lexicalTone: 4 }], glossEs: "ser" },
          {
            id: "t3",
            hanzi: "老师",
            syllables: [
              { hanzi: "老", basePinyin: "lao", lexicalTone: 3 },
              { hanzi: "师", basePinyin: "shi", lexicalTone: 1 },
            ],
            glossEs: "profesora",
          },
        ],
        noteEs: "Orden fijo Sujeto + 是 + Sustantivo sin artículo («una»).",
      },
      {
        id: "pat-shi-2",
        promptEs: "Construye: «Él es mi amigo.»",
        targetHanzi: "他是我的朋友",
        tokens: [
          { id: "t1", hanzi: "他", syllables: [{ hanzi: "他", basePinyin: "ta", lexicalTone: 1 }], glossEs: "él" },
          { id: "t2", hanzi: "是", syllables: [{ hanzi: "是", basePinyin: "shi", lexicalTone: 4 }], glossEs: "ser" },
          {
            id: "t3",
            hanzi: "我的",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "的", basePinyin: "de", lexicalTone: 0 },
            ],
            glossEs: "mi",
          },
          {
            id: "t4",
            hanzi: "朋友",
            syllables: [
              { hanzi: "朋", basePinyin: "peng", lexicalTone: 2 },
              { hanzi: "友", basePinyin: "you", lexicalTone: 0 },
            ],
            glossEs: "amigo",
          },
        ],
        noteEs: "的 une poseedor + poseído: 我的朋友.",
      },
      {
        id: "pat-shi-3",
        promptEs: "Construye: «No soy profesor.» (recuerda el sandhi bú shì)",
        targetHanzi: "我不是老师",
        tokens: [
          { id: "t1", hanzi: "我", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }], glossEs: "yo" },
          {
            id: "t2",
            hanzi: "不是",
            syllables: [
              { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
              { hanzi: "是", basePinyin: "shi", lexicalTone: 4 },
            ],
            glossEs: "no ser (bú shì)",
          },
          {
            id: "t3",
            hanzi: "老师",
            syllables: [
              { hanzi: "老", basePinyin: "lao", lexicalTone: 3 },
              { hanzi: "师", basePinyin: "shi", lexicalTone: 1 },
            ],
            glossEs: "profesor",
          },
        ],
        noteEs: "不 delante de 是 (T4) sube obligatoriamente a T2: bú shì.",
      },
    ],
  },
  {
    id: "pat-hen",
    formula: "S + 很 + Adjetivo",
    titleEs: "Adjetivos con 很 (sin usar 是)",
    levelTag: "HSK 1 · Predicado",
    explanationEs: "En mandarín el adjetivo actúa como verbo de estado y necesita 很 como puente natural.",
    spanishTrapEs: "Hispanohablantes suelen decir *我是好; lo correcto es 我很好 (con sandhi hén hǎo).",
    exercises: [
      {
        id: "pat-hen-1",
        promptEs: "Construye: «Estoy muy bien.»",
        targetHanzi: "我很好",
        tokens: [
          { id: "t1", hanzi: "我", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "yo" },
          { id: "t2", hanzi: "很", syllables: [{ hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 1 }], glossEs: "muy (puente)" },
          { id: "t3", hanzi: "好", syllables: [{ hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 1 }], glossEs: "bien" },
        ],
        noteEs: "Se agrupa [我] + [很好]: wǒ hén hǎo.",
      },
      {
        id: "pat-hen-2",
        promptEs: "Construye: «Yo también estoy muy bien.»",
        targetHanzi: "我也很好",
        tokens: [
          { id: "t1", hanzi: "我", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "yo" },
          { id: "t2", hanzi: "也", syllables: [{ hanzi: "也", basePinyin: "ye", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "también" },
          {
            id: "t3",
            hanzi: "很好",
            syllables: [
              { hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 1 },
            ],
            glossEs: "muy bien",
          },
        ],
        noteEs: "El adverbio 也 va siempre antes de 很 y después del sujeto.",
      },
      {
        id: "pat-hen-3",
        promptEs: "Construye: «Mamá está muy bien.»",
        targetHanzi: "妈妈很好",
        tokens: [
          {
            id: "t1",
            hanzi: "妈妈",
            syllables: [
              { hanzi: "妈", basePinyin: "ma", lexicalTone: 1 },
              { hanzi: "妈", basePinyin: "ma", lexicalTone: 0 },
            ],
            glossEs: "mamá",
          },
          { id: "t2", hanzi: "很", syllables: [{ hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 1 }], glossEs: "muy" },
          { id: "t3", hanzi: "好", syllables: [{ hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 1 }], glossEs: "bien" },
        ],
        noteEs: "Sin verbo copulativo: 妈妈 + 很 + 好.",
      },
    ],
  },
  {
    id: "pat-ma",
    formula: "Afirmación + 吗？",
    titleEs: "Preguntas sí/no con 吗",
    levelTag: "HSK 1 · Interrogación",
    explanationEs: "Añade la partícula átona 吗 (tono neutro) al final de cualquier afirmación sin cambiar el orden.",
    spanishTrapEs: "No subas la entonación final como en español — conserva los tonos intactos y deja 吗 ligero.",
    exercises: [
      {
        id: "pat-ma-1",
        promptEs: "Construye: «¿Estudias chino?»",
        targetHanzi: "你学习中文吗",
        tokens: [
          { id: "t1", hanzi: "你", syllables: [{ hanzi: "你", basePinyin: "ni", lexicalTone: 3 }], glossEs: "tú" },
          {
            id: "t2",
            hanzi: "学习",
            syllables: [
              { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
              { hanzi: "习", basePinyin: "xi", lexicalTone: 2 },
            ],
            glossEs: "estudiar",
          },
          {
            id: "t3",
            hanzi: "中文",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "文", basePinyin: "wen", lexicalTone: 2 },
            ],
            glossEs: "chino",
          },
          { id: "t4", hanzi: "吗", syllables: [{ hanzi: "吗", basePinyin: "ma", lexicalTone: 0 }], glossEs: "¿...?" },
        ],
        noteEs: "El orden sujeto-verbo-objeto jamás se invierte al preguntar.",
      },
      {
        id: "pat-ma-2",
        promptEs: "Construye: «¿Tienen té?»",
        targetHanzi: "有茶吗",
        tokens: [
          { id: "t1", hanzi: "有", syllables: [{ hanzi: "有", basePinyin: "you", lexicalTone: 3 }], glossEs: "haber / tener" },
          { id: "t2", hanzi: "茶", syllables: [{ hanzi: "茶", basePinyin: "cha", lexicalTone: 2 }], glossEs: "té" },
          { id: "t3", hanzi: "吗", syllables: [{ hanzi: "吗", basePinyin: "ma", lexicalTone: 0 }], glossEs: "¿...?" },
        ],
        noteEs: "Directo y natural en tiendas o cafeterías: 请问，有茶吗？",
      },
      {
        id: "pat-ma-3",
        promptEs: "Construye: «¿Mañana vas a la escuela?»",
        targetHanzi: "明天你去学校吗",
        tokens: [
          {
            id: "t1",
            hanzi: "明天",
            syllables: [
              { hanzi: "明", basePinyin: "ming", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "mañana",
          },
          { id: "t2", hanzi: "你", syllables: [{ hanzi: "你", basePinyin: "ni", lexicalTone: 3 }], glossEs: "tú" },
          { id: "t3", hanzi: "去", syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }], glossEs: "ir" },
          {
            id: "t4",
            hanzi: "学校",
            syllables: [
              { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
              { hanzi: "校", basePinyin: "xiao", lexicalTone: 4 },
            ],
            glossEs: "escuela",
          },
          { id: "t5", hanzi: "吗", syllables: [{ hanzi: "吗", basePinyin: "ma", lexicalTone: 0 }], glossEs: "¿...?" },
        ],
        noteEs: "El tiempo (明天) se coloca al principio o justo tras el sujeto, nunca al final.",
      },
    ],
  },
  {
    id: "pat-bu",
    formula: "S + 不 + Verbo",
    titleEs: "Negación con 不 (+ sandhi ante T4)",
    levelTag: "HSK 1 · Negación",
    explanationEs: "不 se coloca directamente antes del verbo. Si el verbo comienza con Tono 4, 不 cambia a T2 (bú).",
    spanishTrapEs: "El verbo 有 (tener) nunca usa 不; se niega con 没 (lo verás en Módulo 2).",
    exercises: [
      {
        id: "pat-bu-1",
        promptEs: "Construye: «No bebo café.»",
        targetHanzi: "我不喝咖啡",
        tokens: [
          { id: "t1", hanzi: "我", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }], glossEs: "yo" },
          { id: "t2", hanzi: "不", syllables: [{ hanzi: "不", basePinyin: "bu", lexicalTone: 4 }], glossEs: "no" },
          { id: "t3", hanzi: "喝", syllables: [{ hanzi: "喝", basePinyin: "he", lexicalTone: 1 }], glossEs: "beber" },
          {
            id: "t4",
            hanzi: "咖啡",
            syllables: [
              { hanzi: "咖", basePinyin: "ka", lexicalTone: 1 },
              { hanzi: "啡", basePinyin: "fei", lexicalTone: 1 },
            ],
            glossEs: "café",
          },
        ],
        noteEs: "喝 es Tono 1, así que 不 mantiene su Tono 4 (bù hē).",
      },
      {
        id: "pat-bu-2",
        promptEs: "Construye: «No voy mañana.»",
        targetHanzi: "我明天不去",
        tokens: [
          { id: "t1", hanzi: "我", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }], glossEs: "yo" },
          {
            id: "t2",
            hanzi: "明天",
            syllables: [
              { hanzi: "明", basePinyin: "ming", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "mañana",
          },
          { id: "t3", hanzi: "不", syllables: [{ hanzi: "不", basePinyin: "bu", lexicalTone: 4 }], glossEs: "no (bú)" },
          { id: "t4", hanzi: "去", syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }], glossEs: "ir" },
        ],
        noteEs: "去 es Tono 4 → sandhi obligatorio: bú qù.",
      },
      {
        id: "pat-bu-3",
        promptEs: "Construye: «No entiendo al escuchar.»",
        targetHanzi: "我听不懂",
        tokens: [
          { id: "t1", hanzi: "我", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }], glossEs: "yo" },
          { id: "t2", hanzi: "听", syllables: [{ hanzi: "听", basePinyin: "ting", lexicalTone: 1 }], glossEs: "escuchar" },
          { id: "t3", hanzi: "不", syllables: [{ hanzi: "不", basePinyin: "bu", lexicalTone: 4 }], glossEs: "no poder" },
          { id: "t4", hanzi: "懂", syllables: [{ hanzi: "懂", basePinyin: "dong", lexicalTone: 3 }], glossEs: "entender" },
        ],
        noteEs: "Complemento potencial clásico: 听 (escuchar) + 不 + 懂 (comprender).",
      },
    ],
  },
  {
    id: "pat-xiang",
    formula: "S + 想 / 要 + Verbo / Objeto",
    titleEs: "Deseo e intención con 想 y 要",
    levelTag: "HSK 1 · Modalidad",
    explanationEs: "想 expresa deseo suave («me apetece / quiero + verbo»); 要 expresa intención directa o pedir algo.",
    spanishTrapEs: "Con 我想 (dos T3 seguidos), recuerda elevar 我 a T2: wó xiǎng.",
    exercises: [
      {
        id: "pat-xiang-1",
        promptEs: "Construye: «Quiero beber té.»",
        targetHanzi: "我想喝茶",
        tokens: [
          { id: "t1", hanzi: "我", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "yo" },
          { id: "t2", hanzi: "想", syllables: [{ hanzi: "想", basePinyin: "xiang", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "querer" },
          { id: "t3", hanzi: "喝", syllables: [{ hanzi: "喝", basePinyin: "he", lexicalTone: 1, prosodicGroup: 1 }], glossEs: "beber" },
          { id: "t4", hanzi: "茶", syllables: [{ hanzi: "茶", basePinyin: "cha", lexicalTone: 2, prosodicGroup: 1 }], glossEs: "té" },
        ],
        noteEs: "Sandhi en la pareja inicial: wó xiǎng hē chá.",
      },
      {
        id: "pat-xiang-2",
        promptEs: "Construye: «¿Qué quieres beber?»",
        targetHanzi: "你想喝什么",
        tokens: [
          { id: "t1", hanzi: "你", syllables: [{ hanzi: "你", basePinyin: "ni", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "tú" },
          { id: "t2", hanzi: "想", syllables: [{ hanzi: "想", basePinyin: "xiang", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "querer" },
          { id: "t3", hanzi: "喝", syllables: [{ hanzi: "喝", basePinyin: "he", lexicalTone: 1, prosodicGroup: 1 }], glossEs: "beber" },
          {
            id: "t4",
            hanzi: "什么",
            syllables: [
              { hanzi: "什", basePinyin: "shen", lexicalTone: 2, prosodicGroup: 1 },
              { hanzi: "么", basePinyin: "me", lexicalTone: 0, prosodicGroup: 1 },
            ],
            glossEs: "qué",
          },
        ],
        noteEs: "什么 ocupa el mismo lugar que la respuesta («té» / «agua»); nunca lleva 吗 al final.",
      },
      {
        id: "pat-xiang-3",
        promptEs: "Construye: «También quiero agua.»",
        targetHanzi: "我也要水",
        tokens: [
          { id: "t1", hanzi: "我", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "yo" },
          { id: "t2", hanzi: "也", syllables: [{ hanzi: "也", basePinyin: "ye", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "también" },
          { id: "t3", hanzi: "要", syllables: [{ hanzi: "要", basePinyin: "yao", lexicalTone: 4, prosodicGroup: 1 }], glossEs: "querer/pedir" },
          { id: "t4", hanzi: "水", syllables: [{ hanzi: "水", basePinyin: "shui", lexicalTone: 3, prosodicGroup: 1 }], glossEs: "agua" },
        ],
        noteEs: "要 puede tomar directamente un sustantivo (要水 = pedir agua).",
      },
    ],
  },
  {
    id: "pat-yi-ge",
    formula: "一 + Clasificador (个) + Sustantivo",
    titleEs: "Cuantificación con 个 (+ sandhi de 一)",
    levelTag: "HSK 1 · Clasificador",
    explanationEs: "En chino nunca va un número directo ante un sustantivo: siempre lleva un clasificador en medio (个 es el comodín).",
    spanishTrapEs: "En español decimos «una persona»; en chino es obligatorio 一个人 (yí gè rén, con sandhi).",
    exercises: [
      {
        id: "pat-yige-1",
        promptEs: "Construye: «una persona (solo/a)»",
        targetHanzi: "一个人",
        tokens: [
          { id: "t1", hanzi: "一", syllables: [{ hanzi: "一", basePinyin: "yi", lexicalTone: 1 }], glossEs: "uno (yí)" },
          { id: "t2", hanzi: "个", syllables: [{ hanzi: "个", basePinyin: "ge", lexicalTone: 4 }], glossEs: "clasificador" },
          { id: "t3", hanzi: "人", syllables: [{ hanzi: "人", basePinyin: "ren", lexicalTone: 2 }], glossEs: "persona" },
        ],
        noteEs: "一 ante 个 (T4) sube a T2: yí gè rén.",
      },
      {
        id: "pat-yige-2",
        promptEs: "Construye: «un buen amigo»",
        targetHanzi: "一个好朋友",
        tokens: [
          {
            id: "t1",
            hanzi: "一个",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "个", basePinyin: "ge", lexicalTone: 4 },
            ],
            glossEs: "un (yí gè)",
          },
          { id: "t2", hanzi: "好", syllables: [{ hanzi: "好", basePinyin: "hao", lexicalTone: 3 }], glossEs: "buen" },
          {
            id: "t3",
            hanzi: "朋友",
            syllables: [
              { hanzi: "朋", basePinyin: "peng", lexicalTone: 2 },
              { hanzi: "友", basePinyin: "you", lexicalTone: 0 },
            ],
            glossEs: "amigo",
          },
        ],
        noteEs: "Los adjetivos cortos como 好 preceden directamente al sustantivo.",
      },
      {
        id: "pat-yige-3",
        promptEs: "Construye: «Comamos juntos hoy.»",
        targetHanzi: "我们今天一起吃",
        tokens: [
          {
            id: "t1",
            hanzi: "我们",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "们", basePinyin: "men", lexicalTone: 0 },
            ],
            glossEs: "nosotros",
          },
          {
            id: "t2",
            hanzi: "今天",
            syllables: [
              { hanzi: "今", basePinyin: "jin", lexicalTone: 1 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "hoy",
          },
          {
            id: "t3",
            hanzi: "一起",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "起", basePinyin: "qi", lexicalTone: 3 },
            ],
            glossEs: "juntos (yì qǐ)",
          },
          { id: "t4", hanzi: "吃", syllables: [{ hanzi: "吃", basePinyin: "chi", lexicalTone: 1 }], glossEs: "comer" },
        ],
        noteEs: "Ante 起 (T3), 一 baja a T4: yì qǐ.",
      },
    ],
  },
  {
    id: "pat-zai",
    formula: "S + 在 + Lugar + Verbo",
    titleEs: "Acción en un lugar con 在 (Módulo 2)",
    levelTag: "HSK 1 · Ubicación",
    explanationEs: "El lugar donde ocurre la acción se coloca SIEMPRE antes del verbo principal, nunca al final.",
    spanishTrapEs: "En español decimos «leo en casa»; en mandarín es obligatorio decir «yo + en casa + leer» (我在家看书).",
    exercises: [
      {
        id: "pat-zai-1",
        promptEs: "Construye: «Leo libros en casa.»",
        targetHanzi: "我在家看书",
        tokens: [
          { id: "t1", hanzi: "我", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }], glossEs: "yo" },
          {
            id: "t2",
            hanzi: "在家",
            syllables: [
              { hanzi: "在", basePinyin: "zai", lexicalTone: 4 },
              { hanzi: "家", basePinyin: "jia", lexicalTone: 1 },
            ],
            glossEs: "en casa",
          },
          {
            id: "t3",
            hanzi: "看书",
            syllables: [
              { hanzi: "看", basePinyin: "kan", lexicalTone: 4 },
              { hanzi: "书", basePinyin: "shu", lexicalTone: 1 },
            ],
            glossEs: "leer libros",
          },
        ],
        noteEs: "Estructura de oro: Sujeto + 在 + Lugar + Acción.",
      },
      {
        id: "pat-zai-2",
        promptEs: "Construye: «Estudio chino en casa.»",
        targetHanzi: "我在家学习中文",
        tokens: [
          { id: "t1", hanzi: "我", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }], glossEs: "yo" },
          {
            id: "t2",
            hanzi: "在家",
            syllables: [
              { hanzi: "在", basePinyin: "zai", lexicalTone: 4 },
              { hanzi: "家", basePinyin: "jia", lexicalTone: 1 },
            ],
            glossEs: "en casa",
          },
          {
            id: "t3",
            hanzi: "学习",
            syllables: [
              { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
              { hanzi: "习", basePinyin: "xi", lexicalTone: 2 },
            ],
            glossEs: "estudiar",
          },
          {
            id: "t4",
            hanzi: "中文",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "文", basePinyin: "wen", lexicalTone: 2 },
            ],
            glossEs: "chino",
          },
        ],
        noteEs: "Primero dónde (在家), luego qué haces (学习中文).",
      },
      {
        id: "pat-zai-3",
        promptEs: "Construye: «¿Estás en casa ahora?»",
        targetHanzi: "你现在在家吗",
        tokens: [
          { id: "t1", hanzi: "你", syllables: [{ hanzi: "你", basePinyin: "ni", lexicalTone: 3 }], glossEs: "tú" },
          {
            id: "t2",
            hanzi: "现在",
            syllables: [
              { hanzi: "现", basePinyin: "xian", lexicalTone: 4 },
              { hanzi: "在", basePinyin: "zai", lexicalTone: 4 },
            ],
            glossEs: "ahora",
          },
          {
            id: "t3",
            hanzi: "在家",
            syllables: [
              { hanzi: "在", basePinyin: "zai", lexicalTone: 4 },
              { hanzi: "家", basePinyin: "jia", lexicalTone: 1 },
            ],
            glossEs: "estar en casa",
          },
          { id: "t4", hanzi: "吗", syllables: [{ hanzi: "吗", basePinyin: "ma", lexicalTone: 0 }], glossEs: "¿...?" },
        ],
        noteEs: "Tiempo (现在) precede a ubicación (在家).",
      },
    ],
  },
  {
    id: "pat-de",
    formula: "Modificador + 的 + Sustantivo",
    titleEs: "Posesión y pertenencia con 的 (Módulo 2)",
    levelTag: "HSK 1 · Modificador",
    explanationEs: "的 (tono neutro) conecta al poseedor o descriptor con el sustantivo principal, que va SIEMPRE al final.",
    spanishTrapEs: "El orden se invierte respecto al español: «el teléfono de mí» → 我的电话; «té chino» → 中国茶.",
    exercises: [
      {
        id: "pat-de-1",
        promptEs: "Construye: «Este es mi teléfono.»",
        targetHanzi: "这是我的电话",
        tokens: [
          {
            id: "t1",
            hanzi: "这是",
            syllables: [
              { hanzi: "这", basePinyin: "zhe", lexicalTone: 4 },
              { hanzi: "是", basePinyin: "shi", lexicalTone: 4 },
            ],
            glossEs: "esto es",
          },
          {
            id: "t2",
            hanzi: "我的",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "的", basePinyin: "de", lexicalTone: 0 },
            ],
            glossEs: "mi",
          },
          {
            id: "t3",
            hanzi: "电话",
            syllables: [
              { hanzi: "电", basePinyin: "dian", lexicalTone: 4 },
              { hanzi: "话", basePinyin: "hua", lexicalTone: 4 },
            ],
            glossEs: "teléfono",
          },
        ],
        noteEs: "的 siempre se pronuncia suave y breve (tono neutro).",
      },
      {
        id: "pat-de-2",
        promptEs: "Construye: «Me gusta el té chino.»",
        targetHanzi: "我喜欢中国茶",
        tokens: [
          { id: "t1", hanzi: "我", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "yo" },
          {
            id: "t2",
            hanzi: "喜欢",
            syllables: [
              { hanzi: "喜", basePinyin: "xi", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "欢", basePinyin: "huan", lexicalTone: 0 },
            ],
            glossEs: "gustar",
          },
          {
            id: "t3",
            hanzi: "中国",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "国", basePinyin: "guo", lexicalTone: 2 },
            ],
            glossEs: "China / chino",
          },
          { id: "t4", hanzi: "茶", syllables: [{ hanzi: "茶", basePinyin: "cha", lexicalTone: 2 }], glossEs: "té" },
        ],
        noteEs: "El descriptor (中国) antecede directamente al sustantivo (茶).",
      },
      {
        id: "pat-de-3",
        promptEs: "Construye: «Es un libro de mi profesora.»",
        targetHanzi: "这是老师的书",
        tokens: [
          {
            id: "t1",
            hanzi: "这是",
            syllables: [
              { hanzi: "这", basePinyin: "zhe", lexicalTone: 4 },
              { hanzi: "是", basePinyin: "shi", lexicalTone: 4 },
            ],
            glossEs: "este es",
          },
          {
            id: "t2",
            hanzi: "老师的",
            syllables: [
              { hanzi: "老", basePinyin: "lao", lexicalTone: 3 },
              { hanzi: "师", basePinyin: "shi", lexicalTone: 1 },
              { hanzi: "的", basePinyin: "de", lexicalTone: 0 },
            ],
            glossEs: "de la profesora",
          },
          { id: "t3", hanzi: "书", syllables: [{ hanzi: "书", basePinyin: "shu", lexicalTone: 1 }], glossEs: "libro" },
        ],
        noteEs: "El núcleo principal (书) cierra siempre la frase nominal.",
      },
    ],
  },
];

export interface QuickReadingChunk {
  text: string;
  lexemeId?: string;
  syllables: readonly SyllableInput[];
  glossEs: string;
  extractable: boolean;
}

export interface QuickReadingSentence {
  id: string;
  translationEs: string;
  chunks: readonly QuickReadingChunk[];
}

export interface QuickReadingPassage {
  id: string;
  titleEs: string;
  topicEs: string;
  estimatedMinutes: string;
  voiceId: string;
  sentences: readonly QuickReadingSentence[];
}

/**
 * 4 calibrated 1–2 min micro-stories (Lemma Quick Practice style) composed from
 * Module 1 vocabulary so real FSRS-6 familiarity computes live i+1 comprehensibility.
 */
export const QUICK_READINGS: readonly QuickReadingPassage[] = [
  {
    id: "qr-morning-tea",
    titleEs: "Mañana tranquila con té",
    topicEs: "Vida diaria · Nivel 0",
    estimatedMinutes: "~1 min",
    voiceId: "zf_xiaobei",
    sentences: [
      {
        id: "qr1-s1",
        translationEs: "Hoy es un muy buen día.",
        chunks: [
          {
            text: "今天",
            syllables: [
              { hanzi: "今", basePinyin: "jin", lexicalTone: 1 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "hoy",
            extractable: true,
          },
          { text: "是", lexemeId: "lex-shi", syllables: [{ hanzi: "是", basePinyin: "shi", lexicalTone: 4 }], glossEs: "ser", extractable: true },
          {
            text: "很好",
            lexemeId: "lex-hen",
            syllables: [
              { hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 1 },
            ],
            glossEs: "muy bueno (hén hǎo)",
            extractable: true,
          },
          { text: "的", syllables: [{ hanzi: "的", basePinyin: "de", lexicalTone: 0 }], glossEs: "partícula posesiva/descriptiva", extractable: false },
          {
            text: "一天",
            lexemeId: "lex-yitian",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "un día (yì tiān)",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr1-s2",
        translationEs: "Mamá bebe té y yo también quiero beber agua.",
        chunks: [
          {
            text: "妈妈",
            lexemeId: "lex-mama",
            syllables: [
              { hanzi: "妈", basePinyin: "ma", lexicalTone: 1 },
              { hanzi: "妈", basePinyin: "ma", lexicalTone: 0 },
            ],
            glossEs: "mamá",
            extractable: true,
          },
          { text: "喝", lexemeId: "lex-he", syllables: [{ hanzi: "喝", basePinyin: "he", lexicalTone: 1 }], glossEs: "beber", extractable: true },
          { text: "茶", lexemeId: "lex-cha", syllables: [{ hanzi: "茶", basePinyin: "cha", lexicalTone: 2 }], glossEs: "té", extractable: true },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          { text: "我", lexemeId: "lex-wo", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "yo", extractable: true },
          { text: "也", lexemeId: "lex-ye", syllables: [{ hanzi: "也", basePinyin: "ye", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "también", extractable: true },
          { text: "要", lexemeId: "lex-yao", syllables: [{ hanzi: "要", basePinyin: "yao", lexicalTone: 4, prosodicGroup: 1 }], glossEs: "querer", extractable: true },
          { text: "水", lexemeId: "lex-shui", syllables: [{ hanzi: "水", basePinyin: "shui", lexicalTone: 3, prosodicGroup: 1 }], glossEs: "agua", extractable: true },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr1-s3",
        translationEs: "No tomo café; me apetece estudiar chino.",
        chunks: [
          { text: "我", lexemeId: "lex-wo", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }], glossEs: "yo", extractable: false },
          { text: "不", lexemeId: "lex-bu", syllables: [{ hanzi: "不", basePinyin: "bu", lexicalTone: 4 }], glossEs: "no", extractable: true },
          { text: "喝", lexemeId: "lex-he", syllables: [{ hanzi: "喝", basePinyin: "he", lexicalTone: 1 }], glossEs: "beber", extractable: false },
          {
            text: "咖啡",
            syllables: [
              { hanzi: "咖", basePinyin: "ka", lexicalTone: 1 },
              { hanzi: "啡", basePinyin: "fei", lexicalTone: 1 },
            ],
            glossEs: "café",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          { text: "想", lexemeId: "lex-xiang", syllables: [{ hanzi: "想", basePinyin: "xiang", lexicalTone: 3 }], glossEs: "querer / apetecer", extractable: true },
          {
            text: "学习",
            lexemeId: "lex-xuexi",
            syllables: [
              { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
              { hanzi: "习", basePinyin: "xi", lexicalTone: 2 },
            ],
            glossEs: "estudiar",
            extractable: true,
          },
          {
            text: "中文",
            lexemeId: "lex-zhongwen",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "文", basePinyin: "wen", lexicalTone: 2 },
            ],
            glossEs: "idioma chino",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
  {
    id: "qr-new-friend",
    titleEs: "Un nuevo amigo en la escuela",
    topicEs: "Personas · Nivel 0–1",
    estimatedMinutes: "~1 min",
    voiceId: "zm_yunxi",
    sentences: [
      {
        id: "qr2-s1",
        translationEs: "Tengo un buen amigo que se llama Lin Ming.",
        chunks: [
          { text: "我", lexemeId: "lex-wo", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "yo", extractable: false },
          { text: "有", lexemeId: "lex-you", syllables: [{ hanzi: "有", basePinyin: "you", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "tener", extractable: true },
          {
            text: "一个",
            lexemeId: "lex-yige",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "个", basePinyin: "ge", lexicalTone: 4 },
            ],
            glossEs: "un (yí gè)",
            extractable: true,
          },
          { text: "好", lexemeId: "lex-hao", syllables: [{ hanzi: "好", basePinyin: "hao", lexicalTone: 3 }], glossEs: "buen", extractable: true },
          {
            text: "朋友",
            lexemeId: "lex-pengyou",
            syllables: [
              { hanzi: "朋", basePinyin: "peng", lexicalTone: 2 },
              { hanzi: "友", basePinyin: "you", lexicalTone: 0 },
            ],
            glossEs: "amigo",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          { text: "他", lexemeId: "lex-ta-m", syllables: [{ hanzi: "他", basePinyin: "ta", lexicalTone: 1 }], glossEs: "él", extractable: true },
          { text: "叫", lexemeId: "lex-jiao", syllables: [{ hanzi: "叫", basePinyin: "jiao", lexicalTone: 4 }], glossEs: "llamarse", extractable: true },
          {
            text: "林明",
            syllables: [
              { hanzi: "林", basePinyin: "lin", lexicalTone: 2 },
              { hanzi: "明", basePinyin: "ming", lexicalTone: 2 },
            ],
            glossEs: "Lin Ming",
            extractable: false,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr2-s2",
        translationEs: "Él no es profesor; también estudia chino.",
        chunks: [
          { text: "他", lexemeId: "lex-ta-m", syllables: [{ hanzi: "他", basePinyin: "ta", lexicalTone: 1 }], glossEs: "él", extractable: false },
          {
            text: "不是",
            lexemeId: "lex-bushi",
            syllables: [
              { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
              { hanzi: "是", basePinyin: "shi", lexicalTone: 4 },
            ],
            glossEs: "no ser (bú shì)",
            extractable: true,
          },
          {
            text: "老师",
            lexemeId: "lex-laoshi",
            syllables: [
              { hanzi: "老", basePinyin: "lao", lexicalTone: 3 },
              { hanzi: "师", basePinyin: "shi", lexicalTone: 1 },
            ],
            glossEs: "profesor",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          { text: "也", lexemeId: "lex-ye", syllables: [{ hanzi: "也", basePinyin: "ye", lexicalTone: 3 }], glossEs: "también", extractable: true },
          {
            text: "学习",
            lexemeId: "lex-xuexi",
            syllables: [
              { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
              { hanzi: "习", basePinyin: "xi", lexicalTone: 2 },
            ],
            glossEs: "estudiar",
            extractable: true,
          },
          {
            text: "中文",
            lexemeId: "lex-zhongwen",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "文", basePinyin: "wen", lexicalTone: 2 },
            ],
            glossEs: "chino",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr2-s3",
        translationEs: "Mañana vamos juntos a la escuela y comemos arroz.",
        chunks: [
          {
            text: "我们",
            lexemeId: "lex-women",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "们", basePinyin: "men", lexicalTone: 0 },
            ],
            glossEs: "nosotros",
            extractable: true,
          },
          {
            text: "明天",
            lexemeId: "lex-mingtian",
            syllables: [
              { hanzi: "明", basePinyin: "ming", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "mañana",
            extractable: true,
          },
          {
            text: "一起",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "起", basePinyin: "qi", lexicalTone: 3 },
            ],
            glossEs: "juntos (yì qǐ)",
            extractable: true,
          },
          { text: "去", lexemeId: "lex-qu", syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }], glossEs: "ir", extractable: true },
          {
            text: "学校",
            syllables: [
              { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
              { hanzi: "校", basePinyin: "xiao", lexicalTone: 4 },
            ],
            glossEs: "escuela",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          { text: "吃", lexemeId: "lex-chi", syllables: [{ hanzi: "吃", basePinyin: "chi", lexicalTone: 1 }], glossEs: "comer", extractable: true },
          {
            text: "米饭",
            lexemeId: "lex-mifan",
            syllables: [
              { hanzi: "米", basePinyin: "mi", lexicalTone: 3 },
              { hanzi: "饭", basePinyin: "fan", lexicalTone: 4 },
            ],
            glossEs: "arroz cocido",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
  {
    id: "qr-listening-class",
    titleEs: "Pedir ayuda en clase sin miedo",
    topicEs: "Comunicación · Nivel 1",
    estimatedMinutes: "~1.5 min",
    voiceId: "zf_xiaoxiao",
    sentences: [
      {
        id: "qr3-s1",
        translationEs: "La profesora habla chino y nosotros escuchamos con atención.",
        chunks: [
          {
            text: "老师",
            lexemeId: "lex-laoshi",
            syllables: [
              { hanzi: "老", basePinyin: "lao", lexicalTone: 3 },
              { hanzi: "师", basePinyin: "shi", lexicalTone: 1 },
            ],
            glossEs: "profesora",
            extractable: true,
          },
          { text: "说", lexemeId: "lex-shuo", syllables: [{ hanzi: "说", basePinyin: "shuo", lexicalTone: 1 }], glossEs: "hablar", extractable: true },
          {
            text: "中文",
            lexemeId: "lex-zhongwen",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "文", basePinyin: "wen", lexicalTone: 2 },
            ],
            glossEs: "chino",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我们",
            lexemeId: "lex-women",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "们", basePinyin: "men", lexicalTone: 0 },
            ],
            glossEs: "nosotros",
            extractable: true,
          },
          { text: "听", lexemeId: "lex-ting", syllables: [{ hanzi: "听", basePinyin: "ting", lexicalTone: 1 }], glossEs: "escuchar", extractable: true },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr3-s2",
        translationEs: "Si no entiendo al escuchar, digo: «Disculpe, por favor repítalo una vez».",
        chunks: [
          {
            text: "我听不懂",
            lexemeId: "lex-ting",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "听", basePinyin: "ting", lexicalTone: 1 },
              { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
              { hanzi: "懂", basePinyin: "dong", lexicalTone: 3 },
            ],
            glossEs: "no entiendo al oír",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "请问",
            lexemeId: "lex-qingwen",
            syllables: [
              { hanzi: "请", basePinyin: "qing", lexicalTone: 3 },
              { hanzi: "问", basePinyin: "wen", lexicalTone: 4 },
            ],
            glossEs: "disculpe",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "请再说一次",
            lexemeId: "lex-shuo",
            syllables: [
              { hanzi: "请", basePinyin: "qing", lexicalTone: 3 },
              { hanzi: "再", basePinyin: "zai", lexicalTone: 4 },
              { hanzi: "说", basePinyin: "shuo", lexicalTone: 1 },
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "次", basePinyin: "ci", lexicalTone: 4 },
            ],
            glossEs: "por favor repítelo una vez (yí cì)",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr3-s3",
        translationEs: "¡Gracias, profesora! De nada. ¡Hasta luego!",
        chunks: [
          {
            text: "谢谢",
            lexemeId: "lex-xiexie",
            syllables: [
              { hanzi: "谢", basePinyin: "xie", lexicalTone: 4 },
              { hanzi: "谢", basePinyin: "xie", lexicalTone: 0 },
            ],
            glossEs: "gracias",
            extractable: true,
          },
          {
            text: "老师",
            lexemeId: "lex-laoshi",
            syllables: [
              { hanzi: "老", basePinyin: "lao", lexicalTone: 3 },
              { hanzi: "师", basePinyin: "shi", lexicalTone: 1 },
            ],
            glossEs: "profesora",
            extractable: false,
          },
          { text: "！", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "不客气",
            lexemeId: "lex-bukeqi",
            syllables: [
              { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
              { hanzi: "客", basePinyin: "ke", lexicalTone: 4 },
              { hanzi: "气", basePinyin: "qi", lexicalTone: 0 },
            ],
            glossEs: "de nada (bú kèqi)",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "再见",
            lexemeId: "lex-zaijian",
            syllables: [
              { hanzi: "再", basePinyin: "zai", lexicalTone: 4 },
              { hanzi: "见", basePinyin: "jian", lexicalTone: 4 },
            ],
            glossEs: "hasta luego",
            extractable: true,
          },
          { text: "！", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
  {
    id: "qr-weekend-home",
    titleEs: "Una mañana tranquila en casa",
    topicEs: "Módulo 2 · Vida diaria",
    estimatedMinutes: "~1.5 min",
    voiceId: "zm_yunjian",
    sentences: [
      {
        id: "qr4-s1",
        translationEs: "Hoy por la mañana compro tres manzanas y regreso a casa.",
        chunks: [
          {
            text: "今天",
            lexemeId: "lex-jintian",
            syllables: [
              { hanzi: "今", basePinyin: "jin", lexicalTone: 1 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "hoy",
            extractable: true,
          },
          {
            text: "早上",
            lexemeId: "lex-zaoshang",
            syllables: [
              { hanzi: "早", basePinyin: "zao", lexicalTone: 3 },
              { hanzi: "上", basePinyin: "shang", lexicalTone: 0 },
            ],
            glossEs: "por la mañana",
            extractable: true,
          },
          { text: "我", lexemeId: "lex-wo", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "yo", extractable: false },
          { text: "买", lexemeId: "lex-mai", syllables: [{ hanzi: "买", basePinyin: "mai", lexicalTone: 3, prosodicGroup: 0 }], glossEs: "comprar", extractable: true },
          {
            text: "三个",
            lexemeId: "lex-san",
            syllables: [
              { hanzi: "三", basePinyin: "san", lexicalTone: 1 },
              { hanzi: "个", basePinyin: "ge", lexicalTone: 4 },
            ],
            glossEs: "tres (unidades)",
            extractable: true,
          },
          {
            text: "苹果",
            lexemeId: "lex-pingguo",
            syllables: [
              { hanzi: "苹", basePinyin: "ping", lexicalTone: 2 },
              { hanzi: "果", basePinyin: "guo", lexicalTone: 3 },
            ],
            glossEs: "manzanas",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr4-s2",
        translationEs: "Ahora estoy en casa leyendo libros y bebiendo té chino.",
        chunks: [
          {
            text: "现在",
            lexemeId: "lex-xianzai",
            syllables: [
              { hanzi: "现", basePinyin: "xian", lexicalTone: 4 },
              { hanzi: "在", basePinyin: "zai", lexicalTone: 4 },
            ],
            glossEs: "ahora",
            extractable: true,
          },
          { text: "我", lexemeId: "lex-wo", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }], glossEs: "yo", extractable: false },
          {
            text: "在家",
            lexemeId: "lex-zai",
            syllables: [
              { hanzi: "在", basePinyin: "zai", lexicalTone: 4 },
              { hanzi: "家", basePinyin: "jia", lexicalTone: 1 },
            ],
            glossEs: "en casa",
            extractable: true,
          },
          {
            text: "看书",
            lexemeId: "lex-shu",
            syllables: [
              { hanzi: "看", basePinyin: "kan", lexicalTone: 4 },
              { hanzi: "书", basePinyin: "shu", lexicalTone: 1 },
            ],
            glossEs: "leer libros",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "喜欢",
            lexemeId: "lex-xihuan",
            syllables: [
              { hanzi: "喜", basePinyin: "xi", lexicalTone: 3 },
              { hanzi: "欢", basePinyin: "huan", lexicalTone: 0 },
            ],
            glossEs: "gustar",
            extractable: true,
          },
          {
            text: "喝",
            lexemeId: "lex-he",
            syllables: [{ hanzi: "喝", basePinyin: "he", lexicalTone: 1 }],
            glossEs: "beber",
            extractable: false,
          },
          {
            text: "中国",
            lexemeId: "lex-zhongguo",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "国", basePinyin: "guo", lexicalTone: 2 },
            ],
            glossEs: "China / chino",
            extractable: true,
          },
          { text: "茶", lexemeId: "lex-cha", syllables: [{ hanzi: "茶", basePinyin: "cha", lexicalTone: 2 }], glossEs: "té", extractable: false },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr4-s3",
        translationEs: "Mi buen amigo viene a mi casa; estudiamos escribir caracteres juntos.",
        chunks: [
          {
            text: "朋友",
            lexemeId: "lex-pengyou",
            syllables: [
              { hanzi: "朋", basePinyin: "peng", lexicalTone: 2 },
              { hanzi: "友", basePinyin: "you", lexicalTone: 0 },
            ],
            glossEs: "amigo",
            extractable: false,
          },
          { text: "来", lexemeId: "lex-lai", syllables: [{ hanzi: "来", basePinyin: "lai", lexicalTone: 2 }], glossEs: "venir", extractable: true },
          { text: "我", lexemeId: "lex-wo", syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }], glossEs: "mi", extractable: false },
          { text: "家", lexemeId: "lex-jia", syllables: [{ hanzi: "家", basePinyin: "jia", lexicalTone: 1 }], glossEs: "casa", extractable: true },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我们",
            lexemeId: "lex-women",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "们", basePinyin: "men", lexicalTone: 0 },
            ],
            glossEs: "nosotros",
            extractable: false,
          },
          {
            text: "一起",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "起", basePinyin: "qi", lexicalTone: 3 },
            ],
            glossEs: "juntos (yì qǐ)",
            extractable: true,
          },
          { text: "写", lexemeId: "lex-xie", syllables: [{ hanzi: "写", basePinyin: "xie", lexicalTone: 3 }], glossEs: "escribir", extractable: true },
          {
            text: "中文",
            lexemeId: "lex-zhongwen",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "文", basePinyin: "wen", lexicalTone: 2 },
            ],
            glossEs: "chino",
            extractable: false,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
];

export interface RankedQuickReading {
  passage: QuickReadingPassage;
  totalTrackedTokens: number;
  familiarTokens: number;
  coveragePercent: number;
  unseenCount: number;
  isOptimalIPlusOne: boolean;
}

/**
 * Calibrates each Quick Reading passage against the learner's real FSRS-6 memory traces,
 * surfacing the passage closest to the Krashen i+1 zone (70–95% familiar tokens).
 */
export function rankQuickReadingsForLearner(
  passages: readonly QuickReadingPassage[],
  cards: readonly SrsCardRecord[],
): RankedQuickReading[] {
  const scored = passages.map((passage) => {
    const trackedChunks = passage.sentences
      .flatMap((s) => s.chunks)
      .filter((c) => c.syllables.length > 0);
    let familiarTokens = 0;
    let unseenCount = 0;

    for (const chunk of trackedChunks) {
      const tier = getItemFamiliarity(chunk.lexemeId, cards);
      if (tier === "solid" || tier === "learning") {
        familiarTokens += 1;
      } else {
        unseenCount += 1;
      }
    }

    const totalTrackedTokens = trackedChunks.length;
    const coveragePercent =
      totalTrackedTokens > 0
        ? Math.round((familiarTokens / totalTrackedTokens) * 100)
        : 0;
    const isOptimalIPlusOne = coveragePercent >= 65 && coveragePercent <= 95;

    return {
      passage,
      totalTrackedTokens,
      familiarTokens,
      coveragePercent,
      unseenCount,
      isOptimalIPlusOne,
    };
  });

  // Sort closest to 82% ideal comprehensibility target first (or easiest first for Day 0 learners)
  const hasAnyProgress = scored.some((s) => s.familiarTokens > 0);
  if (!hasAnyProgress) return scored;

  return [...scored].sort((a, b) => {
    const distA = Math.abs(a.coveragePercent - 82);
    const distB = Math.abs(b.coveragePercent - 82);
    return distA - distB;
  });
}

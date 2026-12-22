import type { GrammarPattern, QuickReadingPassage } from "./module1-patterns";

/**
 * 8 core Basic Mandarin structural patterns covering Modules 3–5 (A1+ to complete A2),
 * each trained via 3 active chunk-assembly exercises (24 total).
 */
export const MODULES345_GRAMMAR_PATTERNS: readonly (GrammarPattern & {
  moduleNumber: 3 | 4 | 5;
})[] = [
  // =========================================================================
  // MÓDULO 3 · Negación con 没有 y Horarios antes del verbo
  // =========================================================================
  {
    id: "pat-meiyou",
    moduleNumber: 3,
    formula: "S + 没有 + Sustantivo / Verbo",
    titleEs: "Negación con 没有 (tener y pasado)",
    levelTag: "Módulo 3 · Negación",
    explanationEs:
      "没有 (méiyǒu) niega siempre el verbo 有 («no tener / no haber») y también niega acciones pasadas («ayer no hice X»).",
    spanishTrapEs:
      "Nunca digas *不有 para «no tengo», ni uses 不 para una acción puntual de ayer (*昨天我不去); usa 没有.",
    exercises: [
      {
        id: "pat-meiyou-1",
        promptEs: "Construye: «No tengo hermano mayor.»",
        targetHanzi: "我没有哥哥",
        tokens: [
          {
            id: "t1",
            hanzi: "我",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
          },
          {
            id: "t2",
            hanzi: "没有",
            syllables: [
              { hanzi: "没", basePinyin: "mei", lexicalTone: 2 },
              { hanzi: "有", basePinyin: "you", lexicalTone: 3 },
            ],
            glossEs: "no tener",
          },
          {
            id: "t3",
            hanzi: "哥哥",
            syllables: [
              { hanzi: "哥", basePinyin: "ge", lexicalTone: 1 },
              { hanzi: "哥", basePinyin: "ge", lexicalTone: 0 },
            ],
            glossEs: "hermano mayor",
          },
        ],
        noteEs: "Para negar posesión siempre se emplea 没有, nunca 不有.",
      },
      {
        id: "pat-meiyou-2",
        promptEs: "Construye: «Ayer no fui a trabajar.»",
        targetHanzi: "我昨天没有去工作",
        tokens: [
          {
            id: "t1",
            hanzi: "我昨天",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "昨", basePinyin: "zuo", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "yo ayer",
          },
          {
            id: "t2",
            hanzi: "没有",
            syllables: [
              { hanzi: "没", basePinyin: "mei", lexicalTone: 2 },
              { hanzi: "有", basePinyin: "you", lexicalTone: 3 },
            ],
            glossEs: "no (pasado)",
          },
          {
            id: "t3",
            hanzi: "去",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "ir",
          },
          {
            id: "t4",
            hanzi: "工作",
            syllables: [
              { hanzi: "工", basePinyin: "gong", lexicalTone: 1 },
              { hanzi: "作", basePinyin: "zuo", lexicalTone: 4 },
            ],
            glossEs: "trabajar",
          },
        ],
        noteEs: "Al negar una acción del pasado (昨天), 没有 va antes del verbo y no se añade 了.",
      },
      {
        id: "pat-meiyou-3",
        promptEs: "Construye: «Ella no tiene hermana menor.»",
        targetHanzi: "她没有妹妹",
        tokens: [
          {
            id: "t1",
            hanzi: "她",
            syllables: [{ hanzi: "她", basePinyin: "ta", lexicalTone: 1 }],
            glossEs: "ella",
          },
          {
            id: "t2",
            hanzi: "没有",
            syllables: [
              { hanzi: "没", basePinyin: "mei", lexicalTone: 2 },
              { hanzi: "有", basePinyin: "you", lexicalTone: 3 },
            ],
            glossEs: "no tener",
          },
          {
            id: "t3",
            hanzi: "妹妹",
            syllables: [
              { hanzi: "妹", basePinyin: "mei", lexicalTone: 4 },
              { hanzi: "妹", basePinyin: "mei", lexicalTone: 0 },
            ],
            glossEs: "hermana menor",
          },
        ],
        noteEs: "El verbo 没有 jamás cambia de forma según la persona (我/她/他们).",
      },
    ],
  },
  {
    id: "pat-time-hour",
    moduleNumber: 3,
    formula: "S + Hora (X点) + Verbo",
    titleEs: "Horarios siempre antes del verbo",
    levelTag: "Módulo 3 · Tiempo",
    explanationEs:
      "En mandarín el bloque temporal (de mayor a menor: 晚上 → 十点) va siempre ANTES del verbo principal.",
    spanishTrapEs:
      "En español decimos «me levanto a las siete»; en mandarín jamás pongas la hora al final (*我起床七点).",
    exercises: [
      {
        id: "pat-time-hour-1",
        promptEs: "Construye: «Me levanto a las siete.»",
        targetHanzi: "我七点起床",
        tokens: [
          {
            id: "t1",
            hanzi: "我",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }],
            glossEs: "yo",
          },
          {
            id: "t2",
            hanzi: "七点",
            syllables: [
              { hanzi: "七", basePinyin: "qi", lexicalTone: 1, prosodicGroup: 1 },
              { hanzi: "点", basePinyin: "dian", lexicalTone: 3, prosodicGroup: 1 },
            ],
            glossEs: "a las siete",
          },
          {
            id: "t3",
            hanzi: "起床",
            syllables: [
              { hanzi: "起", basePinyin: "qi", lexicalTone: 3, prosodicGroup: 2 },
              { hanzi: "床", basePinyin: "chuang", lexicalTone: 2, prosodicGroup: 2 },
            ],
            glossEs: "levantarse",
          },
        ],
        noteEs: "Orden de oro: Sujeto (我) + Hora (七点) + Acción (起床), sin preposición «a».",
      },
      {
        id: "pat-time-hour-2",
        promptEs: "Construye: «Me acuesto a las diez de la noche.»",
        targetHanzi: "我晚上十点睡觉",
        tokens: [
          {
            id: "t1",
            hanzi: "我",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }],
            glossEs: "yo",
          },
          {
            id: "t2",
            hanzi: "晚上",
            syllables: [
              { hanzi: "晚", basePinyin: "wan", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "上", basePinyin: "shang", lexicalTone: 0, prosodicGroup: 1 },
            ],
            glossEs: "por la noche",
          },
          {
            id: "t3",
            hanzi: "十点",
            syllables: [
              { hanzi: "十", basePinyin: "shi", lexicalTone: 2, prosodicGroup: 2 },
              { hanzi: "点", basePinyin: "dian", lexicalTone: 3, prosodicGroup: 2 },
            ],
            glossEs: "a las diez",
          },
          {
            id: "t4",
            hanzi: "睡觉",
            syllables: [
              { hanzi: "睡", basePinyin: "shui", lexicalTone: 4, prosodicGroup: 3 },
              { hanzi: "觉", basePinyin: "jiao", lexicalTone: 4, prosodicGroup: 3 },
            ],
            glossEs: "acostarse / dormir",
          },
        ],
        noteEs: "Siempre de unidad grande a pequeña: 晚上 (noche) precede a 十点 (diez en punto).",
      },
      {
        id: "pat-time-hour-3",
        promptEs: "Construye: «¿A qué hora vas a trabajar?»",
        targetHanzi: "你几点去工作",
        tokens: [
          {
            id: "t1",
            hanzi: "你",
            syllables: [{ hanzi: "你", basePinyin: "ni", lexicalTone: 3, prosodicGroup: 0 }],
            glossEs: "tú",
          },
          {
            id: "t2",
            hanzi: "几点",
            syllables: [
              { hanzi: "几", basePinyin: "ji", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "点", basePinyin: "dian", lexicalTone: 3, prosodicGroup: 1 },
            ],
            glossEs: "¿a qué hora? (jí diǎn)",
          },
          {
            id: "t3",
            hanzi: "去",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4, prosodicGroup: 2 }],
            glossEs: "ir",
          },
          {
            id: "t4",
            hanzi: "工作",
            syllables: [
              { hanzi: "工", basePinyin: "gong", lexicalTone: 1, prosodicGroup: 2 },
              { hanzi: "作", basePinyin: "zuo", lexicalTone: 4, prosodicGroup: 2 },
            ],
            glossEs: "trabajar",
          },
        ],
        noteEs: "几点 ocupa exactamente el mismo sitio que la respuesta (七点/八点) y nunca lleva 吗.",
      },
    ],
  },

  // =========================================================================
  // MÓDULO 4 · Transporte (怎么 / 坐…去) y Exclamaciones (太…了)
  // =========================================================================
  {
    id: "pat-zenme",
    moduleNumber: 4,
    formula: "S + 怎么 + Verbo / 坐 + Transporte + 去",
    titleEs: "Preguntar cómo (怎么) y medios de transporte (坐)",
    levelTag: "Módulo 4 · Transporte",
    explanationEs:
      "怎么 (zěnme) pregunta «cómo» justo antes del verbo. Para el transporte, coloca 坐 + vehículo ANTES de 去 + destino.",
    spanishTrapEs:
      "No calques el orden español (*我去医院坐地铁); primero va el medio (坐地铁) y después el destino (去医院).",
    exercises: [
      {
        id: "pat-zenme-1",
        promptEs: "Construye: «¿Cómo se llega al hospital?»",
        targetHanzi: "去医院怎么走",
        tokens: [
          {
            id: "t1",
            hanzi: "去医院",
            syllables: [
              { hanzi: "去", basePinyin: "qu", lexicalTone: 4 },
              { hanzi: "医", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "院", basePinyin: "yuan", lexicalTone: 4 },
            ],
            glossEs: "ir al hospital",
          },
          {
            id: "t2",
            hanzi: "怎么",
            syllables: [
              { hanzi: "怎", basePinyin: "zen", lexicalTone: 3 },
              { hanzi: "么", basePinyin: "me", lexicalTone: 0 },
            ],
            glossEs: "cómo",
          },
          {
            id: "t3",
            hanzi: "走",
            syllables: [{ hanzi: "走", basePinyin: "zou", lexicalTone: 3 }],
            glossEs: "ir / caminar",
          },
        ],
        noteEs: "Fórmula de supervivencia urbana: [Destino] + 怎么走？ («¿cómo llego a...?»).",
      },
      {
        id: "pat-zenme-2",
        promptEs: "Construye: «Voy al hospital en metro.»",
        targetHanzi: "我坐地铁去医院",
        tokens: [
          {
            id: "t1",
            hanzi: "我",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
          },
          {
            id: "t2",
            hanzi: "坐地铁",
            syllables: [
              { hanzi: "坐", basePinyin: "zuo", lexicalTone: 4 },
              { hanzi: "地", basePinyin: "di", lexicalTone: 4 },
              { hanzi: "铁", basePinyin: "tie", lexicalTone: 3 },
            ],
            glossEs: "en metro",
          },
          {
            id: "t3",
            hanzi: "去",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "ir",
          },
          {
            id: "t4",
            hanzi: "医院",
            syllables: [
              { hanzi: "医", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "院", basePinyin: "yuan", lexicalTone: 4 },
            ],
            glossEs: "hospital",
          },
        ],
        noteEs: "Orden cronológico real: primero subes al metro (坐地铁), luego vas al hospital (去医院).",
      },
      {
        id: "pat-zenme-3",
        promptEs: "Construye: «Él va a China en avión.»",
        targetHanzi: "他坐飞机去中国",
        tokens: [
          {
            id: "t1",
            hanzi: "他",
            syllables: [{ hanzi: "他", basePinyin: "ta", lexicalTone: 1 }],
            glossEs: "él",
          },
          {
            id: "t2",
            hanzi: "坐飞机",
            syllables: [
              { hanzi: "坐", basePinyin: "zuo", lexicalTone: 4 },
              { hanzi: "飞", basePinyin: "fei", lexicalTone: 1 },
              { hanzi: "机", basePinyin: "ji", lexicalTone: 1 },
            ],
            glossEs: "en avión",
          },
          {
            id: "t3",
            hanzi: "去",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "ir",
          },
          {
            id: "t4",
            hanzi: "中国",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "国", basePinyin: "guo", lexicalTone: 2 },
            ],
            glossEs: "China",
          },
        ],
        noteEs: "坐 se usa para cualquier vehículo en el que vas sentado: 地铁, 汽车, 火车, 飞机.",
      },
    ],
  },
  {
    id: "pat-tai-le",
    moduleNumber: 4,
    formula: "太 + Adjetivo + 了",
    titleEs: "Exclamación natural con 太…了",
    levelTag: "Módulo 4 · Exclamación",
    explanationEs:
      "太 (tài) + Adjetivo + 了 (le) expresa grado excesivo o entusiasmo («¡demasiado caro! / ¡qué frío! / ¡qué bien!»).",
    spanishTrapEs:
      "En afirmativo casi siempre se cierra con 了 (太冷了); en negativo (不太热) se omite 了 y 不 sube a bú.",
    exercises: [
      {
        id: "pat-tai-le-1",
        promptEs: "Construye: «¡Hoy hace demasiado frío!»",
        targetHanzi: "今天太冷了",
        tokens: [
          {
            id: "t1",
            hanzi: "今天",
            syllables: [
              { hanzi: "今", basePinyin: "jin", lexicalTone: 1 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "hoy",
          },
          {
            id: "t2",
            hanzi: "太",
            syllables: [{ hanzi: "太", basePinyin: "tai", lexicalTone: 4 }],
            glossEs: "demasiado",
          },
          {
            id: "t3",
            hanzi: "冷",
            syllables: [{ hanzi: "冷", basePinyin: "leng", lexicalTone: 3 }],
            glossEs: "frío",
          },
          {
            id: "t4",
            hanzi: "了",
            syllables: [{ hanzi: "了", basePinyin: "le", lexicalTone: 0 }],
            glossEs: "cierre exclamativo",
          },
        ],
        noteEs: "En chino el clima no usa «hacer»; el adjetivo 冷 actúa directamente como predicado.",
      },
      {
        id: "pat-tai-le-2",
        promptEs: "Construye: «¡Esta prenda de ropa es demasiado cara!»",
        targetHanzi: "这件衣服太贵了",
        tokens: [
          {
            id: "t1",
            hanzi: "这件衣服",
            syllables: [
              { hanzi: "这", basePinyin: "zhe", lexicalTone: 4 },
              { hanzi: "件", basePinyin: "jian", lexicalTone: 4 },
              { hanzi: "衣", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "服", basePinyin: "fu", lexicalTone: 0 },
            ],
            glossEs: "esta prenda de ropa",
          },
          {
            id: "t2",
            hanzi: "太",
            syllables: [{ hanzi: "太", basePinyin: "tai", lexicalTone: 4 }],
            glossEs: "demasiado",
          },
          {
            id: "t3",
            hanzi: "贵",
            syllables: [{ hanzi: "贵", basePinyin: "gui", lexicalTone: 4 }],
            glossEs: "caro",
          },
          {
            id: "t4",
            hanzi: "了",
            syllables: [{ hanzi: "了", basePinyin: "le", lexicalTone: 0 }],
            glossEs: "exclamación",
          },
        ],
        noteEs: "太贵了 (tài guì le) es la frase estrella en mercados y tiendas.",
      },
      {
        id: "pat-tai-le-3",
        promptEs: "Construye: «El clima de hoy no es demasiado caluroso.» (sandhi bú tài)",
        targetHanzi: "今天天气不太热",
        tokens: [
          {
            id: "t1",
            hanzi: "今天",
            syllables: [
              { hanzi: "今", basePinyin: "jin", lexicalTone: 1 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "hoy",
          },
          {
            id: "t2",
            hanzi: "天气",
            syllables: [
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
              { hanzi: "气", basePinyin: "qi", lexicalTone: 4 },
            ],
            glossEs: "clima",
          },
          {
            id: "t3",
            hanzi: "不太",
            syllables: [
              { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
              { hanzi: "太", basePinyin: "tai", lexicalTone: 4 },
            ],
            glossEs: "no demasiado (bú tài)",
          },
          {
            id: "t4",
            hanzi: "热",
            syllables: [{ hanzi: "热", basePinyin: "re", lexicalTone: 4 }],
            glossEs: "caluroso",
          },
        ],
        noteEs: "Con 不太 no se pone 了 al final, y 不 ante 太 (T4) sube a T2: bú tài rè.",
      },
    ],
  },

  // =========================================================================
  // MÓDULO 5 · Modales, Aspecto 了/过, Conectores 因为…所以… y Comparación 比
  // =========================================================================
  {
    id: "pat-hui-keyi",
    moduleNumber: 5,
    formula: "S + 会 / 可以 + Verbo",
    titleEs: "Habilidad aprendida (会) vs. permiso (可以)",
    levelTag: "Módulo 5 · Modales",
    explanationEs:
      "会 (huì) expresa una destreza adquirida («saber hacer algo»); 可以 (kěyǐ → kéyǐ) pide o concede permiso («¿se puede?»).",
    spanishTrapEs:
      "No traduzcas «sé hablar chino» con 知道 (*我知道说中文); para habilidades aprendidas usa siempre 会.",
    exercises: [
      {
        id: "pat-hui-keyi-1",
        promptEs: "Construye: «Sé hablar chino.»",
        targetHanzi: "我会说中文",
        tokens: [
          {
            id: "t1",
            hanzi: "我",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
          },
          {
            id: "t2",
            hanzi: "会",
            syllables: [{ hanzi: "会", basePinyin: "hui", lexicalTone: 4 }],
            glossEs: "saber (destreza)",
          },
          {
            id: "t3",
            hanzi: "说",
            syllables: [{ hanzi: "说", basePinyin: "shuo", lexicalTone: 1 }],
            glossEs: "hablar",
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
        noteEs: "会 precede directamente al verbo principal sin ninguna preposición.",
      },
      {
        id: "pat-hui-keyi-2",
        promptEs: "Construye: «¿Puedo sentarme aquí?»",
        targetHanzi: "我可以坐这里吗",
        tokens: [
          {
            id: "t1",
            hanzi: "我",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }],
            glossEs: "yo",
          },
          {
            id: "t2",
            hanzi: "可以",
            syllables: [
              { hanzi: "可", basePinyin: "ke", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "以", basePinyin: "yi", lexicalTone: 3, prosodicGroup: 1 },
            ],
            glossEs: "poder / permiso (ké yǐ)",
          },
          {
            id: "t3",
            hanzi: "坐",
            syllables: [{ hanzi: "坐", basePinyin: "zuo", lexicalTone: 4, prosodicGroup: 2 }],
            glossEs: "sentarse",
          },
          {
            id: "t4",
            hanzi: "这里",
            syllables: [
              { hanzi: "这", basePinyin: "zhe", lexicalTone: 4, prosodicGroup: 2 },
              { hanzi: "里", basePinyin: "li", lexicalTone: 3, prosodicGroup: 2 },
            ],
            glossEs: "aquí",
          },
          {
            id: "t5",
            hanzi: "吗",
            syllables: [{ hanzi: "吗", basePinyin: "ma", lexicalTone: 0, prosodicGroup: 2 }],
            glossEs: "¿...?",
          },
        ],
        noteEs: "Agrupación prosódica [我] + [可以]: wǒ ké yǐ zuò zhèlǐ ma.",
      },
      {
        id: "pat-hui-keyi-3",
        promptEs: "Construye: «Ella no sabe cantar.» (sandhi bú huì)",
        targetHanzi: "她不会唱歌",
        tokens: [
          {
            id: "t1",
            hanzi: "她",
            syllables: [{ hanzi: "她", basePinyin: "ta", lexicalTone: 1 }],
            glossEs: "ella",
          },
          {
            id: "t2",
            hanzi: "不会",
            syllables: [
              { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
              { hanzi: "会", basePinyin: "hui", lexicalTone: 4 },
            ],
            glossEs: "no saber (bú huì)",
          },
          {
            id: "t3",
            hanzi: "唱歌",
            syllables: [
              { hanzi: "唱", basePinyin: "chang", lexicalTone: 4 },
              { hanzi: "歌", basePinyin: "ge", lexicalTone: 1 },
            ],
            glossEs: "cantar",
          },
        ],
        noteEs: "不 ante 会 (T4) sube obligatoriamente a T2: bú huì.",
      },
    ],
  },
  {
    id: "pat-le-guo",
    moduleNumber: 5,
    formula: "S + Verbo + 了 / 过 + Objeto",
    titleEs: "Acción completada (了) y experiencia vivida (过)",
    levelTag: "Módulo 5 · Aspecto",
    explanationEs:
      "Sin conjugaciones verbales: 了 justo tras el verbo marca acción terminada; 过 (átono) indica una experiencia vivida alguna vez.",
    spanishTrapEs:
      "Coloca 了 y 过 pegados al verbo, ANTES del objeto (去过中国, 买了衣服), nunca separados ni al inicio.",
    exercises: [
      {
        id: "pat-le-guo-1",
        promptEs: "Construye: «He ido (alguna vez) a China.»",
        targetHanzi: "我去过中国",
        tokens: [
          {
            id: "t1",
            hanzi: "我",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
          },
          {
            id: "t2",
            hanzi: "去",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "ir",
          },
          {
            id: "t3",
            hanzi: "过",
            syllables: [{ hanzi: "过", basePinyin: "guo", lexicalTone: 0 }],
            glossEs: "experiencia vivida",
          },
          {
            id: "t4",
            hanzi: "中国",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "国", basePinyin: "guo", lexicalTone: 2 },
            ],
            glossEs: "China",
          },
        ],
        noteEs: "过 es átono (tono neutro) y equivale a «haber hecho alguna vez en la vida».",
      },
      {
        id: "pat-le-guo-2",
        promptEs: "Construye: «Ayer compré ropa.»",
        targetHanzi: "我昨天买了衣服",
        tokens: [
          {
            id: "t1",
            hanzi: "我昨天",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "昨", basePinyin: "zuo", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "yo ayer",
          },
          {
            id: "t2",
            hanzi: "买",
            syllables: [{ hanzi: "买", basePinyin: "mai", lexicalTone: 3 }],
            glossEs: "comprar",
          },
          {
            id: "t3",
            hanzi: "了",
            syllables: [{ hanzi: "了", basePinyin: "le", lexicalTone: 0 }],
            glossEs: "acción completada",
          },
          {
            id: "t4",
            hanzi: "衣服",
            syllables: [
              { hanzi: "衣", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "服", basePinyin: "fu", lexicalTone: 0 },
            ],
            glossEs: "ropa",
          },
        ],
        noteEs: "了 pegado a 买 (买了衣服) marca que la compra se completó.",
      },
      {
        id: "pat-le-guo-3",
        promptEs: "Construye: «Ya he estado en Pekín.»",
        targetHanzi: "我已经去过北京",
        tokens: [
          {
            id: "t1",
            hanzi: "我",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }],
            glossEs: "yo",
          },
          {
            id: "t2",
            hanzi: "已经",
            syllables: [
              { hanzi: "已", basePinyin: "yi", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "经", basePinyin: "jing", lexicalTone: 1, prosodicGroup: 1 },
            ],
            glossEs: "ya (wó yǐ jīng)",
          },
          {
            id: "t3",
            hanzi: "去过",
            syllables: [
              { hanzi: "去", basePinyin: "qu", lexicalTone: 4, prosodicGroup: 1 },
              { hanzi: "过", basePinyin: "guo", lexicalTone: 0, prosodicGroup: 1 },
            ],
            glossEs: "haber ido",
          },
          {
            id: "t4",
            hanzi: "北京",
            syllables: [
              { hanzi: "北", basePinyin: "bei", lexicalTone: 3, prosodicGroup: 2 },
              { hanzi: "京", basePinyin: "jing", lexicalTone: 1, prosodicGroup: 2 },
            ],
            glossEs: "Pekín",
          },
        ],
        noteEs: "已经 («ya») se combina con naturalidad con 去过 para hablar de experiencias pasadas.",
      },
    ],
  },
  {
    id: "pat-yinwei-suoyi",
    moduleNumber: 5,
    formula: "因为 + Causa，所以 + Efecto",
    titleEs: "Conector lógico causal en pareja (因为…所以…)",
    levelTag: "Módulo 5 · Conectores",
    explanationEs:
      "En mandarín, 因为 («como / porque») introduce la causa y 所以 («por eso / así que») introduce la consecuencia dentro de la misma oración.",
    spanishTrapEs:
      "En español suena redundante decir «porque llueve, por eso voy en metro», pero en mandarín la pareja 因为…所以… es el estándar más claro.",
    exercises: [
      {
        id: "pat-yinwei-suoyi-1",
        promptEs: "Construye: «Como llueve, voy en metro.»",
        targetHanzi: "因为下雨所以我坐地铁",
        tokens: [
          {
            id: "t1",
            hanzi: "因为",
            syllables: [
              { hanzi: "因", basePinyin: "yin", lexicalTone: 1 },
              { hanzi: "为", basePinyin: "wei", lexicalTone: 4 },
            ],
            glossEs: "porque / como",
          },
          {
            id: "t2",
            hanzi: "下雨",
            syllables: [
              { hanzi: "下", basePinyin: "xia", lexicalTone: 4, prosodicGroup: 0 },
              { hanzi: "雨", basePinyin: "yu", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "llover",
          },
          {
            id: "t3",
            hanzi: "所以",
            syllables: [
              { hanzi: "所", basePinyin: "suo", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "以", basePinyin: "yi", lexicalTone: 3, prosodicGroup: 1 },
            ],
            glossEs: "por eso (suó yǐ)",
          },
          {
            id: "t4",
            hanzi: "我坐地铁",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 2 },
              { hanzi: "坐", basePinyin: "zuo", lexicalTone: 4, prosodicGroup: 2 },
              { hanzi: "地", basePinyin: "di", lexicalTone: 4, prosodicGroup: 2 },
              { hanzi: "铁", basePinyin: "tie", lexicalTone: 3, prosodicGroup: 2 },
            ],
            glossEs: "voy en metro",
          },
        ],
        noteEs: "Causa primero (因为下雨), resultado después (所以我坐地铁).",
      },
      {
        id: "pat-yinwei-suoyi-2",
        promptEs: "Construye: «Como hace demasiado frío, descanso en casa.»",
        targetHanzi: "因为太冷了所以我在家休息",
        tokens: [
          {
            id: "t1",
            hanzi: "因为",
            syllables: [
              { hanzi: "因", basePinyin: "yin", lexicalTone: 1 },
              { hanzi: "为", basePinyin: "wei", lexicalTone: 4 },
            ],
            glossEs: "como / porque",
          },
          {
            id: "t2",
            hanzi: "太冷了",
            syllables: [
              { hanzi: "太", basePinyin: "tai", lexicalTone: 4 },
              { hanzi: "冷", basePinyin: "leng", lexicalTone: 3 },
              { hanzi: "了", basePinyin: "le", lexicalTone: 0 },
            ],
            glossEs: "hace demasiado frío",
          },
          {
            id: "t3",
            hanzi: "所以",
            syllables: [
              { hanzi: "所", basePinyin: "suo", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "以", basePinyin: "yi", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "por eso (suó yǐ)",
          },
          {
            id: "t4",
            hanzi: "我在家休息",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "在", basePinyin: "zai", lexicalTone: 4, prosodicGroup: 1 },
              { hanzi: "家", basePinyin: "jia", lexicalTone: 1, prosodicGroup: 1 },
              { hanzi: "休", basePinyin: "xiu", lexicalTone: 1, prosodicGroup: 1 },
              { hanzi: "息", basePinyin: "xi", lexicalTone: 0, prosodicGroup: 1 },
            ],
            glossEs: "descanso en casa",
          },
        ],
        noteEs: "Recuerda el sandhi dentro de 所以 (suó yǐ) separado prosódicamente de 我.",
      },
      {
        id: "pat-yinwei-suoyi-3",
        promptEs: "Construye: «Como la ropa es barata, la compro.»",
        targetHanzi: "因为衣服便宜所以我买",
        tokens: [
          {
            id: "t1",
            hanzi: "因为",
            syllables: [
              { hanzi: "因", basePinyin: "yin", lexicalTone: 1 },
              { hanzi: "为", basePinyin: "wei", lexicalTone: 4 },
            ],
            glossEs: "porque / como",
          },
          {
            id: "t2",
            hanzi: "衣服便宜",
            syllables: [
              { hanzi: "衣", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "服", basePinyin: "fu", lexicalTone: 0 },
              { hanzi: "便", basePinyin: "pian", lexicalTone: 2 },
              { hanzi: "宜", basePinyin: "yi", lexicalTone: 0 },
            ],
            glossEs: "la ropa es barata",
          },
          {
            id: "t3",
            hanzi: "所以",
            syllables: [
              { hanzi: "所", basePinyin: "suo", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "以", basePinyin: "yi", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "por eso (suó yǐ)",
          },
          {
            id: "t4",
            hanzi: "我买",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "买", basePinyin: "mai", lexicalTone: 3, prosodicGroup: 1 },
            ],
            glossEs: "la compro (wó mǎi)",
          },
        ],
        noteEs: "Aquí se producen dos parejas T3+T3 independientes: [所以](suó yǐ) y [我买](wó mǎi).",
      },
    ],
  },
  {
    id: "pat-bi",
    moduleNumber: 5,
    formula: "A + 比 + B + Adjetivo",
    titleEs: "Comparaciones con 比 (¡sin usar 很!)",
    levelTag: "Módulo 5 · Comparación",
    explanationEs:
      "Para decir «A es más [adjetivo] que B», coloca A + 比 (bǐ) + B + el adjetivo directamente al final.",
    spanishTrapEs:
      "¡Trampa clásica! Jamás añadas 很 ni 非常 delante del adjetivo en una comparación con 比 (*今天比昨天很冷 es incorrecto).",
    exercises: [
      {
        id: "pat-bi-1",
        promptEs: "Construye: «Hoy hace más frío que ayer.»",
        targetHanzi: "今天比昨天冷",
        tokens: [
          {
            id: "t1",
            hanzi: "今天",
            syllables: [
              { hanzi: "今", basePinyin: "jin", lexicalTone: 1 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "hoy",
          },
          {
            id: "t2",
            hanzi: "比",
            syllables: [{ hanzi: "比", basePinyin: "bi", lexicalTone: 3 }],
            glossEs: "más que",
          },
          {
            id: "t3",
            hanzi: "昨天",
            syllables: [
              { hanzi: "昨", basePinyin: "zuo", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "ayer",
          },
          {
            id: "t4",
            hanzi: "冷",
            syllables: [{ hanzi: "冷", basePinyin: "leng", lexicalTone: 3 }],
            glossEs: "frío",
          },
        ],
        noteEs: "El adjetivo (冷) cierra solo la oración comparativa, sin 很.",
      },
      {
        id: "pat-bi-2",
        promptEs: "Construye: «El metro es más barato que el coche/autobús.»",
        targetHanzi: "地铁比汽车便宜",
        tokens: [
          {
            id: "t1",
            hanzi: "地铁",
            syllables: [
              { hanzi: "地", basePinyin: "di", lexicalTone: 4, prosodicGroup: 0 },
              { hanzi: "铁", basePinyin: "tie", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "metro",
          },
          {
            id: "t2",
            hanzi: "比",
            syllables: [{ hanzi: "比", basePinyin: "bi", lexicalTone: 3, prosodicGroup: 1 }],
            glossEs: "más que",
          },
          {
            id: "t3",
            hanzi: "汽车",
            syllables: [
              { hanzi: "汽", basePinyin: "qi", lexicalTone: 4, prosodicGroup: 1 },
              { hanzi: "车", basePinyin: "che", lexicalTone: 1, prosodicGroup: 1 },
            ],
            glossEs: "coche / autobús",
          },
          {
            id: "t4",
            hanzi: "便宜",
            syllables: [
              { hanzi: "便", basePinyin: "pian", lexicalTone: 2, prosodicGroup: 2 },
              { hanzi: "宜", basePinyin: "yi", lexicalTone: 0, prosodicGroup: 2 },
            ],
            glossEs: "barato",
          },
        ],
        noteEs: "A (地铁) + 比 + B (汽车) + Adjetivo (便宜): compacto y cristalino.",
      },
      {
        id: "pat-bi-3",
        promptEs: "Construye: «El avión es más cómodo que el tren.»",
        targetHanzi: "飞机比火车舒服",
        tokens: [
          {
            id: "t1",
            hanzi: "飞机",
            syllables: [
              { hanzi: "飞", basePinyin: "fei", lexicalTone: 1, prosodicGroup: 0 },
              { hanzi: "机", basePinyin: "ji", lexicalTone: 1, prosodicGroup: 0 },
            ],
            glossEs: "avión",
          },
          {
            id: "t2",
            hanzi: "比",
            syllables: [{ hanzi: "比", basePinyin: "bi", lexicalTone: 3, prosodicGroup: 1 }],
            glossEs: "más que (bí)",
          },
          {
            id: "t3",
            hanzi: "火车",
            syllables: [
              { hanzi: "火", basePinyin: "huo", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "车", basePinyin: "che", lexicalTone: 1, prosodicGroup: 2 },
            ],
            glossEs: "tren",
          },
          {
            id: "t4",
            hanzi: "舒服",
            syllables: [
              { hanzi: "舒", basePinyin: "shu", lexicalTone: 1, prosodicGroup: 2 },
              { hanzi: "服", basePinyin: "fu", lexicalTone: 0, prosodicGroup: 2 },
            ],
            glossEs: "cómodo",
          },
        ],
        noteEs: "Sandhi natural: 比 (T3) ante 火 (T3) sube a T2 → bí huǒchē shūfu.",
      },
    ],
  },
];

/**
 * 6 calibrated 1.5–2 min micro-stories covering Modules 3–5 (2 per module),
 * built from curriculum lexemes so FSRS-6 familiarity computes live i+1 coverage.
 */
export const MODULES345_QUICK_READINGS: readonly (QuickReadingPassage & {
  moduleNumber: 3 | 4 | 5;
})[] = [
  // =========================================================================
  // MÓDULO 3 · 2 Microlecturas (Familia y Rutina)
  // =========================================================================
  {
    id: "qr-family-dinner",
    moduleNumber: 3,
    titleEs: "Cena en casa de la familia Wang",
    topicEs: "Módulo 3 · Familia",
    estimatedMinutes: "~1.5 min",
    voiceId: "zf_xiaobei",
    sentences: [
      {
        id: "qr5-s1",
        translationEs:
          "En casa de la profesora Wang son cuatro personas: papá, mamá, un hijo y una hija.",
        chunks: [
          {
            text: "王老师",
            lexemeId: "lex-laoshi",
            syllables: [
              { hanzi: "王", basePinyin: "wang", lexicalTone: 2 },
              { hanzi: "老", basePinyin: "lao", lexicalTone: 3 },
              { hanzi: "师", basePinyin: "shi", lexicalTone: 1 },
            ],
            glossEs: "profesora Wang",
            extractable: false,
          },
          {
            text: "家",
            lexemeId: "lex-jia",
            syllables: [{ hanzi: "家", basePinyin: "jia", lexicalTone: 1 }],
            glossEs: "casa / familia",
            extractable: true,
          },
          {
            text: "有",
            lexemeId: "lex-you",
            syllables: [{ hanzi: "有", basePinyin: "you", lexicalTone: 3 }],
            glossEs: "haber / tener",
            extractable: false,
          },
          {
            text: "四个",
            lexemeId: "lex-si",
            syllables: [
              { hanzi: "四", basePinyin: "si", lexicalTone: 4 },
              { hanzi: "个", basePinyin: "ge", lexicalTone: 4 },
            ],
            glossEs: "cuatro (unidades)",
            extractable: true,
          },
          {
            text: "人",
            lexemeId: "lex-ren",
            syllables: [{ hanzi: "人", basePinyin: "ren", lexicalTone: 2 }],
            glossEs: "personas",
            extractable: false,
          },
          { text: "：", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "爸爸",
            lexemeId: "lex-baba",
            syllables: [
              { hanzi: "爸", basePinyin: "ba", lexicalTone: 4 },
              { hanzi: "爸", basePinyin: "ba", lexicalTone: 0 },
            ],
            glossEs: "papá",
            extractable: true,
          },
          { text: "、", syllables: [], glossEs: "y", extractable: false },
          {
            text: "妈妈",
            lexemeId: "lex-mama",
            syllables: [
              { hanzi: "妈", basePinyin: "ma", lexicalTone: 1 },
              { hanzi: "妈", basePinyin: "ma", lexicalTone: 0 },
            ],
            glossEs: "mamá",
            extractable: false,
          },
          { text: "、", syllables: [], glossEs: "y", extractable: false },
          {
            text: "一个",
            lexemeId: "lex-yige",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "个", basePinyin: "ge", lexicalTone: 4 },
            ],
            glossEs: "un (yí gè)",
            extractable: false,
          },
          {
            text: "儿子",
            lexemeId: "lex-erzi",
            syllables: [
              { hanzi: "儿", basePinyin: "er", lexicalTone: 2 },
              { hanzi: "子", basePinyin: "zi", lexicalTone: 0 },
            ],
            glossEs: "hijo",
            extractable: true,
          },
          {
            text: "和",
            lexemeId: "lex-he-and",
            syllables: [{ hanzi: "和", basePinyin: "he", lexicalTone: 2 }],
            glossEs: "y",
            extractable: true,
          },
          {
            text: "一个",
            lexemeId: "lex-yige",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "个", basePinyin: "ge", lexicalTone: 4 },
            ],
            glossEs: "una (yí gè)",
            extractable: false,
          },
          {
            text: "女儿",
            lexemeId: "lex-nver",
            syllables: [
              { hanzi: "女", basePinyin: "nü", lexicalTone: 3 },
              { hanzi: "儿", basePinyin: "er", lexicalTone: 2 },
            ],
            glossEs: "hija",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr5-s2",
        translationEs:
          "El hermano mayor ya trabaja y la hermana menor estudia ahora en la escuela.",
        chunks: [
          {
            text: "哥哥",
            lexemeId: "lex-gege",
            syllables: [
              { hanzi: "哥", basePinyin: "ge", lexicalTone: 1 },
              { hanzi: "哥", basePinyin: "ge", lexicalTone: 0 },
            ],
            glossEs: "hermano mayor",
            extractable: true,
          },
          {
            text: "已经",
            lexemeId: "lex-yijing",
            syllables: [
              { hanzi: "已", basePinyin: "yi", lexicalTone: 3 },
              { hanzi: "经", basePinyin: "jing", lexicalTone: 1 },
            ],
            glossEs: "ya",
            extractable: true,
          },
          {
            text: "工作",
            lexemeId: "lex-gongzuo",
            syllables: [
              { hanzi: "工", basePinyin: "gong", lexicalTone: 1 },
              { hanzi: "作", basePinyin: "zuo", lexicalTone: 4 },
            ],
            glossEs: "trabajar",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "妹妹",
            lexemeId: "lex-meimei",
            syllables: [
              { hanzi: "妹", basePinyin: "mei", lexicalTone: 4 },
              { hanzi: "妹", basePinyin: "mei", lexicalTone: 0 },
            ],
            glossEs: "hermana menor",
            extractable: true,
          },
          {
            text: "现在",
            lexemeId: "lex-xianzai",
            syllables: [
              { hanzi: "现", basePinyin: "xian", lexicalTone: 4 },
              { hanzi: "在", basePinyin: "zai", lexicalTone: 4 },
            ],
            glossEs: "ahora",
            extractable: false,
          },
          {
            text: "在",
            lexemeId: "lex-zai",
            syllables: [{ hanzi: "在", basePinyin: "zai", lexicalTone: 4 }],
            glossEs: "en",
            extractable: false,
          },
          {
            text: "学校",
            syllables: [
              { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
              { hanzi: "校", basePinyin: "xiao", lexicalTone: 4 },
            ],
            glossEs: "escuela",
            extractable: false,
          },
          {
            text: "学习",
            lexemeId: "lex-xuexi",
            syllables: [
              { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
              { hanzi: "习", basePinyin: "xi", lexicalTone: 2 },
            ],
            glossEs: "estudiar",
            extractable: false,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr5-s3",
        translationEs:
          "Ayer fue viernes; mi hermana mayor y mi hermano menor también vinieron a casa a comer arroz.",
        chunks: [
          {
            text: "昨天",
            lexemeId: "lex-zuotian",
            syllables: [
              { hanzi: "昨", basePinyin: "zuo", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "ayer",
            extractable: true,
          },
          {
            text: "是",
            lexemeId: "lex-shi",
            syllables: [{ hanzi: "是", basePinyin: "shi", lexicalTone: 4 }],
            glossEs: "ser",
            extractable: false,
          },
          {
            text: "星期五",
            lexemeId: "lex-xingqi",
            syllables: [
              { hanzi: "星", basePinyin: "xing", lexicalTone: 1, prosodicGroup: 0 },
              { hanzi: "期", basePinyin: "qi", lexicalTone: 1, prosodicGroup: 0 },
              { hanzi: "五", basePinyin: "wu", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "viernes",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "姐姐",
            lexemeId: "lex-jiejie",
            syllables: [
              { hanzi: "姐", basePinyin: "jie", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "姐", basePinyin: "jie", lexicalTone: 0, prosodicGroup: 1 },
            ],
            glossEs: "hermana mayor",
            extractable: true,
          },
          {
            text: "和",
            lexemeId: "lex-he-and",
            syllables: [{ hanzi: "和", basePinyin: "he", lexicalTone: 2 }],
            glossEs: "y",
            extractable: false,
          },
          {
            text: "弟弟",
            lexemeId: "lex-didi",
            syllables: [
              { hanzi: "弟", basePinyin: "di", lexicalTone: 4 },
              { hanzi: "弟", basePinyin: "di", lexicalTone: 0 },
            ],
            glossEs: "hermano menor",
            extractable: true,
          },
          {
            text: "也",
            lexemeId: "lex-ye",
            syllables: [{ hanzi: "也", basePinyin: "ye", lexicalTone: 3 }],
            glossEs: "también",
            extractable: false,
          },
          {
            text: "来",
            lexemeId: "lex-lai",
            syllables: [{ hanzi: "来", basePinyin: "lai", lexicalTone: 2 }],
            glossEs: "venir",
            extractable: false,
          },
          {
            text: "家",
            lexemeId: "lex-jia",
            syllables: [{ hanzi: "家", basePinyin: "jia", lexicalTone: 1 }],
            glossEs: "casa",
            extractable: false,
          },
          {
            text: "吃",
            lexemeId: "lex-chi",
            syllables: [{ hanzi: "吃", basePinyin: "chi", lexicalTone: 1 }],
            glossEs: "comer",
            extractable: false,
          },
          {
            text: "米饭",
            lexemeId: "lex-mifan",
            syllables: [
              { hanzi: "米", basePinyin: "mi", lexicalTone: 3 },
              { hanzi: "饭", basePinyin: "fan", lexicalTone: 4 },
            ],
            glossEs: "arroz cocido",
            extractable: false,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr5-s4",
        translationEs:
          "Por la noche todos beben té y descansan juntos, sin trabajo, muy a gusto.",
        chunks: [
          {
            text: "晚上",
            lexemeId: "lex-wanshang",
            syllables: [
              { hanzi: "晚", basePinyin: "wan", lexicalTone: 3 },
              { hanzi: "上", basePinyin: "shang", lexicalTone: 0 },
            ],
            glossEs: "por la noche",
            extractable: true,
          },
          {
            text: "大家",
            lexemeId: "lex-dajia",
            syllables: [
              { hanzi: "大", basePinyin: "da", lexicalTone: 4 },
              { hanzi: "家", basePinyin: "jia", lexicalTone: 1 },
            ],
            glossEs: "todos",
            extractable: true,
          },
          {
            text: "一起",
            lexemeId: "lex-yiqi",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "起", basePinyin: "qi", lexicalTone: 3 },
            ],
            glossEs: "juntos (yì qǐ)",
            extractable: true,
          },
          {
            text: "喝茶",
            lexemeId: "lex-cha",
            syllables: [
              { hanzi: "喝", basePinyin: "he", lexicalTone: 1 },
              { hanzi: "茶", basePinyin: "cha", lexicalTone: 2 },
            ],
            glossEs: "beber té",
            extractable: false,
          },
          { text: "、", syllables: [], glossEs: "y", extractable: false },
          {
            text: "休息",
            lexemeId: "lex-xiuxi",
            syllables: [
              { hanzi: "休", basePinyin: "xiu", lexicalTone: 1 },
              { hanzi: "息", basePinyin: "xi", lexicalTone: 0 },
            ],
            glossEs: "descansar",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "没有",
            lexemeId: "lex-meiyou",
            syllables: [
              { hanzi: "没", basePinyin: "mei", lexicalTone: 2 },
              { hanzi: "有", basePinyin: "you", lexicalTone: 3 },
            ],
            glossEs: "no tener",
            extractable: true,
          },
          {
            text: "工作",
            lexemeId: "lex-gongzuo",
            syllables: [
              { hanzi: "工", basePinyin: "gong", lexicalTone: 1 },
              { hanzi: "作", basePinyin: "zuo", lexicalTone: 4 },
            ],
            glossEs: "trabajo",
            extractable: false,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "非常",
            lexemeId: "lex-feichang",
            syllables: [
              { hanzi: "非", basePinyin: "fei", lexicalTone: 1 },
              { hanzi: "常", basePinyin: "chang", lexicalTone: 2 },
            ],
            glossEs: "muy",
            extractable: false,
          },
          {
            text: "舒服",
            lexemeId: "lex-shufu",
            syllables: [
              { hanzi: "舒", basePinyin: "shu", lexicalTone: 1 },
              { hanzi: "服", basePinyin: "fu", lexicalTone: 0 },
            ],
            glossEs: "cómodo / a gusto",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
  {
    id: "qr-daily-schedule",
    moduleNumber: 3,
    titleEs: "Un día de rutina y descanso",
    topicEs: "Módulo 3 · Horarios",
    estimatedMinutes: "~1.5 min",
    voiceId: "zm_yunxi",
    sentences: [
      {
        id: "qr6-s1",
        translationEs:
          "De lunes a viernes me levanto a las siete de la mañana y a las ocho voy a trabajar.",
        chunks: [
          {
            text: "星期一",
            lexemeId: "lex-xingqi",
            syllables: [
              { hanzi: "星", basePinyin: "xing", lexicalTone: 1 },
              { hanzi: "期", basePinyin: "qi", lexicalTone: 1 },
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1, yiContext: "ordinal" },
            ],
            glossEs: "lunes",
            extractable: true,
          },
          {
            text: "到",
            syllables: [{ hanzi: "到", basePinyin: "dao", lexicalTone: 4 }],
            glossEs: "hasta",
            extractable: false,
          },
          {
            text: "星期五",
            lexemeId: "lex-wu",
            syllables: [
              { hanzi: "星", basePinyin: "xing", lexicalTone: 1, prosodicGroup: 0 },
              { hanzi: "期", basePinyin: "qi", lexicalTone: 1, prosodicGroup: 0 },
              { hanzi: "五", basePinyin: "wu", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "viernes",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 1 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "早上",
            lexemeId: "lex-zaoshang",
            syllables: [
              { hanzi: "早", basePinyin: "zao", lexicalTone: 3, prosodicGroup: 2 },
              { hanzi: "上", basePinyin: "shang", lexicalTone: 0, prosodicGroup: 2 },
            ],
            glossEs: "por la mañana",
            extractable: false,
          },
          {
            text: "七点",
            lexemeId: "lex-qi",
            syllables: [
              { hanzi: "七", basePinyin: "qi", lexicalTone: 1, prosodicGroup: 3 },
              { hanzi: "点", basePinyin: "dian", lexicalTone: 3, prosodicGroup: 3 },
            ],
            glossEs: "a las siete",
            extractable: true,
          },
          {
            text: "起床",
            lexemeId: "lex-qichuang",
            syllables: [
              { hanzi: "起", basePinyin: "qi", lexicalTone: 3, prosodicGroup: 4 },
              { hanzi: "床", basePinyin: "chuang", lexicalTone: 2, prosodicGroup: 4 },
            ],
            glossEs: "levantarse",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "八点",
            lexemeId: "lex-ba",
            syllables: [
              { hanzi: "八", basePinyin: "ba", lexicalTone: 1 },
              { hanzi: "点", basePinyin: "dian", lexicalTone: 3 },
            ],
            glossEs: "a las ocho",
            extractable: true,
          },
          {
            text: "去",
            lexemeId: "lex-qu",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "ir",
            extractable: false,
          },
          {
            text: "工作",
            lexemeId: "lex-gongzuo",
            syllables: [
              { hanzi: "工", basePinyin: "gong", lexicalTone: 1 },
              { hanzi: "作", basePinyin: "zuo", lexicalTone: 4 },
            ],
            glossEs: "trabajar",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr6-s2",
        translationEs:
          "Al mediodía, a las doce, como arroz y descanso cuarenta minutos.",
        chunks: [
          {
            text: "中午",
            lexemeId: "lex-zhongwu",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "午", basePinyin: "wu", lexicalTone: 3 },
            ],
            glossEs: "al mediodía",
            extractable: true,
          },
          {
            text: "十二",
            lexemeId: "lex-er",
            syllables: [
              { hanzi: "十", basePinyin: "shi", lexicalTone: 2 },
              { hanzi: "二", basePinyin: "er", lexicalTone: 4 },
            ],
            glossEs: "doce",
            extractable: true,
          },
          {
            text: "点",
            lexemeId: "lex-dian",
            syllables: [{ hanzi: "点", basePinyin: "dian", lexicalTone: 3, prosodicGroup: 0 }],
            glossEs: "en punto",
            extractable: true,
          },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 1 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "吃",
            lexemeId: "lex-chi",
            syllables: [{ hanzi: "吃", basePinyin: "chi", lexicalTone: 1 }],
            glossEs: "comer",
            extractable: false,
          },
          {
            text: "米饭",
            lexemeId: "lex-mifan",
            syllables: [
              { hanzi: "米", basePinyin: "mi", lexicalTone: 3 },
              { hanzi: "饭", basePinyin: "fan", lexicalTone: 4 },
            ],
            glossEs: "arroz cocido",
            extractable: false,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "休息",
            lexemeId: "lex-xiuxi",
            syllables: [
              { hanzi: "休", basePinyin: "xiu", lexicalTone: 1 },
              { hanzi: "息", basePinyin: "xi", lexicalTone: 0 },
            ],
            glossEs: "descansar",
            extractable: true,
          },
          {
            text: "四十",
            lexemeId: "lex-si",
            syllables: [
              { hanzi: "四", basePinyin: "si", lexicalTone: 4 },
              { hanzi: "十", basePinyin: "shi", lexicalTone: 2 },
            ],
            glossEs: "cuarenta",
            extractable: true,
          },
          {
            text: "分钟",
            lexemeId: "lex-fenzhong",
            syllables: [
              { hanzi: "分", basePinyin: "fen", lexicalTone: 1 },
              { hanzi: "钟", basePinyin: "zhong", lexicalTone: 1 },
            ],
            glossEs: "minutos",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr6-s3",
        translationEs:
          "A las nueve de la noche leo libros y escribo caracteres, y a las diez me acuesto.",
        chunks: [
          {
            text: "晚上",
            lexemeId: "lex-wanshang",
            syllables: [
              { hanzi: "晚", basePinyin: "wan", lexicalTone: 3 },
              { hanzi: "上", basePinyin: "shang", lexicalTone: 0 },
            ],
            glossEs: "por la noche",
            extractable: true,
          },
          {
            text: "九点",
            lexemeId: "lex-jiu",
            syllables: [
              { hanzi: "九", basePinyin: "jiu", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "点", basePinyin: "dian", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "a las nueve (jiú diǎn)",
            extractable: true,
          },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 1 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "看书",
            lexemeId: "lex-shu",
            syllables: [
              { hanzi: "看", basePinyin: "kan", lexicalTone: 4 },
              { hanzi: "书", basePinyin: "shu", lexicalTone: 1 },
            ],
            glossEs: "leer libros",
            extractable: false,
          },
          { text: "、", syllables: [], glossEs: "y", extractable: false },
          {
            text: "写",
            lexemeId: "lex-xie",
            syllables: [{ hanzi: "写", basePinyin: "xie", lexicalTone: 3 }],
            glossEs: "escribir",
            extractable: false,
          },
          {
            text: "汉字",
            syllables: [
              { hanzi: "汉", basePinyin: "han", lexicalTone: 4 },
              { hanzi: "字", basePinyin: "zi", lexicalTone: 4 },
            ],
            glossEs: "caracteres chinos",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "十点",
            lexemeId: "lex-shi-num",
            syllables: [
              { hanzi: "十", basePinyin: "shi", lexicalTone: 2 },
              { hanzi: "点", basePinyin: "dian", lexicalTone: 3 },
            ],
            glossEs: "a las diez",
            extractable: true,
          },
          {
            text: "睡觉",
            lexemeId: "lex-shuijiao",
            syllables: [
              { hanzi: "睡", basePinyin: "shui", lexicalTone: 4 },
              { hanzi: "觉", basePinyin: "jiao", lexicalTone: 4 },
            ],
            glossEs: "dormir / acostarse",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr6-s4",
        translationEs:
          "Ayer fue sábado; no fui a trabajar y descansé todo el día en casa.",
        chunks: [
          {
            text: "昨天",
            lexemeId: "lex-zuotian",
            syllables: [
              { hanzi: "昨", basePinyin: "zuo", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "ayer",
            extractable: true,
          },
          {
            text: "是",
            lexemeId: "lex-shi",
            syllables: [{ hanzi: "是", basePinyin: "shi", lexicalTone: 4 }],
            glossEs: "ser",
            extractable: false,
          },
          {
            text: "星期六",
            lexemeId: "lex-liu",
            syllables: [
              { hanzi: "星", basePinyin: "xing", lexicalTone: 1 },
              { hanzi: "期", basePinyin: "qi", lexicalTone: 1 },
              { hanzi: "六", basePinyin: "liu", lexicalTone: 4 },
            ],
            glossEs: "sábado",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "没有",
            lexemeId: "lex-meiyou",
            syllables: [
              { hanzi: "没", basePinyin: "mei", lexicalTone: 2 },
              { hanzi: "有", basePinyin: "you", lexicalTone: 3 },
            ],
            glossEs: "no (pasado)",
            extractable: true,
          },
          {
            text: "去",
            lexemeId: "lex-qu",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "ir",
            extractable: false,
          },
          {
            text: "工作",
            lexemeId: "lex-gongzuo",
            syllables: [
              { hanzi: "工", basePinyin: "gong", lexicalTone: 1 },
              { hanzi: "作", basePinyin: "zuo", lexicalTone: 4 },
            ],
            glossEs: "trabajar",
            extractable: false,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "在家",
            lexemeId: "lex-zai",
            syllables: [
              { hanzi: "在", basePinyin: "zai", lexicalTone: 4 },
              { hanzi: "家", basePinyin: "jia", lexicalTone: 1 },
            ],
            glossEs: "en casa",
            extractable: false,
          },
          {
            text: "休息",
            lexemeId: "lex-xiuxi",
            syllables: [
              { hanzi: "休", basePinyin: "xiu", lexicalTone: 1 },
              { hanzi: "息", basePinyin: "xi", lexicalTone: 0 },
            ],
            glossEs: "descansar",
            extractable: true,
          },
          {
            text: "了",
            syllables: [{ hanzi: "了", basePinyin: "le", lexicalTone: 0 }],
            glossEs: "acción completada",
            extractable: false,
          },
          {
            text: "一天",
            lexemeId: "lex-yitian",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "todo un día (yì tiān)",
            extractable: true,
          },
          { text: "！", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },

  // =========================================================================
  // MÓDULO 4 · 2 Microlecturas (Transporte urbano y Clima/Compras)
  // =========================================================================
  {
    id: "qr-city-commute",
    moduleNumber: 4,
    titleEs: "Moverse por la ciudad",
    topicEs: "Módulo 4 · Transporte",
    estimatedMinutes: "~1.5 min",
    voiceId: "zm_yunjian",
    sentences: [
      {
        id: "qr7-s1",
        translationEs:
          "Hoy por la mañana voy al hospital a ver a un amigo y no sé cómo llegar.",
        chunks: [
          {
            text: "今天",
            lexemeId: "lex-jintian",
            syllables: [
              { hanzi: "今", basePinyin: "jin", lexicalTone: 1 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "hoy",
            extractable: false,
          },
          {
            text: "早上",
            lexemeId: "lex-zaoshang",
            syllables: [
              { hanzi: "早", basePinyin: "zao", lexicalTone: 3 },
              { hanzi: "上", basePinyin: "shang", lexicalTone: 0 },
            ],
            glossEs: "por la mañana",
            extractable: false,
          },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "去",
            lexemeId: "lex-qu",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "ir",
            extractable: false,
          },
          {
            text: "医院",
            lexemeId: "lex-yiyuan",
            syllables: [
              { hanzi: "医", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "院", basePinyin: "yuan", lexicalTone: 4 },
            ],
            glossEs: "hospital",
            extractable: true,
          },
          {
            text: "看",
            lexemeId: "lex-kan",
            syllables: [{ hanzi: "看", basePinyin: "kan", lexicalTone: 4 }],
            glossEs: "visitar / ver",
            extractable: false,
          },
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
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "不",
            lexemeId: "lex-bu",
            syllables: [{ hanzi: "不", basePinyin: "bu", lexicalTone: 4 }],
            glossEs: "no",
            extractable: false,
          },
          {
            text: "知道",
            lexemeId: "lex-zhidao",
            syllables: [
              { hanzi: "知", basePinyin: "zhi", lexicalTone: 1 },
              { hanzi: "道", basePinyin: "dao", lexicalTone: 4 },
            ],
            glossEs: "saber",
            extractable: false,
          },
          {
            text: "怎么",
            lexemeId: "lex-zenme",
            syllables: [
              { hanzi: "怎", basePinyin: "zen", lexicalTone: 3 },
              { hanzi: "么", basePinyin: "me", lexicalTone: 0 },
            ],
            glossEs: "cómo",
            extractable: true,
          },
          {
            text: "走",
            lexemeId: "lex-zou",
            syllables: [{ hanzi: "走", basePinyin: "zou", lexicalTone: 3 }],
            glossEs: "llegar / caminar",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr7-s2",
        translationEs:
          "Aquí no hay coche/autobús, pero ir en metro hasta allí es muy cómodo.",
        chunks: [
          {
            text: "这里",
            lexemeId: "lex-zheli",
            syllables: [
              { hanzi: "这", basePinyin: "zhe", lexicalTone: 4 },
              { hanzi: "里", basePinyin: "li", lexicalTone: 3 },
            ],
            glossEs: "aquí",
            extractable: true,
          },
          {
            text: "没有",
            lexemeId: "lex-meiyou",
            syllables: [
              { hanzi: "没", basePinyin: "mei", lexicalTone: 2 },
              { hanzi: "有", basePinyin: "you", lexicalTone: 3 },
            ],
            glossEs: "no haber",
            extractable: false,
          },
          {
            text: "汽车",
            lexemeId: "lex-qiche",
            syllables: [
              { hanzi: "汽", basePinyin: "qi", lexicalTone: 4 },
              { hanzi: "车", basePinyin: "che", lexicalTone: 1 },
            ],
            glossEs: "coche / autobús",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "但是",
            lexemeId: "lex-danshi",
            syllables: [
              { hanzi: "但", basePinyin: "dan", lexicalTone: 4 },
              { hanzi: "是", basePinyin: "shi", lexicalTone: 4 },
            ],
            glossEs: "pero",
            extractable: true,
          },
          {
            text: "坐",
            lexemeId: "lex-zuo-sit",
            syllables: [{ hanzi: "坐", basePinyin: "zuo", lexicalTone: 4 }],
            glossEs: "tomar (transporte)",
            extractable: true,
          },
          {
            text: "地铁",
            lexemeId: "lex-ditie",
            syllables: [
              { hanzi: "地", basePinyin: "di", lexicalTone: 4 },
              { hanzi: "铁", basePinyin: "tie", lexicalTone: 3 },
            ],
            glossEs: "metro",
            extractable: true,
          },
          {
            text: "去",
            lexemeId: "lex-qu",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "ir",
            extractable: false,
          },
          {
            text: "那里",
            lexemeId: "lex-nali",
            syllables: [
              { hanzi: "那", basePinyin: "na", lexicalTone: 4, prosodicGroup: 0 },
              { hanzi: "里", basePinyin: "li", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "allí",
            extractable: true,
          },
          {
            text: "很",
            lexemeId: "lex-hen",
            syllables: [{ hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 1 }],
            glossEs: "muy",
            extractable: false,
          },
          {
            text: "舒服",
            lexemeId: "lex-shufu",
            syllables: [
              { hanzi: "舒", basePinyin: "shu", lexicalTone: 1, prosodicGroup: 1 },
              { hanzi: "服", basePinyin: "fu", lexicalTone: 0, prosodicGroup: 1 },
            ],
            glossEs: "cómodo",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr7-s3",
        translationEs:
          "Al mediodía mi amigo y yo comemos arroz en un restaurante chino cerca del hospital.",
        chunks: [
          {
            text: "中午",
            lexemeId: "lex-zhongwu",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1, prosodicGroup: 0 },
              { hanzi: "午", basePinyin: "wu", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "al mediodía",
            extractable: false,
          },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 1 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "和",
            lexemeId: "lex-he-and",
            syllables: [{ hanzi: "和", basePinyin: "he", lexicalTone: 2 }],
            glossEs: "y",
            extractable: false,
          },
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
          {
            text: "在",
            lexemeId: "lex-zai",
            syllables: [{ hanzi: "在", basePinyin: "zai", lexicalTone: 4 }],
            glossEs: "en",
            extractable: false,
          },
          {
            text: "医院",
            lexemeId: "lex-yiyuan",
            syllables: [
              { hanzi: "医", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "院", basePinyin: "yuan", lexicalTone: 4 },
            ],
            glossEs: "hospital",
            extractable: false,
          },
          {
            text: "那里",
            lexemeId: "lex-nali",
            syllables: [
              { hanzi: "那", basePinyin: "na", lexicalTone: 4 },
              { hanzi: "里", basePinyin: "li", lexicalTone: 3 },
            ],
            glossEs: "allí",
            extractable: false,
          },
          {
            text: "的",
            syllables: [{ hanzi: "的", basePinyin: "de", lexicalTone: 0 }],
            glossEs: "de",
            extractable: false,
          },
          {
            text: "中国",
            lexemeId: "lex-zhongguo",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "国", basePinyin: "guo", lexicalTone: 2 },
            ],
            glossEs: "chino",
            extractable: false,
          },
          {
            text: "饭馆",
            lexemeId: "lex-fanguan",
            syllables: [
              { hanzi: "饭", basePinyin: "fan", lexicalTone: 4 },
              { hanzi: "馆", basePinyin: "guan", lexicalTone: 3 },
            ],
            glossEs: "restaurante",
            extractable: true,
          },
          {
            text: "吃",
            lexemeId: "lex-chi",
            syllables: [{ hanzi: "吃", basePinyin: "chi", lexicalTone: 1 }],
            glossEs: "comer",
            extractable: false,
          },
          {
            text: "米饭",
            lexemeId: "lex-mifan",
            syllables: [
              { hanzi: "米", basePinyin: "mi", lexicalTone: 3 },
              { hanzi: "饭", basePinyin: "fan", lexicalTone: 4 },
            ],
            glossEs: "arroz cocido",
            extractable: false,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr7-s4",
        translationEs:
          "Mañana voy a Pekín en tren y el sábado vuelvo a casa en avión.",
        chunks: [
          {
            text: "明天",
            lexemeId: "lex-mingtian",
            syllables: [
              { hanzi: "明", basePinyin: "ming", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "mañana",
            extractable: false,
          },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "坐",
            lexemeId: "lex-zuo-sit",
            syllables: [{ hanzi: "坐", basePinyin: "zuo", lexicalTone: 4 }],
            glossEs: "tomar",
            extractable: false,
          },
          {
            text: "火车",
            lexemeId: "lex-huoche",
            syllables: [
              { hanzi: "火", basePinyin: "huo", lexicalTone: 3 },
              { hanzi: "车", basePinyin: "che", lexicalTone: 1 },
            ],
            glossEs: "tren",
            extractable: true,
          },
          {
            text: "去",
            lexemeId: "lex-qu",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "ir",
            extractable: false,
          },
          {
            text: "北京",
            syllables: [
              { hanzi: "北", basePinyin: "bei", lexicalTone: 3 },
              { hanzi: "京", basePinyin: "jing", lexicalTone: 1 },
            ],
            glossEs: "Pekín",
            extractable: false,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "星期六",
            lexemeId: "lex-xingqi",
            syllables: [
              { hanzi: "星", basePinyin: "xing", lexicalTone: 1 },
              { hanzi: "期", basePinyin: "qi", lexicalTone: 1 },
              { hanzi: "六", basePinyin: "liu", lexicalTone: 4 },
            ],
            glossEs: "el sábado",
            extractable: false,
          },
          {
            text: "坐",
            lexemeId: "lex-zuo-sit",
            syllables: [{ hanzi: "坐", basePinyin: "zuo", lexicalTone: 4 }],
            glossEs: "en (transporte)",
            extractable: false,
          },
          {
            text: "飞机",
            lexemeId: "lex-feiji",
            syllables: [
              { hanzi: "飞", basePinyin: "fei", lexicalTone: 1 },
              { hanzi: "机", basePinyin: "ji", lexicalTone: 1 },
            ],
            glossEs: "avión",
            extractable: true,
          },
          {
            text: "回家",
            lexemeId: "lex-jia",
            syllables: [
              { hanzi: "回", basePinyin: "hui", lexicalTone: 2 },
              { hanzi: "家", basePinyin: "jia", lexicalTone: 1 },
            ],
            glossEs: "volver a casa",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
  {
    id: "qr-rainy-shopping",
    moduleNumber: 4,
    titleEs: "Día de lluvia y compras en la tienda",
    topicEs: "Módulo 4 · Clima y Compras",
    estimatedMinutes: "~1.5 min",
    voiceId: "zf_xiaoxiao",
    sentences: [
      {
        id: "qr8-s1",
        translationEs:
          "Ayer hizo demasiado calor, pero hoy hay viento y además llueve.",
        chunks: [
          {
            text: "昨天",
            lexemeId: "lex-zuotian",
            syllables: [
              { hanzi: "昨", basePinyin: "zuo", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "ayer",
            extractable: false,
          },
          {
            text: "天气",
            lexemeId: "lex-tianqi",
            syllables: [
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
              { hanzi: "气", basePinyin: "qi", lexicalTone: 4 },
            ],
            glossEs: "clima",
            extractable: true,
          },
          {
            text: "太热了",
            lexemeId: "lex-re",
            syllables: [
              { hanzi: "太", basePinyin: "tai", lexicalTone: 4 },
              { hanzi: "热", basePinyin: "re", lexicalTone: 4 },
              { hanzi: "了", basePinyin: "le", lexicalTone: 0 },
            ],
            glossEs: "¡demasiado caluroso!",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "但是",
            lexemeId: "lex-danshi",
            syllables: [
              { hanzi: "但", basePinyin: "dan", lexicalTone: 4 },
              { hanzi: "是", basePinyin: "shi", lexicalTone: 4 },
            ],
            glossEs: "pero",
            extractable: false,
          },
          {
            text: "今天",
            lexemeId: "lex-jintian",
            syllables: [
              { hanzi: "今", basePinyin: "jin", lexicalTone: 1 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "hoy",
            extractable: false,
          },
          {
            text: "有",
            lexemeId: "lex-you",
            syllables: [{ hanzi: "有", basePinyin: "you", lexicalTone: 3 }],
            glossEs: "haber",
            extractable: false,
          },
          {
            text: "风",
            lexemeId: "lex-feng",
            syllables: [{ hanzi: "风", basePinyin: "feng", lexicalTone: 1 }],
            glossEs: "viento",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "也",
            lexemeId: "lex-ye",
            syllables: [{ hanzi: "也", basePinyin: "ye", lexicalTone: 3 }],
            glossEs: "también",
            extractable: false,
          },
          {
            text: "下雨",
            lexemeId: "lex-xiayu",
            syllables: [
              { hanzi: "下", basePinyin: "xia", lexicalTone: 4 },
              { hanzi: "雨", basePinyin: "yu", lexicalTone: 3 },
            ],
            glossEs: "llover",
            extractable: true,
          },
          {
            text: "了",
            syllables: [{ hanzi: "了", basePinyin: "le", lexicalTone: 0 }],
            glossEs: "cambio de situación",
            extractable: false,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr8-s2",
        translationEs:
          "Ahora hace demasiado frío; voy a la tienda a comprar una prenda de ropa.",
        chunks: [
          {
            text: "现在",
            lexemeId: "lex-xianzai",
            syllables: [
              { hanzi: "现", basePinyin: "xian", lexicalTone: 4 },
              { hanzi: "在", basePinyin: "zai", lexicalTone: 4 },
            ],
            glossEs: "ahora",
            extractable: false,
          },
          {
            text: "太冷了",
            lexemeId: "lex-leng",
            syllables: [
              { hanzi: "太", basePinyin: "tai", lexicalTone: 4 },
              { hanzi: "冷", basePinyin: "leng", lexicalTone: 3 },
              { hanzi: "了", basePinyin: "le", lexicalTone: 0 },
            ],
            glossEs: "¡demasiado frío!",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "去",
            lexemeId: "lex-qu",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "ir",
            extractable: false,
          },
          {
            text: "商店",
            lexemeId: "lex-shangdian",
            syllables: [
              { hanzi: "商", basePinyin: "shang", lexicalTone: 1 },
              { hanzi: "店", basePinyin: "dian", lexicalTone: 4 },
            ],
            glossEs: "tienda",
            extractable: true,
          },
          {
            text: "买",
            lexemeId: "lex-mai",
            syllables: [{ hanzi: "买", basePinyin: "mai", lexicalTone: 3 }],
            glossEs: "comprar",
            extractable: false,
          },
          {
            text: "一件",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "件", basePinyin: "jian", lexicalTone: 4 },
            ],
            glossEs: "una prenda (sandhi: yí jiàn)",
            extractable: true,
          },
          {
            text: "衣服",
            lexemeId: "lex-yifu",
            syllables: [
              { hanzi: "衣", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "服", basePinyin: "fu", lexicalTone: 0 },
            ],
            glossEs: "ropa",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr8-s3",
        translationEs:
          "Pregunto cuánto cuesta; en la tienda dicen ochenta yuanes y me parece demasiado caro.",
        chunks: [
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "问",
            syllables: [{ hanzi: "问", basePinyin: "wen", lexicalTone: 4 }],
            glossEs: "preguntar",
            extractable: false,
          },
          {
            text: "多少",
            lexemeId: "lex-duoshao",
            syllables: [
              { hanzi: "多", basePinyin: "duo", lexicalTone: 1 },
              { hanzi: "少", basePinyin: "shao", lexicalTone: 0 },
            ],
            glossEs: "cuánto",
            extractable: true,
          },
          {
            text: "钱",
            lexemeId: "lex-qian",
            syllables: [{ hanzi: "钱", basePinyin: "qian", lexicalTone: 2 }],
            glossEs: "dinero / precio",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "商店",
            lexemeId: "lex-shangdian",
            syllables: [
              { hanzi: "商", basePinyin: "shang", lexicalTone: 1 },
              { hanzi: "店", basePinyin: "dian", lexicalTone: 4 },
            ],
            glossEs: "tienda",
            extractable: false,
          },
          {
            text: "说",
            lexemeId: "lex-shuo",
            syllables: [{ hanzi: "说", basePinyin: "shuo", lexicalTone: 1 }],
            glossEs: "decir",
            extractable: false,
          },
          {
            text: "八十",
            lexemeId: "lex-ba",
            syllables: [
              { hanzi: "八", basePinyin: "ba", lexicalTone: 1 },
              { hanzi: "十", basePinyin: "shi", lexicalTone: 2 },
            ],
            glossEs: "ochenta",
            extractable: false,
          },
          {
            text: "块",
            lexemeId: "lex-kuai",
            syllables: [{ hanzi: "块", basePinyin: "kuai", lexicalTone: 4 }],
            glossEs: "yuanes",
            extractable: true,
          },
          {
            text: "钱",
            lexemeId: "lex-qian",
            syllables: [{ hanzi: "钱", basePinyin: "qian", lexicalTone: 2 }],
            glossEs: "dinero",
            extractable: false,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "觉得",
            lexemeId: "lex-juede",
            syllables: [
              { hanzi: "觉", basePinyin: "jue", lexicalTone: 2 },
              { hanzi: "得", basePinyin: "de", lexicalTone: 0 },
            ],
            glossEs: "parecer / creer",
            extractable: true,
          },
          {
            text: "太",
            lexemeId: "lex-tai",
            syllables: [{ hanzi: "太", basePinyin: "tai", lexicalTone: 4 }],
            glossEs: "demasiado",
            extractable: true,
          },
          {
            text: "贵",
            lexemeId: "lex-gui",
            syllables: [{ hanzi: "贵", basePinyin: "gui", lexicalTone: 4 }],
            glossEs: "caro",
            extractable: true,
          },
          {
            text: "了",
            syllables: [{ hanzi: "了", basePinyin: "le", lexicalTone: 0 }],
            glossEs: "exclamación",
            extractable: false,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr8-s4",
        translationEs:
          "Allí hay una prenda de sesenta yuanes, barata y muy cómoda, ¡la compré!",
        chunks: [
          {
            text: "那里",
            lexemeId: "lex-nali",
            syllables: [
              { hanzi: "那", basePinyin: "na", lexicalTone: 4, prosodicGroup: 0 },
              { hanzi: "里", basePinyin: "li", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "allí",
            extractable: false,
          },
          {
            text: "有",
            lexemeId: "lex-you",
            syllables: [{ hanzi: "有", basePinyin: "you", lexicalTone: 3, prosodicGroup: 1 }],
            glossEs: "haber",
            extractable: false,
          },
          {
            text: "一件",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1, prosodicGroup: 1 },
              { hanzi: "件", basePinyin: "jian", lexicalTone: 4, prosodicGroup: 1 },
            ],
            glossEs: "una prenda (yí jiàn)",
            extractable: false,
          },
          {
            text: "六十",
            lexemeId: "lex-liu",
            syllables: [
              { hanzi: "六", basePinyin: "liu", lexicalTone: 4 },
              { hanzi: "十", basePinyin: "shi", lexicalTone: 2 },
            ],
            glossEs: "sesenta",
            extractable: false,
          },
          {
            text: "块",
            lexemeId: "lex-kuai",
            syllables: [{ hanzi: "块", basePinyin: "kuai", lexicalTone: 4 }],
            glossEs: "yuanes",
            extractable: false,
          },
          {
            text: "的",
            syllables: [{ hanzi: "的", basePinyin: "de", lexicalTone: 0 }],
            glossEs: "de",
            extractable: false,
          },
          {
            text: "衣服",
            lexemeId: "lex-yifu",
            syllables: [
              { hanzi: "衣", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "服", basePinyin: "fu", lexicalTone: 0 },
            ],
            glossEs: "ropa",
            extractable: false,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "便宜",
            lexemeId: "lex-pianyi",
            syllables: [
              { hanzi: "便", basePinyin: "pian", lexicalTone: 2 },
              { hanzi: "宜", basePinyin: "yi", lexicalTone: 0 },
            ],
            glossEs: "barata",
            extractable: true,
          },
          {
            text: "也",
            lexemeId: "lex-ye",
            syllables: [{ hanzi: "也", basePinyin: "ye", lexicalTone: 3, prosodicGroup: 2 }],
            glossEs: "también",
            extractable: false,
          },
          {
            text: "很",
            lexemeId: "lex-hen",
            syllables: [{ hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 2 }],
            glossEs: "muy (yé hěn)",
            extractable: false,
          },
          {
            text: "舒服",
            lexemeId: "lex-shufu",
            syllables: [
              { hanzi: "舒", basePinyin: "shu", lexicalTone: 1, prosodicGroup: 3 },
              { hanzi: "服", basePinyin: "fu", lexicalTone: 0, prosodicGroup: 3 },
            ],
            glossEs: "cómoda",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 4 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "买了",
            lexemeId: "lex-mai",
            syllables: [
              { hanzi: "买", basePinyin: "mai", lexicalTone: 3, prosodicGroup: 4 },
              { hanzi: "了", basePinyin: "le", lexicalTone: 0, prosodicGroup: 4 },
            ],
            glossEs: "la compré (wó mǎi le)",
            extractable: true,
          },
          { text: "！", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },

  // =========================================================================
  // MÓDULO 5 · 2 Microlecturas (Aficiones en grupo y Viaje a China A2)
  // =========================================================================
  {
    id: "qr-weekend-hobby",
    moduleNumber: 5,
    titleEs: "Fin de semana con amigos y aficiones",
    topicEs: "Módulo 5 · Habilidades y Ocio",
    estimatedMinutes: "~2 min",
    voiceId: "zf_xiaobei",
    sentences: [
      {
        id: "qr9-s1",
        translationEs:
          "Conozco a muchos amigos chinos; a todos les encanta hacer deporte y cantar.",
        chunks: [
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "认识",
            lexemeId: "lex-renshi",
            syllables: [
              { hanzi: "认", basePinyin: "ren", lexicalTone: 4 },
              { hanzi: "识", basePinyin: "shi", lexicalTone: 0 },
            ],
            glossEs: "conocer (a alguien)",
            extractable: true,
          },
          {
            text: "很多",
            lexemeId: "lex-hen",
            syllables: [
              { hanzi: "很", basePinyin: "hen", lexicalTone: 3 },
              { hanzi: "多", basePinyin: "duo", lexicalTone: 1 },
            ],
            glossEs: "muchos",
            extractable: false,
          },
          {
            text: "中国",
            lexemeId: "lex-zhongguo",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "国", basePinyin: "guo", lexicalTone: 2 },
            ],
            glossEs: "chinos",
            extractable: false,
          },
          {
            text: "朋友",
            lexemeId: "lex-pengyou",
            syllables: [
              { hanzi: "朋", basePinyin: "peng", lexicalTone: 2 },
              { hanzi: "友", basePinyin: "you", lexicalTone: 0 },
            ],
            glossEs: "amigos",
            extractable: false,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "大家",
            lexemeId: "lex-dajia",
            syllables: [
              { hanzi: "大", basePinyin: "da", lexicalTone: 4 },
              { hanzi: "家", basePinyin: "jia", lexicalTone: 1 },
            ],
            glossEs: "todos",
            extractable: true,
          },
          {
            text: "非常",
            lexemeId: "lex-feichang",
            syllables: [
              { hanzi: "非", basePinyin: "fei", lexicalTone: 1 },
              { hanzi: "常", basePinyin: "chang", lexicalTone: 2 },
            ],
            glossEs: "muchísimo",
            extractable: true,
          },
          {
            text: "喜欢",
            lexemeId: "lex-xihuan",
            syllables: [
              { hanzi: "喜", basePinyin: "xi", lexicalTone: 3 },
              { hanzi: "欢", basePinyin: "huan", lexicalTone: 0 },
            ],
            glossEs: "gustar",
            extractable: false,
          },
          {
            text: "运动",
            lexemeId: "lex-yundong",
            syllables: [
              { hanzi: "运", basePinyin: "yun", lexicalTone: 4 },
              { hanzi: "动", basePinyin: "dong", lexicalTone: 4 },
            ],
            glossEs: "hacer deporte",
            extractable: true,
          },
          {
            text: "和",
            lexemeId: "lex-he-and",
            syllables: [{ hanzi: "和", basePinyin: "he", lexicalTone: 2 }],
            glossEs: "y",
            extractable: true,
          },
          {
            text: "唱歌",
            lexemeId: "lex-changge",
            syllables: [
              { hanzi: "唱", basePinyin: "chang", lexicalTone: 4 },
              { hanzi: "歌", basePinyin: "ge", lexicalTone: 1 },
            ],
            glossEs: "cantar",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr9-s2",
        translationEs:
          "Sé hablar chino, pero no canto muy bien; Lin Ming canta muy bien.",
        chunks: [
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "会",
            lexemeId: "lex-hui",
            syllables: [{ hanzi: "会", basePinyin: "hui", lexicalTone: 4 }],
            glossEs: "saber (habilidad)",
            extractable: true,
          },
          {
            text: "说",
            lexemeId: "lex-shuo",
            syllables: [{ hanzi: "说", basePinyin: "shuo", lexicalTone: 1 }],
            glossEs: "hablar",
            extractable: false,
          },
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
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "但是",
            lexemeId: "lex-danshi",
            syllables: [
              { hanzi: "但", basePinyin: "dan", lexicalTone: 4 },
              { hanzi: "是", basePinyin: "shi", lexicalTone: 4 },
            ],
            glossEs: "pero",
            extractable: true,
          },
          {
            text: "不太",
            lexemeId: "lex-bu",
            syllables: [
              { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
              { hanzi: "太", basePinyin: "tai", lexicalTone: 4 },
            ],
            glossEs: "no muy (bú tài)",
            extractable: true,
          },
          {
            text: "会",
            lexemeId: "lex-hui",
            syllables: [{ hanzi: "会", basePinyin: "hui", lexicalTone: 4 }],
            glossEs: "saber",
            extractable: false,
          },
          {
            text: "唱歌",
            lexemeId: "lex-changge",
            syllables: [
              { hanzi: "唱", basePinyin: "chang", lexicalTone: 4 },
              { hanzi: "歌", basePinyin: "ge", lexicalTone: 1 },
            ],
            glossEs: "cantar",
            extractable: false,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "林明",
            syllables: [
              { hanzi: "林", basePinyin: "lin", lexicalTone: 2 },
              { hanzi: "明", basePinyin: "ming", lexicalTone: 2 },
            ],
            glossEs: "Lin Ming",
            extractable: false,
          },
          {
            text: "非常",
            lexemeId: "lex-feichang",
            syllables: [
              { hanzi: "非", basePinyin: "fei", lexicalTone: 1 },
              { hanzi: "常", basePinyin: "chang", lexicalTone: 2 },
            ],
            glossEs: "muy",
            extractable: false,
          },
          {
            text: "会",
            lexemeId: "lex-hui",
            syllables: [{ hanzi: "会", basePinyin: "hui", lexicalTone: 4 }],
            glossEs: "saber (destreza)",
            extractable: false,
          },
          {
            text: "唱歌",
            lexemeId: "lex-changge",
            syllables: [
              { hanzi: "唱", basePinyin: "chang", lexicalTone: 4 },
              { hanzi: "歌", basePinyin: "ge", lexicalTone: 1 },
            ],
            glossEs: "cantar",
            extractable: false,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr9-s3",
        translationEs:
          "Como hoy llueve, por eso no podemos ir a hacer deporte.",
        chunks: [
          {
            text: "因为",
            lexemeId: "lex-yinwei",
            syllables: [
              { hanzi: "因", basePinyin: "yin", lexicalTone: 1 },
              { hanzi: "为", basePinyin: "wei", lexicalTone: 4 },
            ],
            glossEs: "como / porque",
            extractable: true,
          },
          {
            text: "今天",
            lexemeId: "lex-jintian",
            syllables: [
              { hanzi: "今", basePinyin: "jin", lexicalTone: 1 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
            ],
            glossEs: "hoy",
            extractable: false,
          },
          {
            text: "下雨",
            lexemeId: "lex-xiayu",
            syllables: [
              { hanzi: "下", basePinyin: "xia", lexicalTone: 4, prosodicGroup: 0 },
              { hanzi: "雨", basePinyin: "yu", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "llover",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "所以",
            lexemeId: "lex-suoyi",
            syllables: [
              { hanzi: "所", basePinyin: "suo", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "以", basePinyin: "yi", lexicalTone: 3, prosodicGroup: 1 },
            ],
            glossEs: "por eso (suó yǐ)",
            extractable: true,
          },
          {
            text: "我们",
            lexemeId: "lex-women",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 2 },
              { hanzi: "们", basePinyin: "men", lexicalTone: 0, prosodicGroup: 2 },
            ],
            glossEs: "nosotros",
            extractable: false,
          },
          {
            text: "不能",
            lexemeId: "lex-neng",
            syllables: [
              { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
              { hanzi: "能", basePinyin: "neng", lexicalTone: 2 },
            ],
            glossEs: "no poder",
            extractable: true,
          },
          {
            text: "去",
            lexemeId: "lex-qu",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "ir",
            extractable: false,
          },
          {
            text: "运动",
            lexemeId: "lex-yundong",
            syllables: [
              { hanzi: "运", basePinyin: "yun", lexicalTone: 4 },
              { hanzi: "动", basePinyin: "dong", lexicalTone: 4 },
            ],
            glossEs: "hacer deporte",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr9-s4",
        translationEs:
          "¡Sin problema! Todos preparamos té y manzanas, y a las siete de la noche empezamos juntos a ver una película china.",
        chunks: [
          {
            text: "没问题",
            lexemeId: "lex-wenti",
            syllables: [
              { hanzi: "没", basePinyin: "mei", lexicalTone: 2 },
              { hanzi: "问", basePinyin: "wen", lexicalTone: 4 },
              { hanzi: "题", basePinyin: "ti", lexicalTone: 2 },
            ],
            glossEs: "¡sin problema!",
            extractable: true,
          },
          { text: "！", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "大家",
            lexemeId: "lex-dajia",
            syllables: [
              { hanzi: "大", basePinyin: "da", lexicalTone: 4 },
              { hanzi: "家", basePinyin: "jia", lexicalTone: 1 },
            ],
            glossEs: "todos",
            extractable: false,
          },
          {
            text: "准备",
            lexemeId: "lex-zhunbei",
            syllables: [
              { hanzi: "准", basePinyin: "zhun", lexicalTone: 3 },
              { hanzi: "备", basePinyin: "bei", lexicalTone: 4 },
            ],
            glossEs: "preparar",
            extractable: true,
          },
          {
            text: "茶",
            lexemeId: "lex-cha",
            syllables: [{ hanzi: "茶", basePinyin: "cha", lexicalTone: 2 }],
            glossEs: "té",
            extractable: false,
          },
          {
            text: "和",
            lexemeId: "lex-he-and",
            syllables: [{ hanzi: "和", basePinyin: "he", lexicalTone: 2 }],
            glossEs: "y",
            extractable: false,
          },
          {
            text: "苹果",
            lexemeId: "lex-pingguo",
            syllables: [
              { hanzi: "苹", basePinyin: "ping", lexicalTone: 2 },
              { hanzi: "果", basePinyin: "guo", lexicalTone: 3 },
            ],
            glossEs: "manzanas",
            extractable: false,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "晚上",
            lexemeId: "lex-wanshang",
            syllables: [
              { hanzi: "晚", basePinyin: "wan", lexicalTone: 3 },
              { hanzi: "上", basePinyin: "shang", lexicalTone: 0 },
            ],
            glossEs: "por la noche",
            extractable: false,
          },
          {
            text: "七点",
            lexemeId: "lex-dian",
            syllables: [
              { hanzi: "七", basePinyin: "qi", lexicalTone: 1 },
              { hanzi: "点", basePinyin: "dian", lexicalTone: 3 },
            ],
            glossEs: "a las siete",
            extractable: false,
          },
          {
            text: "一起",
            lexemeId: "lex-yiqi",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "起", basePinyin: "qi", lexicalTone: 3 },
            ],
            glossEs: "juntos (yì qǐ)",
            extractable: true,
          },
          {
            text: "开始",
            lexemeId: "lex-kaishi",
            syllables: [
              { hanzi: "开", basePinyin: "kai", lexicalTone: 1 },
              { hanzi: "始", basePinyin: "shi", lexicalTone: 3 },
            ],
            glossEs: "empezar",
            extractable: true,
          },
          {
            text: "看",
            lexemeId: "lex-kan",
            syllables: [{ hanzi: "看", basePinyin: "kan", lexicalTone: 4 }],
            glossEs: "ver",
            extractable: false,
          },
          {
            text: "中国",
            lexemeId: "lex-zhongguo",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "国", basePinyin: "guo", lexicalTone: 2 },
            ],
            glossEs: "china",
            extractable: false,
          },
          {
            text: "电影",
            lexemeId: "lex-dianying",
            syllables: [
              { hanzi: "电", basePinyin: "dian", lexicalTone: 4 },
              { hanzi: "影", basePinyin: "ying", lexicalTone: 3 },
            ],
            glossEs: "película",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
  {
    id: "qr-china-journey",
    moduleNumber: 5,
    titleEs: "Mi primer viaje a China",
    topicEs: "Módulo 5 · Experiencias A2",
    estimatedMinutes: "~2 min",
    voiceId: "zm_yunxi",
    sentences: [
      {
        id: "qr10-s1",
        translationEs:
          "Ya he viajado a China; fui en avión y también viajé en tren.",
        chunks: [
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "已经",
            lexemeId: "lex-yijing",
            syllables: [
              { hanzi: "已", basePinyin: "yi", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "经", basePinyin: "jing", lexicalTone: 1, prosodicGroup: 1 },
            ],
            glossEs: "ya (wó yǐ jīng)",
            extractable: true,
          },
          {
            text: "去过",
            lexemeId: "lex-guo",
            syllables: [
              { hanzi: "去", basePinyin: "qu", lexicalTone: 4 },
              { hanzi: "过", basePinyin: "guo", lexicalTone: 0 },
            ],
            glossEs: "haber ido (experiencia)",
            extractable: true,
          },
          {
            text: "中国",
            lexemeId: "lex-zhongguo",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "国", basePinyin: "guo", lexicalTone: 2 },
            ],
            glossEs: "China",
            extractable: false,
          },
          {
            text: "旅游",
            lexemeId: "lex-lvyou",
            syllables: [
              { hanzi: "旅", basePinyin: "lü", lexicalTone: 3 },
              { hanzi: "游", basePinyin: "you", lexicalTone: 2 },
            ],
            glossEs: "viajar (turismo)",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "坐了",
            lexemeId: "lex-zuo-sit",
            syllables: [
              { hanzi: "坐", basePinyin: "zuo", lexicalTone: 4 },
              { hanzi: "了", basePinyin: "le", lexicalTone: 0 },
            ],
            glossEs: "tomé (transporte)",
            extractable: false,
          },
          {
            text: "飞机",
            lexemeId: "lex-feiji",
            syllables: [
              { hanzi: "飞", basePinyin: "fei", lexicalTone: 1 },
              { hanzi: "机", basePinyin: "ji", lexicalTone: 1 },
            ],
            glossEs: "avión",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "也",
            lexemeId: "lex-ye",
            syllables: [{ hanzi: "也", basePinyin: "ye", lexicalTone: 3 }],
            glossEs: "también",
            extractable: false,
          },
          {
            text: "坐了",
            lexemeId: "lex-zuo-sit",
            syllables: [
              { hanzi: "坐", basePinyin: "zuo", lexicalTone: 4 },
              { hanzi: "了", basePinyin: "le", lexicalTone: 0 },
            ],
            glossEs: "tomé",
            extractable: false,
          },
          {
            text: "火车",
            lexemeId: "lex-huoche",
            syllables: [
              { hanzi: "火", basePinyin: "huo", lexicalTone: 3 },
              { hanzi: "车", basePinyin: "che", lexicalTone: 1 },
            ],
            glossEs: "tren",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr10-s2",
        translationEs:
          "Creo que viajar en tren es más cómodo que en coche, y también más barato que el avión.",
        chunks: [
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "觉得",
            lexemeId: "lex-juede",
            syllables: [
              { hanzi: "觉", basePinyin: "jue", lexicalTone: 2 },
              { hanzi: "得", basePinyin: "de", lexicalTone: 0 },
            ],
            glossEs: "creer / opinar",
            extractable: true,
          },
          {
            text: "坐火车",
            lexemeId: "lex-huoche",
            syllables: [
              { hanzi: "坐", basePinyin: "zuo", lexicalTone: 4 },
              { hanzi: "火", basePinyin: "huo", lexicalTone: 3 },
              { hanzi: "车", basePinyin: "che", lexicalTone: 1 },
            ],
            glossEs: "ir en tren",
            extractable: false,
          },
          {
            text: "比",
            lexemeId: "lex-bi",
            syllables: [{ hanzi: "比", basePinyin: "bi", lexicalTone: 3 }],
            glossEs: "más que",
            extractable: true,
          },
          {
            text: "坐汽车",
            lexemeId: "lex-qiche",
            syllables: [
              { hanzi: "坐", basePinyin: "zuo", lexicalTone: 4 },
              { hanzi: "汽", basePinyin: "qi", lexicalTone: 4 },
              { hanzi: "车", basePinyin: "che", lexicalTone: 1 },
            ],
            glossEs: "ir en coche",
            extractable: false,
          },
          {
            text: "舒服",
            lexemeId: "lex-shufu",
            syllables: [
              { hanzi: "舒", basePinyin: "shu", lexicalTone: 1 },
              { hanzi: "服", basePinyin: "fu", lexicalTone: 0 },
            ],
            glossEs: "cómodo",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "也",
            lexemeId: "lex-ye",
            syllables: [{ hanzi: "也", basePinyin: "ye", lexicalTone: 3, prosodicGroup: 0 }],
            glossEs: "también (yé bǐ)",
            extractable: false,
          },
          {
            text: "比",
            lexemeId: "lex-bi",
            syllables: [{ hanzi: "比", basePinyin: "bi", lexicalTone: 3, prosodicGroup: 0 }],
            glossEs: "más que",
            extractable: true,
          },
          {
            text: "飞机",
            lexemeId: "lex-feiji",
            syllables: [
              { hanzi: "飞", basePinyin: "fei", lexicalTone: 1, prosodicGroup: 1 },
              { hanzi: "机", basePinyin: "ji", lexicalTone: 1, prosodicGroup: 1 },
            ],
            glossEs: "avión",
            extractable: false,
          },
          {
            text: "便宜",
            lexemeId: "lex-pianyi",
            syllables: [
              { hanzi: "便", basePinyin: "pian", lexicalTone: 2 },
              { hanzi: "宜", basePinyin: "yi", lexicalTone: 0 },
            ],
            glossEs: "barato",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr10-s3",
        translationEs:
          "En Pekín conocí a la profesora Wang; ella me ayuda a estudiar chino y creo que el chino es muy interesante.",
        chunks: [
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "在",
            lexemeId: "lex-zai",
            syllables: [{ hanzi: "在", basePinyin: "zai", lexicalTone: 4 }],
            glossEs: "en",
            extractable: false,
          },
          {
            text: "北京",
            syllables: [
              { hanzi: "北", basePinyin: "bei", lexicalTone: 3 },
              { hanzi: "京", basePinyin: "jing", lexicalTone: 1 },
            ],
            glossEs: "Pekín",
            extractable: false,
          },
          {
            text: "认识",
            lexemeId: "lex-renshi",
            syllables: [
              { hanzi: "认", basePinyin: "ren", lexicalTone: 4 },
              { hanzi: "识", basePinyin: "shi", lexicalTone: 0 },
            ],
            glossEs: "conocer",
            extractable: true,
          },
          {
            text: "了",
            syllables: [{ hanzi: "了", basePinyin: "le", lexicalTone: 0 }],
            glossEs: "acción completada",
            extractable: false,
          },
          {
            text: "王老师",
            lexemeId: "lex-laoshi",
            syllables: [
              { hanzi: "王", basePinyin: "wang", lexicalTone: 2 },
              { hanzi: "老", basePinyin: "lao", lexicalTone: 3 },
              { hanzi: "师", basePinyin: "shi", lexicalTone: 1 },
            ],
            glossEs: "profesora Wang",
            extractable: false,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "她",
            lexemeId: "lex-ta-f",
            syllables: [{ hanzi: "她", basePinyin: "ta", lexicalTone: 1 }],
            glossEs: "ella",
            extractable: false,
          },
          {
            text: "帮助",
            lexemeId: "lex-bangzhu",
            syllables: [
              { hanzi: "帮", basePinyin: "bang", lexicalTone: 1 },
              { hanzi: "助", basePinyin: "zhu", lexicalTone: 4 },
            ],
            glossEs: "ayudar",
            extractable: true,
          },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "me",
            extractable: false,
          },
          {
            text: "学习",
            lexemeId: "lex-xuexi",
            syllables: [
              { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
              { hanzi: "习", basePinyin: "xi", lexicalTone: 2 },
            ],
            glossEs: "estudiar",
            extractable: false,
          },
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
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "觉得",
            lexemeId: "lex-juede",
            syllables: [
              { hanzi: "觉", basePinyin: "jue", lexicalTone: 2 },
              { hanzi: "得", basePinyin: "de", lexicalTone: 0 },
            ],
            glossEs: "creer / sentir",
            extractable: false,
          },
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
          {
            text: "非常",
            lexemeId: "lex-feichang",
            syllables: [
              { hanzi: "非", basePinyin: "fei", lexicalTone: 1 },
              { hanzi: "常", basePinyin: "chang", lexicalTone: 2 },
            ],
            glossEs: "muy",
            extractable: false,
          },
          {
            text: "有意思",
            lexemeId: "lex-yisi",
            syllables: [
              { hanzi: "有", basePinyin: "you", lexicalTone: 3 },
              { hanzi: "意", basePinyin: "yi", lexicalTone: 4 },
              { hanzi: "思", basePinyin: "si", lexicalTone: 0 },
            ],
            glossEs: "interesante",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "qr10-s4",
        translationEs:
          "¡Espero poder volver a viajar a China junto con mis amigos!",
        chunks: [
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3 }],
            glossEs: "yo",
            extractable: false,
          },
          {
            text: "希望",
            lexemeId: "lex-xiwang",
            syllables: [
              { hanzi: "希", basePinyin: "xi", lexicalTone: 1 },
              { hanzi: "望", basePinyin: "wang", lexicalTone: 4 },
            ],
            glossEs: "esperar / desear",
            extractable: true,
          },
          {
            text: "可以",
            lexemeId: "lex-keyi",
            syllables: [
              { hanzi: "可", basePinyin: "ke", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "以", basePinyin: "yi", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "poder (ké yǐ)",
            extractable: true,
          },
          {
            text: "和",
            lexemeId: "lex-he-and",
            syllables: [{ hanzi: "和", basePinyin: "he", lexicalTone: 2 }],
            glossEs: "con",
            extractable: true,
          },
          {
            text: "朋友",
            lexemeId: "lex-pengyou",
            syllables: [
              { hanzi: "朋", basePinyin: "peng", lexicalTone: 2 },
              { hanzi: "友", basePinyin: "you", lexicalTone: 0 },
            ],
            glossEs: "amigos",
            extractable: false,
          },
          {
            text: "一起",
            lexemeId: "lex-yiqi",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "起", basePinyin: "qi", lexicalTone: 3 },
            ],
            glossEs: "juntos (yì qǐ)",
            extractable: true,
          },
          {
            text: "再去",
            lexemeId: "lex-qu",
            syllables: [
              { hanzi: "再", basePinyin: "zai", lexicalTone: 4 },
              { hanzi: "去", basePinyin: "qu", lexicalTone: 4 },
            ],
            glossEs: "volver a ir",
            extractable: true,
          },
          {
            text: "中国",
            lexemeId: "lex-zhongguo",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "国", basePinyin: "guo", lexicalTone: 2 },
            ],
            glossEs: "China",
            extractable: false,
          },
          {
            text: "旅游",
            lexemeId: "lex-lvyou",
            syllables: [
              { hanzi: "旅", basePinyin: "lü", lexicalTone: 3 },
              { hanzi: "游", basePinyin: "you", lexicalTone: 2 },
            ],
            glossEs: "viajar",
            extractable: true,
          },
          { text: "！", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
];

import type { MicroDialogue } from "./schemas";

/**
 * 5 comprehensible-input Level 0 survival microdialogues constructed
 * from the seed curriculum, segmented into tappable chunks extractable to SRS.
 */
export const MODULE1_DIALOGUES: readonly MicroDialogue[] = [
  {
    id: "dlg-1-greetings",
    titleEs: "1. Primer saludo y presentación",
    situationEs: "Dos personas se conocen por primera vez en una clase de idiomas.",
    levelTag: "Módulo 1 · Nivel 0",
    speakers: [
      { id: "lin", name: "林明 (Lín Míng)", voiceId: "zm_yunxi" },
      { id: "ana", name: "安娜 (Ānnà)", voiceId: "zf_xiaobei" },
    ],
    turns: [
      {
        id: "dlg1-t1",
        speakerId: "lin",
        audioKey: "dlg1-t1",
        translationEs: "Hola, me llamo Lin Ming.",
        chunks: [
          {
            text: "你好",
            lexemeId: "lex-nihao",
            syllables: [
              { hanzi: "你", basePinyin: "ni", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "hola (sandhi: ní hǎo)",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我",
            lexemeId: "lex-wo",
            syllables: [{ hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 1 }],
            glossEs: "yo",
            extractable: true,
          },
          {
            text: "叫",
            lexemeId: "lex-jiao",
            syllables: [{ hanzi: "叫", basePinyin: "jiao", lexicalTone: 4, prosodicGroup: 1 }],
            glossEs: "llamarse",
            extractable: true,
          },
          {
            text: "林明",
            syllables: [
              { hanzi: "林", basePinyin: "lin", lexicalTone: 2, prosodicGroup: 1 },
              { hanzi: "明", basePinyin: "ming", lexicalTone: 2, prosodicGroup: 1 },
            ],
            glossEs: "Lin Ming (nombre propio)",
            extractable: false,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg1-t2",
        speakerId: "ana",
        audioKey: "dlg1-t2",
        translationEs: "¡Hola! Me llamo Ana. Estoy muy bien, ¿y tú?",
        chunks: [
          {
            text: "你好",
            lexemeId: "lex-nihao",
            syllables: [
              { hanzi: "你", basePinyin: "ni", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 0 },
            ],
            glossEs: "hola",
            extractable: true,
          },
          { text: "！", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我叫安娜",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "叫", basePinyin: "jiao", lexicalTone: 4, prosodicGroup: 1 },
              { hanzi: "安", basePinyin: "an", lexicalTone: 1, prosodicGroup: 1 },
              { hanzi: "娜", basePinyin: "na", lexicalTone: 4, prosodicGroup: 1 },
            ],
            glossEs: "me llamo Ana",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我很好",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 2 },
              { hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 3 },
              { hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 3 },
            ],
            glossEs: "estoy muy bien (hěn hǎo → hén hǎo)",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "你呢",
            lexemeId: "lex-ne",
            syllables: [
              { hanzi: "你", basePinyin: "ni", lexicalTone: 3, prosodicGroup: 4 },
              { hanzi: "呢", basePinyin: "ne", lexicalTone: 0, prosodicGroup: 4 },
            ],
            glossEs: "¿y tú?",
            extractable: true,
          },
          { text: "？", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg1-t3",
        speakerId: "lin",
        audioKey: "dlg1-t3",
        translationEs: "Yo también estoy muy bien. Ella es la profesora.",
        chunks: [
          {
            text: "我也很好",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "也", basePinyin: "ye", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 1 },
            ],
            glossEs: "yo también estoy muy bien",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "她",
            lexemeId: "lex-ta-f",
            syllables: [{ hanzi: "她", basePinyin: "ta", lexicalTone: 1 }],
            glossEs: "ella",
            extractable: true,
          },
          {
            text: "是",
            lexemeId: "lex-shi",
            syllables: [{ hanzi: "是", basePinyin: "shi", lexicalTone: 4 }],
            glossEs: "ser",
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
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg1-t4",
        speakerId: "ana",
        audioKey: "dlg1-t4",
        translationEs: "¡Hola, profesora!",
        chunks: [
          {
            text: "老师",
            lexemeId: "lex-laoshi",
            syllables: [
              { hanzi: "老", basePinyin: "lao", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "师", basePinyin: "shi", lexicalTone: 1, prosodicGroup: 0 },
            ],
            glossEs: "profesora",
            extractable: true,
          },
          {
            text: "好",
            lexemeId: "lex-hao",
            syllables: [{ hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 1 }],
            glossEs: "hola (fórmula cortés)",
            extractable: true,
          },
          { text: "！", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
  {
    id: "dlg-2-cafe",
    titleEs: "2. Pedir en una cafetería",
    situationEs: "Pides té y agua con cortesía usando 请问, 想, 谢谢 y 不客气.",
    levelTag: "Módulo 1 · Supervivencia",
    speakers: [
      { id: "ana", name: "安娜 (Cliente)", voiceId: "zf_xiaobei" },
      { id: "host", name: "服务员 (Barista)", voiceId: "zm_yunjian" },
    ],
    turns: [
      {
        id: "dlg2-t1",
        speakerId: "ana",
        audioKey: "dlg2-t1",
        translationEs: "Disculpe, ¿tienen té?",
        chunks: [
          {
            text: "请问",
            lexemeId: "lex-qingwen",
            syllables: [
              { hanzi: "请", basePinyin: "qing", lexicalTone: 3 },
              { hanzi: "问", basePinyin: "wen", lexicalTone: 4 },
            ],
            glossEs: "disculpe / una pregunta",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "有茶吗",
            syllables: [
              { hanzi: "有", basePinyin: "you", lexicalTone: 3 },
              { hanzi: "茶", basePinyin: "cha", lexicalTone: 2 },
              { hanzi: "吗", basePinyin: "ma", lexicalTone: 0 },
            ],
            glossEs: "¿tienen té?",
            extractable: true,
          },
          { text: "？", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg2-t2",
        speakerId: "host",
        audioKey: "dlg2-t2",
        translationEs: "Sí tenemos. ¿Qué quieres beber?",
        chunks: [
          {
            text: "有",
            syllables: [{ hanzi: "有", basePinyin: "you", lexicalTone: 3 }],
            glossEs: "sí hay",
            extractable: false,
          },
          { text: "。", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "你想喝什么",
            syllables: [
              { hanzi: "你", basePinyin: "ni", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "想", basePinyin: "xiang", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "喝", basePinyin: "he", lexicalTone: 1, prosodicGroup: 1 },
              { hanzi: "什", basePinyin: "shen", lexicalTone: 2, prosodicGroup: 1 },
              { hanzi: "么", basePinyin: "me", lexicalTone: 0, prosodicGroup: 1 },
            ],
            glossEs: "¿qué quieres beber?",
            extractable: true,
          },
          { text: "？", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg2-t3",
        speakerId: "host",
        audioKey: "dlg2-t3",
        translationEs: "¿Tomas café?",
        chunks: [
          {
            text: "你",
            lexemeId: "lex-ni",
            syllables: [{ hanzi: "你", basePinyin: "ni", lexicalTone: 3 }],
            glossEs: "tú",
            extractable: false,
          },
          {
            text: "喝",
            lexemeId: "lex-he",
            syllables: [{ hanzi: "喝", basePinyin: "he", lexicalTone: 1 }],
            glossEs: "beber",
            extractable: true,
          },
          {
            text: "咖啡",
            syllables: [
              { hanzi: "咖", basePinyin: "ka", lexicalTone: 1 },
              { hanzi: "啡", basePinyin: "fei", lexicalTone: 1 },
            ],
            glossEs: "café",
            extractable: true,
          },
          {
            text: "吗",
            lexemeId: "lex-ma-q",
            syllables: [{ hanzi: "吗", basePinyin: "ma", lexicalTone: 0 }],
            glossEs: "partícula pregunta",
            extractable: false,
          },
          { text: "？", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg2-t4",
        speakerId: "ana",
        audioKey: "dlg2-t4",
        translationEs: "No tomo café; quiero té y agua.",
        chunks: [
          {
            text: "我不喝咖啡",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
              { hanzi: "喝", basePinyin: "he", lexicalTone: 1 },
              { hanzi: "咖", basePinyin: "ka", lexicalTone: 1 },
              { hanzi: "啡", basePinyin: "fei", lexicalTone: 1 },
            ],
            glossEs: "no tomo café",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我想喝茶",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "想", basePinyin: "xiang", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "喝", basePinyin: "he", lexicalTone: 1, prosodicGroup: 1 },
              { hanzi: "茶", basePinyin: "cha", lexicalTone: 2, prosodicGroup: 1 },
            ],
            glossEs: "quiero beber té",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "也要水",
            syllables: [
              { hanzi: "也", basePinyin: "ye", lexicalTone: 3 },
              { hanzi: "要", basePinyin: "yao", lexicalTone: 4 },
              { hanzi: "水", basePinyin: "shui", lexicalTone: 3 },
            ],
            glossEs: "también quiero agua",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg2-t5",
        speakerId: "ana",
        audioKey: "dlg2-t5",
        translationEs: "¡Muchas gracias!",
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
          { text: "！", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg2-t6",
        speakerId: "host",
        audioKey: "dlg2-t6",
        translationEs: "¡De nada!",
        chunks: [
          {
            text: "不客气",
            lexemeId: "lex-bukeqi",
            syllables: [
              { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
              { hanzi: "客", basePinyin: "ke", lexicalTone: 4 },
              { hanzi: "气", basePinyin: "qi", lexicalTone: 0 },
            ],
            glossEs: "de nada (sandhi: bú kèqi)",
            extractable: true,
          },
          { text: "！", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
  {
    id: "dlg-3-meal",
    titleEs: "3. Comer juntos",
    situationEs: "Practicas el sandhi de 一 (一个人 yí gè rén / 一起 yì qǐ) al invitar a comer.",
    levelTag: "Módulo 1 · Sandhi de 一",
    speakers: [
      { id: "lin", name: "林明", voiceId: "zm_yunxi" },
      { id: "xiao", name: "小美 (Xiǎoměi)", voiceId: "zf_xiaoxiao" },
    ],
    turns: [
      {
        id: "dlg3-t1",
        speakerId: "lin",
        audioKey: "dlg3-t1",
        translationEs: "¿Hoy comes arroz?",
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
          {
            text: "你",
            lexemeId: "lex-ni",
            syllables: [{ hanzi: "你", basePinyin: "ni", lexicalTone: 3 }],
            glossEs: "tú",
            extractable: false,
          },
          {
            text: "吃",
            lexemeId: "lex-chi",
            syllables: [{ hanzi: "吃", basePinyin: "chi", lexicalTone: 1 }],
            glossEs: "comer",
            extractable: true,
          },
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
          {
            text: "吗",
            lexemeId: "lex-ma-q",
            syllables: [{ hanzi: "吗", basePinyin: "ma", lexicalTone: 0 }],
            glossEs: "partícula pregunta",
            extractable: false,
          },
          { text: "？", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg3-t2",
        speakerId: "xiao",
        audioKey: "dlg3-t2",
        translationEs: "Sí, como arroz.",
        chunks: [
          {
            text: "我吃米饭",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "吃", basePinyin: "chi", lexicalTone: 1 },
              { hanzi: "米", basePinyin: "mi", lexicalTone: 3 },
              { hanzi: "饭", basePinyin: "fan", lexicalTone: 4 },
            ],
            glossEs: "como arroz",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg3-t3",
        speakerId: "lin",
        audioKey: "dlg3-t3",
        translationEs: "¿Comes sola?",
        chunks: [
          {
            text: "一个人",
            lexemeId: "lex-yige",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "个", basePinyin: "ge", lexicalTone: 4 },
              { hanzi: "人", basePinyin: "ren", lexicalTone: 2 },
            ],
            glossEs: "solo/a (sandhi: yí gè rén)",
            extractable: true,
          },
          {
            text: "吃吗",
            syllables: [
              { hanzi: "吃", basePinyin: "chi", lexicalTone: 1 },
              { hanzi: "吗", basePinyin: "ma", lexicalTone: 0 },
            ],
            glossEs: "¿comes?",
            extractable: false,
          },
          { text: "？", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg3-t4",
        speakerId: "xiao",
        audioKey: "dlg3-t4",
        translationEs: "No, comamos juntos.",
        chunks: [
          {
            text: "不",
            lexemeId: "lex-bu",
            syllables: [{ hanzi: "不", basePinyin: "bu", lexicalTone: 4 }],
            glossEs: "no",
            extractable: false,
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
          {
            text: "一起吃",
            syllables: [
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "起", basePinyin: "qi", lexicalTone: 3 },
              { hanzi: "吃", basePinyin: "chi", lexicalTone: 1 },
            ],
            glossEs: "comer juntos (sandhi: yì qǐ chī)",
            extractable: true,
          },
          { text: "！", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
  {
    id: "dlg-4-study",
    titleEs: "4. Estudiar chino y pedir que repitan",
    situationEs: "Frase indispensable de supervivencia real: «no entiendo al oír, por favor repítelo».",
    levelTag: "Módulo 1 · Comunicación real",
    speakers: [
      { id: "teacher", name: "王老师 (Prof. Wang)", voiceId: "zf_xiaoxiao" },
      { id: "ana", name: "安娜", voiceId: "zf_xiaobei" },
    ],
    turns: [
      {
        id: "dlg4-t1",
        speakerId: "teacher",
        audioKey: "dlg4-t1",
        translationEs: "¿Estudias chino?",
        chunks: [
          {
            text: "你",
            lexemeId: "lex-ni",
            syllables: [{ hanzi: "你", basePinyin: "ni", lexicalTone: 3 }],
            glossEs: "tú",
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
            extractable: true,
          },
          {
            text: "中文",
            syllables: [
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "文", basePinyin: "wen", lexicalTone: 2 },
            ],
            glossEs: "idioma chino",
            extractable: true,
          },
          {
            text: "吗",
            lexemeId: "lex-ma-q",
            syllables: [{ hanzi: "吗", basePinyin: "ma", lexicalTone: 0 }],
            glossEs: "pregunta",
            extractable: false,
          },
          { text: "？", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg4-t2",
        speakerId: "ana",
        audioKey: "dlg4-t2",
        translationEs: "Sí, estudio chino. Hablo un poco.",
        chunks: [
          {
            text: "是的",
            lexemeId: "lex-shi",
            syllables: [
              { hanzi: "是", basePinyin: "shi", lexicalTone: 4 },
              { hanzi: "的", basePinyin: "de", lexicalTone: 0 },
            ],
            glossEs: "sí (afirmación natural)",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我学习中文",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
              { hanzi: "习", basePinyin: "xi", lexicalTone: 2 },
              { hanzi: "中", basePinyin: "zhong", lexicalTone: 1 },
              { hanzi: "文", basePinyin: "wen", lexicalTone: 2 },
            ],
            glossEs: "estudio chino",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我说一点",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "说", basePinyin: "shuo", lexicalTone: 1 },
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "点", basePinyin: "dian", lexicalTone: 3 },
            ],
            glossEs: "hablo un poco (yī diǎn → yì diǎn)",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg4-t3",
        speakerId: "teacher",
        audioKey: "dlg4-t3",
        translationEs: "¡Hablas muy bien!",
        chunks: [
          {
            text: "你说得很好",
            syllables: [
              { hanzi: "你", basePinyin: "ni", lexicalTone: 3 },
              { hanzi: "说", basePinyin: "shuo", lexicalTone: 1 },
              { hanzi: "得", basePinyin: "de", lexicalTone: 0 },
              { hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 1 },
              { hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 1 },
            ],
            glossEs: "hablas muy bien",
            extractable: true,
          },
          { text: "！", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg4-t4",
        speakerId: "ana",
        audioKey: "dlg4-t4",
        translationEs: "Gracias, profesora. No entiendo al oír; por favor repítalo una vez más.",
        chunks: [
          {
            text: "谢谢老师",
            syllables: [
              { hanzi: "谢", basePinyin: "xie", lexicalTone: 4 },
              { hanzi: "谢", basePinyin: "xie", lexicalTone: 0 },
              { hanzi: "老", basePinyin: "lao", lexicalTone: 3 },
              { hanzi: "师", basePinyin: "shi", lexicalTone: 1 },
            ],
            glossEs: "gracias profesora",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我听不懂",
            lexemeId: "lex-ting",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "听", basePinyin: "ting", lexicalTone: 1 },
              { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
              { hanzi: "懂", basePinyin: "dong", lexicalTone: 3 },
            ],
            glossEs: "no entiendo (al escuchar)",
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
            glossEs: "por favor repítelo una vez (yī cì → yí cì)",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
    ],
  },
  {
    id: "dlg-5-tomorrow",
    titleEs: "5. Quedar para mañana y despedida",
    situationEs: "Coordinan ir juntos a la escuela mañana y se despiden.",
    levelTag: "Módulo 1 · Planes diarios",
    speakers: [
      { id: "lin", name: "林明", voiceId: "zm_yunxi" },
      { id: "ana", name: "安娜", voiceId: "zf_xiaobei" },
    ],
    turns: [
      {
        id: "dlg5-t1",
        speakerId: "lin",
        audioKey: "dlg5-t1",
        translationEs: "¿Mañana vas a la escuela?",
        chunks: [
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
            text: "你去学校吗",
            lexemeId: "lex-qu",
            syllables: [
              { hanzi: "你", basePinyin: "ni", lexicalTone: 3 },
              { hanzi: "去", basePinyin: "qu", lexicalTone: 4 },
              { hanzi: "学", basePinyin: "xue", lexicalTone: 2 },
              { hanzi: "校", basePinyin: "xiao", lexicalTone: 4 },
              { hanzi: "吗", basePinyin: "ma", lexicalTone: 0 },
            ],
            glossEs: "¿vas a la escuela?",
            extractable: true,
          },
          { text: "？", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg5-t2",
        speakerId: "ana",
        audioKey: "dlg5-t2",
        translationEs: "Sí voy. ¿Y tú?",
        chunks: [
          {
            text: "去",
            lexemeId: "lex-qu",
            syllables: [{ hanzi: "去", basePinyin: "qu", lexicalTone: 4 }],
            glossEs: "sí voy (en chino se repite el verbo)",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "你呢",
            lexemeId: "lex-ne",
            syllables: [
              { hanzi: "你", basePinyin: "ni", lexicalTone: 3 },
              { hanzi: "呢", basePinyin: "ne", lexicalTone: 0 },
            ],
            glossEs: "¿y tú?",
            extractable: true,
          },
          { text: "？", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg5-t3",
        speakerId: "lin",
        audioKey: "dlg5-t3",
        translationEs: "Yo también. Vamos juntos mañana.",
        chunks: [
          {
            text: "我也去",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "也", basePinyin: "ye", lexicalTone: 3, prosodicGroup: 0 },
              { hanzi: "去", basePinyin: "qu", lexicalTone: 4, prosodicGroup: 1 },
            ],
            glossEs: "yo también voy",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "我们明天一起去",
            syllables: [
              { hanzi: "我", basePinyin: "wo", lexicalTone: 3 },
              { hanzi: "们", basePinyin: "men", lexicalTone: 0 },
              { hanzi: "明", basePinyin: "ming", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
              { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
              { hanzi: "起", basePinyin: "qi", lexicalTone: 3 },
              { hanzi: "去", basePinyin: "qu", lexicalTone: 4 },
            ],
            glossEs: "vamos juntos mañana",
            extractable: true,
          },
          { text: "。", syllables: [], glossEs: "fin", extractable: false },
        ],
      },
      {
        id: "dlg5-t4",
        speakerId: "ana",
        audioKey: "dlg5-t4",
        translationEs: "De acuerdo, nos vemos mañana. ¡Hasta luego!",
        chunks: [
          {
            text: "好的",
            lexemeId: "lex-hao",
            syllables: [
              { hanzi: "好", basePinyin: "hao", lexicalTone: 3 },
              { hanzi: "的", basePinyin: "de", lexicalTone: 0 },
            ],
            glossEs: "de acuerdo",
            extractable: true,
          },
          { text: "，", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "明天见",
            syllables: [
              { hanzi: "明", basePinyin: "ming", lexicalTone: 2 },
              { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
              { hanzi: "见", basePinyin: "jian", lexicalTone: 4 },
            ],
            glossEs: "hasta mañana",
            extractable: true,
          },
          { text: "！", syllables: [], glossEs: "pausa", extractable: false },
          {
            text: "再见",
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
];

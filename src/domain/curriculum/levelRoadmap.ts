import type { GrammarPattern, QuickReadingPassage } from "../../data/module1-patterns";
import type {
  ActiveModuleFocus,
  ComponentEntry,
  ExtractedChunkRecord,
  LexemeEntry,
  MicroDialogue,
  PatternAttemptRecord,
  StudyModuleNumber,
} from "../../data/schemas";
import { getItemFadingLevel } from "../metrics/learningMetrics";
import {
  ALL_TONE_PAIR_KEYS,
  computeToneConfusionSummary,
  generateTonePairChoices,
  makeTonePairKey,
  parseTonePairKey,
  type FirstTone,
  type SecondTone,
  type TonePairKey,
  type ToneTrialRecord,
} from "../phonology/tonePairs";
import {
  getToneLabelEs,
  hasActiveSandhi,
  resolveToneSandhi,
  type SyllableInput,
  type ToneNumber,
} from "../phonology/toneSandhi";
import type { SrsCardRecord } from "../srs/scheduler";

export type { ActiveModuleFocus, StudyModuleNumber };

export type BasicLevelId = 0 | 1 | 2 | 3 | 4 | 5;

export type BasicLevelStatus = "mastered" | "in_progress" | "ready" | "upcoming";

export type GrammarPatternLike = GrammarPattern & {
  moduleNumber?: StudyModuleNumber;
};

export type QuickReadingLike = QuickReadingPassage & {
  moduleNumber?: StudyModuleNumber;
};

export interface BasicLevelDefinition {
  id: BasicLevelId;
  code: `M${BasicLevelId}`;
  shortLabelEs: string;
  titleEs: string;
  subtitleEs: string;
  cefrTag: string;
  hskTag: string;
  estimatedDaysRange: string;
  estimatedDaysMin: number;
  estimatedDaysMax: number;
  dailyPaceEs: string;
  cognitiveFocusEs: string;
  canDoOutcomesEs: readonly string[];
  masteryCriteriaEs: readonly string[];
  primaryRoute: "tones" | "characters" | "srs" | "dialogues";
  keyPillarsEs: readonly string[];
}

export interface BasicLevelProgress {
  level: BasicLevelDefinition;
  status: BasicLevelStatus;
  isRecommendedNext: boolean;
  overallPercent: number; // 0..100

  componentsTotal: number;
  componentsActive: number;
  lexemesTotal: number;
  lexemesActive: number;
  lexemesStabilized: number;
  pinyinIndependentCount: number;
  pinyinIndependentPercent: number;
  pureHanziCount: number;
  dialoguesTotal: number;
  quickReadingsTotal: number;
  extractedChunksCount: number;
  patternsTotal: number;
  patternsMastered: number;

  tonePairsTested: number;
  tonePairsTotal: number;
  toneAccuracyPercent: number | null;
  sandhiTrialsCount: number;

  progressSummaryEs: string;
  nextActionLabelEs: string;
}

export interface OverallBasicRoadmapSummary {
  totalModules: number;
  masteredModulesCount: number;
  inProgressModulesCount: number;
  overallPercent: number;
  recommendedLevel: BasicLevelProgress | null;
  totalComponents: number;
  activeComponents: number;
  totalLexemes: number;
  activeLexemes: number;
  stabilizedLexemes: number;
  totalDialogues: number;
  totalQuickReadings: number;
  totalPatterns: number;
  masteredPatterns: number;
}

export interface ComputeBasicLevelsProgressParams {
  cards: readonly SrsCardRecord[];
  toneTrials: readonly ToneTrialRecord[];
  patternAttempts: readonly PatternAttemptRecord[];
  extractedChunks: readonly ExtractedChunkRecord[];
  components: readonly ComponentEntry[];
  lexemes: readonly LexemeEntry[];
  dialogues: readonly MicroDialogue[];
  quickReadings: readonly QuickReadingLike[];
  patterns: readonly GrammarPatternLike[];
}

export type CheckpointQuestionKind =
  | "tone_sandhi"
  | "hanzi_meaning"
  | "pattern_structure"
  | "contextual_cloze";

export type CheckpointSkillAxis = "tones" | "hanzi" | "patterns" | "context";

export interface CheckpointOption {
  id: string;
  label: string;
  sublabel?: string;
}

export interface LevelCheckpointQuestion {
  id: string;
  moduleNumber: StudyModuleNumber;
  kind: CheckpointQuestionKind;
  skillAxis: CheckpointSkillAxis;
  skillLabelEs: string;
  promptEs: string;
  hanziStimulus?: string;
  hintEs?: string;
  audioKey?: string;
  syllables?: readonly SyllableInput[];
  options: readonly CheckpointOption[];
  correctOptionId: string;
  explanationEs: string;
}

export interface BuildLevelCheckpointParams {
  moduleNumber: StudyModuleNumber;
  lexemes: readonly LexemeEntry[];
  patterns: readonly GrammarPatternLike[];
  seed?: number;
}

export interface CheckpointSkillBreakdown {
  skillAxis: CheckpointSkillAxis;
  skillLabelEs: string;
  correct: number;
  total: number;
}

export interface CheckpointEvaluation {
  totalQuestions: number;
  correctCount: number;
  accuracyPercent: number;
  bySkill: CheckpointSkillBreakdown[];
  diagnosticSummaryEs: string;
  recommendedNextStepEs: string;
}

export const BASIC_LEVELS: readonly BasicLevelDefinition[] = [
  {
    id: 0,
    code: "M0",
    shortLabelEs: "Módulo 0",
    titleEs: "Cimientos Auditivos y Pinyin",
    subtitleEs: "5 tonos, 20 pares tonales HVPT, Tone Sandhi y fonética español-L1",
    cefrTag: "Nivel 0 · Pre-A1",
    hskTag: "Base Fonológica HSK 3.0",
    estimatedDaysRange: "7–10 días",
    estimatedDaysMin: 7,
    estimatedDaysMax: 10,
    dailyPaceEs: "35 min/día + 5 min nocturno",
    cognitiveFocusEs:
      "Recalibración auditiva de F₀ mediante HVPT multivoz (20 pares tonales), desacoplamiento del acento léxico español, aspiración VOT (b/p, d/t, g/k) y automatización temprana de Tone Sandhi (T3+T3, 不, 一).",
    canDoOutcomesEs: [
      "Distinguir los 5 tonos (incluido el medio tono 3 [21]) en palabras disilábicas con 4 voces nativas.",
      "Reconocer y producir las 3 reglas obligatorias de Tone Sandhi (你好, 不是, 一个/一天).",
      "Diferenciar contrastes críticos para hispanohablantes: aspiración VOT, retroflejas vs. palatales y vocal ü.",
      "Consultar la tabla Pinyin como apoyo temporal sin leer letras latinas con fonética española.",
    ],
    masteryCriteriaEs: [
      "Al menos 12 de los 20 pares tonales evaluados en el Laboratorio HVPT.",
      "Precisión tonal global ≥ 80% y al menos 6 ensayos de Tone Sandhi completados.",
    ],
    primaryRoute: "tones",
    keyPillarsEs: [
      "5 tonos y medio tono 3",
      "20 pares HVPT multivoz",
      "Tone Sandhi (T3+T3, 不, 一)",
      "10 pares mínimos español-L1",
    ],
  },
  {
    id: 1,
    code: "M1",
    shortLabelEs: "Módulo 1",
    titleEs: "Supervivencia Inmediata",
    subtitleEs: "Saludos, cortesía, bebidas, estudio y 18 componentes base",
    cefrTag: "Básico I · A1 inicial",
    hskTag: "HSK 3.0 Nivel 1 (núcleo)",
    estimatedDaysRange: "14–21 días",
    estimatedDaysMin: 14,
    estimatedDaysMax: 21,
    dailyPaceEs: "35 min/día + 5 min nocturno",
    cognitiveFocusEs:
      "Chunking ortográfico inicial en la VWFA con 18 radicales de máxima productividad, primeras tarjetas audio-first en FSRS-6 y desvanecimiento temprano del pinyin en las 41 palabras más frecuentes del habla real.",
    canDoOutcomesEs: [
      "Saludarte, presentarte, pedir bebidas o comida y pedir aclaraciones (我听不懂).",
      "Construir afirmaciones (是 / 很), negaciones (不) y preguntas sí/no (吗) sin traducir del español.",
      "Descomponer 41 lexemas de supervivencia a partir de 18 componentes reutilizables (人, 口, 女, 木, 水, 言…).",
      "Comprender 5 microdiálogos y 3 lecturas calibradas desvaneciendo las letras latinas.",
    ],
    masteryCriteriaEs: [
      "≥ 75% de los 41 lexemas de M1 estabilizados en FSRS-6 (estabilidad ≥ 3 días).",
      "≥ 50% de los lexemas activos de M1 sin letras latinas (Fading Nivel 1 o 2).",
      "≥ 60% de los 6 patrones gramaticales de M1 consolidados (≥ 70% dominio).",
    ],
    primaryRoute: "srs",
    keyPillarsEs: [
      "18 componentes VWFA",
      "41 lexemas de supervivencia",
      "5 microdiálogos + 3 lecturas",
      "6 patrones (是, 很, 吗, 不, 想/要, 个)",
    ],
  },
  {
    id: 2,
    code: "M2",
    shortLabelEs: "Módulo 2",
    titleEs: "Tiempo, Números y Vida Diaria",
    subtitleEs: "Ubicación con 在, posesión con 的, compras simples y hogar",
    cefrTag: "Básico II · A1",
    hskTag: "HSK 3.0 Nivel 1",
    estimatedDaysRange: "10–14 días",
    estimatedDaysMin: 10,
    estimatedDaysMax: 14,
    dailyPaceEs: "35 min/día + 5 min nocturno",
    cognitiveFocusEs:
      "Inversión natural del orden sintáctico frente al español (Tiempo + 在 Lugar + Verbo; Modificador + 的 + Sustantivo) e integración de 6 componentes nuevos (土, 田, 目, 山, 耳, 车) en la red léxica.",
    canDoOutcomesEs: [
      "Ubicar personas y acciones con orden mandarín natural (我在家看书) sin calcar el orden español.",
      "Expresar posesión, gustos (喜欢) y cantidades iniciales (一, 二, 三, 几) en compras cotidianas.",
      "Comprender 2 microdiálogos de mercado y horarios más 1 lectura comprensible i+1.",
      "Consolidar lectura sin pinyin combinando vocabulario de M1 y M2.",
    ],
    masteryCriteriaEs: [
      "≥ 75% de los 19 lexemas de M2 estabilizados en FSRS-6 (estabilidad ≥ 3 días).",
      "≥ 50% de los lexemas activos de M2 sin letras latinas (Fading Nivel 1 o 2).",
      "Patrones 在 + lugar y Modificador + 的 consolidados (≥ 70% dominio).",
    ],
    primaryRoute: "srs",
    keyPillarsEs: [
      "6 componentes (土, 田, 目, 山, 耳, 车)",
      "19 lexemas de tiempo y hogar",
      "2 microdiálogos + 1 lectura",
      "2 patrones (在 + lugar, Modificador + 的)",
    ],
  },
  {
    id: 3,
    code: "M3",
    shortLabelEs: "Módulo 3",
    titleEs: "Familia, Números 4–10 y Rutina",
    subtitleEs: "Parentesco, reloj completo, días de la semana y negación 没有",
    cefrTag: "Básico III · A1+",
    hskTag: "HSK 3.0 Nivel 1 completo",
    estimatedDaysRange: "14–20 días",
    estimatedDaysMin: 14,
    estimatedDaysMax: 20,
    dailyPaceEs: "35 min/día + 5 min nocturno",
    cognitiveFocusEs:
      "Automatización del sistema numérico 1–10 y horarios exactos (X点X分钟), precisión del tono neutro en parentesco (爸爸, 哥哥, 妹妹) y separación limpia entre 不 y 没有.",
    canDoOutcomesEs: [
      "Presentar a tu familia (爸爸, 哥哥, 姐姐, 弟弟, 妹妹, 儿子, 女儿) y hablar de su ocupación.",
      "Decir la hora exacta, días de la semana (星期) y describir tu rutina diaria (起床, 工作, 休息, 睡觉).",
      "Negar posesión y acciones pasadas correctamente con 没有 (evitando el error *不有).",
      "Incorporar 6 componentes productivos de movimiento, ropa y esfuerzo (金, 雨, 走, 足, 衣, 力).",
    ],
    masteryCriteriaEs: [
      "≥ 75% de los 25 lexemas de M3 estabilizados en FSRS-6 (estabilidad ≥ 3 días).",
      "≥ 50% de los lexemas activos de M3 sin letras latinas (Fading Nivel 1 o 2).",
      "Patrones 没有 y S + Hora (X点) + Verbo consolidados (≥ 70% dominio).",
    ],
    primaryRoute: "srs",
    keyPillarsEs: [
      "6 componentes (金, 雨, 走, 足, 衣, 力)",
      "25 lexemas de familia, 4–10 y rutina",
      "2 microdiálogos + 2 lecturas",
      "2 patrones (没有, S + Hora + Verbo)",
    ],
  },
  {
    id: 4,
    code: "M4",
    shortLabelEs: "Módulo 4",
    titleEs: "Ciudad, Transporte, Compras y Clima",
    subtitleEs: "Desplazarse (坐地铁), negociar precios (多少钱) y describir el clima",
    cefrTag: "Básico IV · A2 inicial",
    hskTag: "HSK 3.0 Nivel 1–2",
    estimatedDaysRange: "14–21 días",
    estimatedDaysMin: 14,
    estimatedDaysMax: 21,
    dailyPaceEs: "35 min/día + 5 min nocturno",
    cognitiveFocusEs:
      "Comprensión pragmática en movilidad urbana y compras: preguntas de modo con 怎么, verbos seriales de transporte (坐 + medio + 去) y exclamaciones naturales con 太 + Adjetivo + 了.",
    canDoOutcomesEs: [
      "Preguntar cómo llegar a lugares clave (医院, 商店, 饭馆) y elegir transporte (地铁, 汽车, 火车, 飞机).",
      "Preguntar precios (多少钱), valorar si algo es caro o barato (贵/便宜) y manejar moneda (块, 钱).",
      "Comentar el clima (天气, 冷, 热, 下雨, 风) y expresar exceso o comodidad con 太…了.",
      "Integrar 6 componentes urbanos, comerciales y climáticos (王, 贝, 广, 气, 风, 竹).",
    ],
    masteryCriteriaEs: [
      "≥ 75% de los 25 lexemas de M4 estabilizados en FSRS-6 (estabilidad ≥ 3 días).",
      "≥ 50% de los lexemas activos de M4 sin letras latinas (Fading Nivel 1 o 2).",
      "Patrones 怎么/坐+transporte y 太+Adj+了 consolidados (≥ 70% dominio).",
    ],
    primaryRoute: "srs",
    keyPillarsEs: [
      "6 componentes (王, 贝, 广, 气, 风, 竹)",
      "25 lexemas de ciudad, precios y clima",
      "2 microdiálogos + 2 lecturas",
      "2 patrones (怎么/坐, 太+Adj+了)",
    ],
  },
  {
    id: 5,
    code: "M5",
    shortLabelEs: "Módulo 5",
    titleEs: "Experiencias, Pasado y Conversación A2",
    subtitleEs: "Aspecto 了/过, modalidad 会/能/可以, conectores 因为…所以 y comparaciones 比",
    cefrTag: "Básico V · A2 completo",
    hskTag: "HSK 3.0 Nivel 2 (cierre Básico)",
    estimatedDaysRange: "18–25 días",
    estimatedDaysMin: 18,
    estimatedDaysMax: 25,
    dailyPaceEs: "35 min/día + 5 min nocturno",
    cognitiveFocusEs:
      "Salto de frases aisladas a conversación A2 conectada: aspecto completado (了) frente a experiencia vivida (过), verbos modales (会/能/可以), cohesión causal/adversativa (因为…所以, 但是) y comparación con 比.",
    canDoOutcomesEs: [
      "Distinguir habilidad aprendida (会), capacidad práctica (能) y permiso (可以) con naturalidad.",
      "Relatar acciones completadas (已经…了) y experiencias pasadas (去过中国, 旅游).",
      "Enlazar argumentos, causas y opiniones (因为…所以, 但是, 觉得, 希望) en diálogos reales.",
      "Formar comparaciones con 比 sin añadir 很 y leer microhistorias A2 en Hanzi puro.",
    ],
    masteryCriteriaEs: [
      "≥ 75% de los 25 lexemas de M5 estabilizados en FSRS-6 (estabilidad ≥ 3 días).",
      "≥ 50% de los lexemas activos de M5 sin letras latinas (Fading Nivel 1 o 2).",
      "≥ 60% de los 4 patrones A2 (会/可以, 了/过, 因为…所以, 比) consolidados.",
    ],
    primaryRoute: "dialogues",
    keyPillarsEs: [
      "6 componentes (禾, 虫, 鸟, 页, 欠, 见)",
      "25 lexemas A2 de discurso y ocio",
      "2 microdiálogos + 2 lecturas A2",
      "4 patrones (会/可以, 了/过, 因为…所以, 比)",
    ],
  },
] as const;

const LEGACY_MODULE2_COMPONENT_IDS = new Set([
  "comp-tu",
  "comp-tian",
  "comp-mu-eye",
  "comp-shan",
  "comp-er",
  "comp-che",
]);

const LEGACY_MODULE2_PATTERN_IDS = new Set(["pat-zai", "pat-de"]);

const LEGACY_MODULE2_READING_IDS = new Set(["qr-weekend-home"]);

function extractModuleFromText(text: string): StudyModuleNumber | null {
  const match = /M[oó]dulo\s+([1-5])/i.exec(text);
  if (!match?.[1]) return null;
  const parsed = Number(match[1]);
  if (parsed >= 1 && parsed <= 5) {
    return parsed as StudyModuleNumber;
  }
  return null;
}

export function getComponentModuleNumber(component: ComponentEntry): StudyModuleNumber {
  if (component.moduleNumber) return component.moduleNumber;
  if (LEGACY_MODULE2_COMPONENT_IDS.has(component.id)) return 2;
  return 1;
}

export function getLexemeModuleNumber(lexeme: LexemeEntry): StudyModuleNumber {
  return lexeme.moduleNumber ?? 1;
}

export function getDialogueModuleNumber(dialogue: MicroDialogue): StudyModuleNumber {
  if (dialogue.moduleNumber) return dialogue.moduleNumber;
  return extractModuleFromText(dialogue.levelTag) ?? 1;
}

export function getPatternModuleNumber(pattern: GrammarPatternLike): StudyModuleNumber {
  if (pattern.moduleNumber) return pattern.moduleNumber;
  if (LEGACY_MODULE2_PATTERN_IDS.has(pattern.id)) return 2;
  return (
    extractModuleFromText(pattern.titleEs) ??
    extractModuleFromText(pattern.levelTag) ??
    1
  );
}

export function getQuickReadingModuleNumber(reading: QuickReadingLike): StudyModuleNumber {
  if (reading.moduleNumber) return reading.moduleNumber;
  if (LEGACY_MODULE2_READING_IDS.has(reading.id)) return 2;
  return (
    extractModuleFromText(reading.topicEs) ??
    extractModuleFromText(reading.titleEs) ??
    1
  );
}

function computePatternMasteryPercent(attempts: readonly PatternAttemptRecord[]): number {
  const recent = attempts.slice(-6);
  const total = recent.length;
  if (total === 0) return 0;
  const correct = recent.filter((a) => a.correct).length;
  const confidenceWeight = Math.min(1, total / 3);
  return Math.round((correct / total) * confidenceWeight * 100);
}

export function computeBasicLevelsProgress(
  params: ComputeBasicLevelsProgressParams,
): BasicLevelProgress[] {
  const {
    cards,
    toneTrials,
    patternAttempts,
    extractedChunks,
    components,
    lexemes,
    dialogues,
    quickReadings,
    patterns,
  } = params;

  // Index cards by itemId for O(1) lookups
  const cardsByItemId = new Map<string, SrsCardRecord[]>();
  for (const card of cards) {
    const list = cardsByItemId.get(card.itemId);
    if (list) list.push(card);
    else cardsByItemId.set(card.itemId, [card]);
  }

  // Index pattern attempts by patternId
  const attemptsByPatternId = new Map<string, PatternAttemptRecord[]>();
  for (const att of patternAttempts) {
    const list = attemptsByPatternId.get(att.patternId);
    if (list) list.push(att);
    else attemptsByPatternId.set(att.patternId, [att]);
  }

  // --- M0: Phonetics & Tones ---
  const toneSummary = computeToneConfusionSummary(toneTrials);
  const tonePairsTotal = ALL_TONE_PAIR_KEYS.length;
  const tonePairsTested = Object.values(toneSummary.pairStats).filter(
    (s) => s.attempts > 0,
  ).length;
  const toneAccuracy = toneSummary.overallAccuracy;
  const toneAccuracyPercent =
    toneAccuracy !== null ? Math.round(toneAccuracy * 100) : null;
  const sandhiTrialsCount = toneTrials.filter((t) => t.isSandhi).length;

  const m0OverallPercent =
    toneTrials.length === 0
      ? 0
      : Math.min(
          100,
          Math.round(
            (tonePairsTested / tonePairsTotal) * 45 +
              (toneAccuracy ?? 0) * 35 +
              Math.min(1, sandhiTrialsCount / 6) * 20,
          ),
        );

  const m0Mastered =
    tonePairsTested >= 12 && (toneAccuracy ?? 0) >= 0.8 && sandhiTrialsCount >= 6;
  const m0HasActivity = toneTrials.length > 0;
  const m0Status: BasicLevelStatus = m0Mastered
    ? "mastered"
    : m0HasActivity
      ? "in_progress"
      : "ready";

  const m0SummaryEs =
    toneTrials.length === 0
      ? "Empieza calibrando tu oído con los 20 pares tonales HVPT."
      : `${tonePairsTested}/${tonePairsTotal} pares evaluados · ${toneAccuracyPercent ?? 0}% acierto · ${sandhiTrialsCount} ensayos sandhi`;

  const m0NextActionEs = m0Mastered
    ? "Mantener precisión tonal y sandhi"
    : m0HasActivity
      ? "Continuar Laboratorio de Tonos"
      : "Iniciar Laboratorio de Tonos";

  const results: BasicLevelProgress[] = [
    {
      level: BASIC_LEVELS[0]!,
      status: m0Status,
      isRecommendedNext: false,
      overallPercent: m0OverallPercent,
      componentsTotal: 0,
      componentsActive: 0,
      lexemesTotal: 0,
      lexemesActive: 0,
      lexemesStabilized: 0,
      pinyinIndependentCount: 0,
      pinyinIndependentPercent: 0,
      pureHanziCount: 0,
      dialoguesTotal: 0,
      quickReadingsTotal: 0,
      extractedChunksCount: 0,
      patternsTotal: 0,
      patternsMastered: 0,
      tonePairsTested,
      tonePairsTotal,
      toneAccuracyPercent,
      sandhiTrialsCount,
      progressSummaryEs: m0SummaryEs,
      nextActionLabelEs: m0NextActionEs,
    },
  ];

  // --- M1..M5: Structured Study Modules ---
  const studyModules: readonly StudyModuleNumber[] = [1, 2, 3, 4, 5];

  for (const modNum of studyModules) {
    const levelDef = BASIC_LEVELS[modNum]!;
    const modComponents = components.filter((c) => getComponentModuleNumber(c) === modNum);
    const modLexemes = lexemes.filter((l) => getLexemeModuleNumber(l) === modNum);
    const modDialogues = dialogues.filter((d) => getDialogueModuleNumber(d) === modNum);
    const modQuickReadings = quickReadings.filter(
      (q) => getQuickReadingModuleNumber(q) === modNum,
    );
    const modPatterns = patterns.filter((p) => getPatternModuleNumber(p) === modNum);

    const modDialogueIds = new Set(modDialogues.map((d) => d.id));
    const extractedChunksCount = extractedChunks.filter((c) =>
      modDialogueIds.has(c.dialogueId),
    ).length;

    let componentsActive = 0;
    for (const comp of modComponents) {
      const compCards = cardsByItemId.get(comp.id) ?? [];
      if (compCards.some((c) => c.reps > 0)) {
        componentsActive += 1;
      }
    }

    let lexemesActive = 0;
    let lexemesStabilized = 0;
    let pinyinIndependentCount = 0;
    let pureHanziCount = 0;

    for (const lex of modLexemes) {
      const lexCards = cardsByItemId.get(lex.id) ?? [];
      const isActive = lexCards.some((c) => c.reps > 0);
      const isStabilized = lexCards.some((c) => c.reps > 0 && c.stability >= 3);
      if (isActive) {
        lexemesActive += 1;
        const fading = getItemFadingLevel(lex.id, lexCards);
        if (fading >= 1) pinyinIndependentCount += 1;
        if (fading === 2) pureHanziCount += 1;
      }
      if (isStabilized) {
        lexemesStabilized += 1;
      }
    }

    const lexemesTotal = modLexemes.length;
    const pinyinIndependentPercent =
      lexemesActive > 0 ? Math.round((pinyinIndependentCount / lexemesActive) * 100) : 0;

    let patternsMastered = 0;
    let patternsAttempted = 0;
    let patternMasterySum = 0;
    for (const pat of modPatterns) {
      const patAttempts = attemptsByPatternId.get(pat.id) ?? [];
      if (patAttempts.length > 0) patternsAttempted += 1;
      const pct = computePatternMasteryPercent(patAttempts);
      patternMasterySum += pct;
      if (pct >= 70) patternsMastered += 1;
    }

    const patternsTotal = modPatterns.length;
    const avgPatternMastery = patternsTotal > 0 ? patternMasterySum / patternsTotal : 0;

    const activeWeight = lexemesTotal > 0 ? (lexemesActive / lexemesTotal) * 25 : 0;
    const stabilizedWeight = lexemesTotal > 0 ? (lexemesStabilized / lexemesTotal) * 35 : 0;
    const fadingWeight =
      lexemesTotal > 0 ? (pinyinIndependentCount / lexemesTotal) * 20 : 0;
    const patternWeight = patternsTotal > 0 ? (avgPatternMastery / 100) * 20 : 0;

    const overallPercent = Math.min(
      100,
      Math.round(activeWeight + stabilizedWeight + fadingWeight + patternWeight),
    );

    const isMastered =
      lexemesTotal > 0 &&
      lexemesStabilized / lexemesTotal >= 0.75 &&
      lexemesActive > 0 &&
      pinyinIndependentCount / lexemesActive >= 0.5 &&
      (patternsTotal === 0 || patternsMastered / patternsTotal >= 0.6);

    const hasActivity =
      lexemesActive > 0 ||
      componentsActive > 0 ||
      patternsAttempted > 0 ||
      extractedChunksCount > 0;

    const prevStatus = results[modNum - 1]?.status ?? "upcoming";
    let status: BasicLevelStatus;
    if (isMastered) {
      status = "mastered";
    } else if (hasActivity) {
      status = "in_progress";
    } else if (prevStatus === "mastered" || (modNum === 1 && prevStatus === "in_progress")) {
      // M1 becomes ready as soon as M0 has started (parallel ear + survival loop)
      status = "ready";
    } else {
      status = "upcoming";
    }

    const progressSummaryEs =
      !hasActivity
        ? `${lexemesTotal} lexemas · ${modComponents.length} componentes · ${patternsTotal} patrones`
        : `${lexemesStabilized}/${lexemesTotal} estables · ${pinyinIndependentPercent}% sin pinyin · ${patternsMastered}/${patternsTotal} patrones`;

    const nextActionLabelEs = isMastered
      ? "Repasar o hacer chequeo de nivel"
      : hasActivity
        ? `Continuar Módulo ${modNum}`
        : status === "ready"
          ? `Empezar Módulo ${modNum}`
          : `Explorar Módulo ${modNum}`;

    results.push({
      level: levelDef,
      status,
      isRecommendedNext: false,
      overallPercent,
      componentsTotal: modComponents.length,
      componentsActive,
      lexemesTotal,
      lexemesActive,
      lexemesStabilized,
      pinyinIndependentCount,
      pinyinIndependentPercent,
      pureHanziCount,
      dialoguesTotal: modDialogues.length,
      quickReadingsTotal: modQuickReadings.length,
      extractedChunksCount,
      patternsTotal,
      patternsMastered,
      tonePairsTested: 0,
      tonePairsTotal: 0,
      toneAccuracyPercent: null,
      sandhiTrialsCount: 0,
      progressSummaryEs,
      nextActionLabelEs,
    });
  }

  // Highlight the first non-mastered module as the calm recommended next step
  const firstPending = results.find((entry) => entry.status !== "mastered");
  if (firstPending) {
    firstPending.isRecommendedNext = true;
  }

  return results;
}

export function computeOverallBasicRoadmapSummary(
  levels: readonly BasicLevelProgress[],
): OverallBasicRoadmapSummary {
  const totalModules = levels.length;
  const masteredModulesCount = levels.filter((l) => l.status === "mastered").length;
  const inProgressModulesCount = levels.filter((l) => l.status === "in_progress").length;
  const overallPercent =
    totalModules > 0
      ? Math.round(levels.reduce((sum, l) => sum + l.overallPercent, 0) / totalModules)
      : 0;
  const recommendedLevel = levels.find((l) => l.isRecommendedNext) ?? null;

  let totalComponents = 0;
  let activeComponents = 0;
  let totalLexemes = 0;
  let activeLexemes = 0;
  let stabilizedLexemes = 0;
  let totalDialogues = 0;
  let totalQuickReadings = 0;
  let totalPatterns = 0;
  let masteredPatterns = 0;

  for (const item of levels) {
    totalComponents += item.componentsTotal;
    activeComponents += item.componentsActive;
    totalLexemes += item.lexemesTotal;
    activeLexemes += item.lexemesActive;
    stabilizedLexemes += item.lexemesStabilized;
    totalDialogues += item.dialoguesTotal;
    totalQuickReadings += item.quickReadingsTotal;
    totalPatterns += item.patternsTotal;
    masteredPatterns += item.patternsMastered;
  }

  return {
    totalModules,
    masteredModulesCount,
    inProgressModulesCount,
    overallPercent,
    recommendedLevel,
    totalComponents,
    activeComponents,
    totalLexemes,
    activeLexemes,
    stabilizedLexemes,
    totalDialogues,
    totalQuickReadings,
    totalPatterns,
    masteredPatterns,
  };
}

// ============================================================================
// Deterministic 5-question Multimodal Level Checkpoint Generator (100% offline)
// ============================================================================

function createSeededRng(seedInput: number): () => number {
  let state = (seedInput >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicShuffle<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

function shortToneNameEs(tone: ToneNumber): string {
  switch (tone) {
    case 1:
      return "T1 alto";
    case 2:
      return "T2 ascendente";
    case 3:
      return "T3 bajo";
    case 4:
      return "T4 descendente";
    case 0:
      return "T0 neutro";
  }
}

function formatTonePairOption(pair: TonePairKey): CheckpointOption {
  const [t1, t2] = parseTonePairKey(pair);
  return {
    id: `pair:${pair}`,
    label: `T${t1} + T${t2}`,
    sublabel: `${shortToneNameEs(t1)} · ${shortToneNameEs(t2)}`,
  };
}

function buildToneSandhiQuestion(
  moduleNumber: StudyModuleNumber,
  modLexemes: readonly LexemeEntry[],
  allLexemes: readonly LexemeEntry[],
  rng: () => number,
): { question: LevelCheckpointQuestion; usedLexemeId: string | null } {
  const pool = modLexemes.length > 0 ? modLexemes : allLexemes;
  const disyllabic = pool.filter((l) => l.syllables.length >= 2);
  const sandhiCandidates = disyllabic.filter((l) =>
    hasActiveSandhi(resolveToneSandhi(l.syllables)),
  );

  const chosen =
    sandhiCandidates.length > 0
      ? sandhiCandidates[Math.floor(rng() * sandhiCandidates.length)]!
      : disyllabic.length > 0
        ? disyllabic[Math.floor(rng() * disyllabic.length)]!
        : pool[0];

  if (!chosen) {
    // Defensive fallback if called with empty array
    const fallbackPair: TonePairKey = "2-3";
    const choices = generateTonePairChoices(fallbackPair, rng);
    return {
      usedLexemeId: null,
      question: {
        id: `chk-m${moduleNumber}-q1-tone`,
        moduleNumber,
        kind: "tone_sandhi",
        skillAxis: "tones",
        skillLabelEs: "Oído tonal y Sandhi",
        promptEs: "¿Cómo se pronuncia el doble tercer tono en habla real (p. ej. 你好)?",
        hanziStimulus: "你好",
        options: choices.map(formatTonePairOption),
        correctOptionId: `pair:${fallbackPair}`,
        explanationEs: "Por sandhi de doble tercer tono, T3 + T3 se pronuncia T2 + T3 (ní hǎo).",
      },
    };
  }

  const resolved = resolveToneSandhi(chosen.syllables);
  const sandhiActive = hasActiveSandhi(resolved);

  if (resolved.length >= 2 && resolved[0]!.surfaceTone >= 1) {
    const s1 = resolved[0]!.surfaceTone as FirstTone;
    const s2 = resolved[1]!.surfaceTone as SecondTone;
    const expectedPair = makeTonePairKey(s1, s2);
    const lexicalT1 = resolved[0]!.lexicalTone;
    const lexicalT2 = resolved[1]!.lexicalTone;
    const lexicalPair =
      lexicalT1 >= 1 ? makeTonePairKey(lexicalT1 as FirstTone, lexicalT2 as SecondTone) : null;

    let choices = generateTonePairChoices(expectedPair, rng);
    // Ensure lexical pair is included as a cognitive distractor when sandhi transforms the tones
    if (sandhiActive && lexicalPair && lexicalPair !== expectedPair && !choices.includes(lexicalPair)) {
      const distractors = choices.filter((c) => c !== expectedPair).slice(0, 2);
      choices = deterministicShuffle([expectedPair, lexicalPair, ...distractors], rng);
    }

    const surfacePinyin = resolved.map((s) => s.surfacePinyin).join(" ");
    const lexicalPinyin = resolved.map((s) => s.lexicalPinyin).join(" ");
    const sandhiNote = resolved.find((s) => s.explanationEs)?.explanationEs;

    const promptEs = sandhiActive
      ? "Escucha y aplica Tone Sandhi: ¿con qué par tonal real se pronuncia esta palabra?"
      : "Escucha o lee sin pinyin: ¿qué par tonal corresponde a las dos primeras sílabas?";

    const explanationEs = sandhiActive
      ? `${chosen.hanzi} («${chosen.meaningEs}»): léxicamente ${lexicalPinyin}, pero se pronuncia ${surfacePinyin} (T${s1} + T${s2}).${sandhiNote ? ` ${sandhiNote}` : ""}`
      : `${chosen.hanzi} («${chosen.meaningEs}») se pronuncia ${surfacePinyin} (T${s1} + T${s2}).`;

    return {
      usedLexemeId: chosen.id,
      question: {
        id: `chk-m${moduleNumber}-q1-tone`,
        moduleNumber,
        kind: "tone_sandhi",
        skillAxis: "tones",
        skillLabelEs: "Oído tonal y Sandhi",
        promptEs,
        hanziStimulus: chosen.hanzi,
        hintEs: `Significado: «${chosen.meaningEs}»`,
        audioKey: chosen.audioKey,
        syllables: chosen.syllables,
        options: choices.map(formatTonePairOption),
        correctOptionId: `pair:${expectedPair}`,
        explanationEs,
      },
    };
  }

  // Monosyllabic fallback
  const first = resolved[0]!;
  const targetTone = first.surfaceTone;
  const tonePool: ToneNumber[] = targetTone === 0 ? [0, 1, 2, 3] : [1, 2, 3, 4];
  const shuffledTones = deterministicShuffle(tonePool, rng);

  return {
    usedLexemeId: chosen.id,
    question: {
      id: `chk-m${moduleNumber}-q1-tone`,
      moduleNumber,
      kind: "tone_sandhi",
      skillAxis: "tones",
      skillLabelEs: "Oído tonal y Sandhi",
      promptEs: "Escucha o recuerda el contorno: ¿qué tono tiene este carácter?",
      hanziStimulus: chosen.hanzi,
      hintEs: `Significado: «${chosen.meaningEs}»`,
      audioKey: chosen.audioKey,
      syllables: chosen.syllables,
      options: shuffledTones.map((t) => ({
        id: `tone:${t}`,
        label: getToneLabelEs(t),
      })),
      correctOptionId: `tone:${targetTone}`,
      explanationEs: `${chosen.hanzi} («${chosen.meaningEs}») se pronuncia ${first.surfacePinyin} (${getToneLabelEs(targetTone)}).`,
    },
  };
}

function buildHanziMeaningQuestion(
  questionNumber: 2 | 3,
  moduleNumber: StudyModuleNumber,
  target: LexemeEntry,
  modLexemes: readonly LexemeEntry[],
  allLexemes: readonly LexemeEntry[],
  rng: () => number,
): LevelCheckpointQuestion {
  const distractorPool = [
    ...deterministicShuffle(
      modLexemes.filter((l) => l.id !== target.id && l.meaningEs !== target.meaningEs),
      rng,
    ),
    ...deterministicShuffle(
      allLexemes.filter((l) => l.id !== target.id && l.meaningEs !== target.meaningEs),
      rng,
    ),
  ];

  const chosenDistractors: LexemeEntry[] = [];
  const seenMeanings = new Set<string>([target.meaningEs]);
  for (const cand of distractorPool) {
    if (chosenDistractors.length >= 3) break;
    if (!seenMeanings.has(cand.meaningEs)) {
      seenMeanings.add(cand.meaningEs);
      chosenDistractors.push(cand);
    }
  }

  const fallbackMeanings = ["mañana", "agua", "amigo", "casa", "libro", "tiempo"];
  let fallbackIdx = 0;
  const rawOptions: CheckpointOption[] = [
    { id: `lex:${target.id}`, label: target.meaningEs },
    ...chosenDistractors.map((d) => ({ id: `lex:${d.id}`, label: d.meaningEs })),
  ];
  while (rawOptions.length < 4 && fallbackIdx < fallbackMeanings.length) {
    const label = fallbackMeanings[fallbackIdx]!;
    fallbackIdx += 1;
    if (!seenMeanings.has(label)) {
      seenMeanings.add(label);
      rawOptions.push({ id: `fallback:${fallbackIdx}`, label });
    }
  }

  const resolved = resolveToneSandhi(target.syllables);
  const surfacePinyin = resolved.map((s) => s.surfacePinyin).join(" ");

  return {
    id: `chk-m${moduleNumber}-q${questionNumber}-hanzi`,
    moduleNumber,
    kind: "hanzi_meaning",
    skillAxis: "hanzi",
    skillLabelEs: "Lectura Hanzi puro",
    promptEs: "Lectura sin pinyin (VWFA): ¿qué significa este carácter o palabra?",
    hanziStimulus: target.hanzi,
    audioKey: target.audioKey,
    syllables: target.syllables,
    options: deterministicShuffle(rawOptions, rng),
    correctOptionId: `lex:${target.id}`,
    explanationEs: `${target.hanzi} (${surfacePinyin}) significa «${target.meaningEs}». Estructura: ${target.literalEs}.`,
  };
}

function cleanExercisePromptEs(rawPrompt: string): string {
  return rawPrompt
    .replace(/^Construye:\s*/i, "")
    .replace(/\s*\(recuerda[^)]*\)\s*$/i, "")
    .trim();
}

function buildPatternStructureQuestion(
  moduleNumber: StudyModuleNumber,
  modPatterns: readonly GrammarPatternLike[],
  allPatterns: readonly GrammarPatternLike[],
  rng: () => number,
): LevelCheckpointQuestion {
  const pool = modPatterns.length > 0 ? modPatterns : allPatterns;
  const chosenPattern = pool[Math.floor(rng() * pool.length)];

  if (!chosenPattern || chosenPattern.exercises.length === 0) {
    const fallbackOptions: CheckpointOption[] = deterministicShuffle(
      [
        { id: "opt-0", label: "我很好" },
        { id: "opt-1", label: "我是好" },
        { id: "opt-2", label: "好很我" },
        { id: "opt-3", label: "很我好" },
      ],
      rng,
    );
    return {
      id: `chk-m${moduleNumber}-q4-pattern`,
      moduleNumber,
      kind: "pattern_structure",
      skillAxis: "patterns",
      skillLabelEs: "Estructura gramatical",
      promptEs: "¿Qué oración sigue el orden natural del mandarín para «Estoy muy bien.»?",
      hintEs: "Patrón: S + 很 + Adjetivo",
      options: fallbackOptions,
      correctOptionId: "opt-0",
      explanationEs: "En mandarín el adjetivo no usa 是; se enlaza con 很: 我很好.",
    };
  }

  const chosenExercise =
    chosenPattern.exercises[Math.floor(rng() * chosenPattern.exercises.length)]!;
  const target = chosenExercise.targetHanzi;
  const tokens = chosenExercise.tokens.map((t) => t.hanzi);

  const distractorSet = new Set<string>();
  const addDistractor = (candidate: string) => {
    const trimmed = candidate.trim();
    if (trimmed.length > 0 && trimmed !== target && !distractorSet.has(trimmed)) {
      distractorSet.add(trimmed);
    }
  };

  if (tokens.length >= 3) {
    // 1. Reverse full order
    addDistractor([...tokens].reverse().join(""));
    // 2. Move last token to front
    addDistractor([tokens[tokens.length - 1]!, ...tokens.slice(0, -1)].join(""));
    // 3. Swap first two tokens
    addDistractor([tokens[1]!, tokens[0]!, ...tokens.slice(2)].join(""));
    // 4. Move first token to end
    addDistractor([...tokens.slice(1), tokens[0]!].join(""));
    // 5. Swap last two tokens
    addDistractor([
      ...tokens.slice(0, -2),
      tokens[tokens.length - 1]!,
      tokens[tokens.length - 2]!,
    ].join(""));
  } else if (tokens.length === 2) {
    addDistractor(`${tokens[1]!}${tokens[0]!}`);
  }

  // Borrow other exercises' targetHanzi from other patterns if needed
  const otherTargets = deterministicShuffle(
    allPatterns.flatMap((p) => p.exercises.map((e) => e.targetHanzi)),
    rng,
  );
  for (const other of otherTargets) {
    if (distractorSet.size >= 3) break;
    addDistractor(other);
  }

  // Last-resort distinct syntactic traps
  const trapFallbacks = [`是${target}`, `${target}吗`, `不${target}`, `很${target}`];
  for (const trap of trapFallbacks) {
    if (distractorSet.size >= 3) break;
    addDistractor(trap);
  }

  const distractors = deterministicShuffle(Array.from(distractorSet), rng).slice(0, 3);
  const options: CheckpointOption[] = deterministicShuffle(
    [
      { id: "pat:correct", label: target },
      ...distractors.map((label, idx) => ({ id: `pat:dist-${idx}`, label })),
    ],
    rng,
  );

  const allSyllables: SyllableInput[] = chosenExercise.tokens.flatMap((t) => [...t.syllables]);
  const cleanGoal = cleanExercisePromptEs(chosenExercise.promptEs);

  return {
    id: `chk-m${moduleNumber}-q4-pattern`,
    moduleNumber,
    kind: "pattern_structure",
    skillAxis: "patterns",
    skillLabelEs: "Estructura gramatical",
    promptEs: `Elige la oración con el orden natural en mandarín para: ${cleanGoal}`,
    hintEs: `Patrón: ${chosenPattern.formula}`,
    syllables: allSyllables,
    options,
    correctOptionId: "pat:correct",
    explanationEs: `${target} — ${chosenExercise.noteEs} Trampa frecuente: ${chosenPattern.spanishTrapEs}`,
  };
}

function buildContextualClozeQuestion(
  moduleNumber: StudyModuleNumber,
  target: LexemeEntry,
  modLexemes: readonly LexemeEntry[],
  allLexemes: readonly LexemeEntry[],
  rng: () => number,
): LevelCheckpointQuestion {
  const { exampleSentence } = target;
  const blankTarget = exampleSentence.clozeTargetHanzi;
  const maskedSentence = exampleSentence.hanzi.includes(blankTarget)
    ? exampleSentence.hanzi.replace(blankTarget, "____")
    : `${exampleSentence.hanzi} (____)`;

  const sameLenMod = modLexemes.filter(
    (l) => l.hanzi !== blankTarget && l.hanzi.length === blankTarget.length,
  );
  const otherMod = modLexemes.filter(
    (l) => l.hanzi !== blankTarget && l.hanzi.length !== blankTarget.length,
  );
  const otherAll = allLexemes.filter((l) => l.hanzi !== blankTarget);

  const candidatePool = [
    ...deterministicShuffle(sameLenMod, rng),
    ...deterministicShuffle(otherMod, rng),
    ...deterministicShuffle(otherAll, rng),
  ];

  const chosenDistractors: LexemeEntry[] = [];
  const seenHanzi = new Set<string>([blankTarget]);
  for (const cand of candidatePool) {
    if (chosenDistractors.length >= 3) break;
    if (!seenHanzi.has(cand.hanzi)) {
      seenHanzi.add(cand.hanzi);
      chosenDistractors.push(cand);
    }
  }

  const fallbackHanzi = ["我", "你", "好", "去", "来", "水"];
  let fbIdx = 0;
  const rawOptions: CheckpointOption[] = [
    { id: `cloze:${target.id}`, label: blankTarget },
    ...chosenDistractors.map((d) => ({ id: `cloze:${d.id}`, label: d.hanzi })),
  ];
  while (rawOptions.length < 4 && fbIdx < fallbackHanzi.length) {
    const h = fallbackHanzi[fbIdx]!;
    fbIdx += 1;
    if (!seenHanzi.has(h)) {
      seenHanzi.add(h);
      rawOptions.push({ id: `cloze:fb-${fbIdx}`, label: h });
    }
  }

  const resolvedSentence = resolveToneSandhi(exampleSentence.syllables);
  const sentencePinyin = resolvedSentence.map((s) => s.surfacePinyin).join(" ");

  return {
    id: `chk-m${moduleNumber}-q5-cloze`,
    moduleNumber,
    kind: "contextual_cloze",
    skillAxis: "context",
    skillLabelEs: "Comprensión contextual",
    promptEs: "Completa el hueco con el Hanzi que encaja en el contexto real:",
    hanziStimulus: maskedSentence,
    hintEs: `Sentido: «${exampleSentence.meaningEs}»`,
    audioKey: exampleSentence.audioKey,
    syllables: exampleSentence.syllables,
    options: deterministicShuffle(rawOptions, rng),
    correctOptionId: `cloze:${target.id}`,
    explanationEs: `${exampleSentence.hanzi} (${sentencePinyin}) — «${exampleSentence.meaningEs}». Respuesta: ${blankTarget} («${target.meaningEs}»).`,
  };
}

/**
 * Generates a deterministic, 100% offline 5-question multimodal checkpoint for modules 1..5:
 *  Q1: Tone / Sandhi discrimination
 *  Q2: Pure-Hanzi visual meaning (VWFA, zero pinyin)
 *  Q3: Pure-Hanzi visual meaning (VWFA, zero pinyin)
 *  Q4: Active grammar pattern order recognition
 *  Q5: Contextual cloze sentence completion
 */
export function buildLevelCheckpointQuestions(
  params: BuildLevelCheckpointParams,
): LevelCheckpointQuestion[] {
  const { moduleNumber, lexemes, patterns, seed = 0 } = params;
  const rng = createSeededRng((moduleNumber * 2654435761) ^ ((seed + 1) * 40503));

  const modLexemes = lexemes.filter((l) => getLexemeModuleNumber(l) === moduleNumber);
  const workingLexemes = modLexemes.length > 0 ? modLexemes : lexemes;
  const modPatterns = patterns.filter((p) => getPatternModuleNumber(p) === moduleNumber);

  // Q1: Tone / Sandhi
  const { question: q1, usedLexemeId: q1LexId } = buildToneSandhiQuestion(
    moduleNumber,
    workingLexemes,
    lexemes,
    rng,
  );

  // Pick distinct lexemes for Q2, Q3 (pure-Hanzi meaning) and Q5 (cloze)
  const shuffledRemaining = deterministicShuffle(
    workingLexemes.filter((l) => l.id !== q1LexId),
    rng,
  );
  const fallbackPool = deterministicShuffle(lexemes, rng);
  const orderedSelection = [...shuffledRemaining, ...workingLexemes, ...fallbackPool];

  const pickDistinct = (excludeIds: Set<string>, preferClozeMatch = false): LexemeEntry | undefined => {
    if (preferClozeMatch) {
      const match = orderedSelection.find(
        (l) => !excludeIds.has(l.id) && l.exampleSentence.hanzi.includes(l.exampleSentence.clozeTargetHanzi),
      );
      if (match) return match;
    }
    return orderedSelection.find((l) => !excludeIds.has(l.id)) ?? orderedSelection[0];
  };

  const usedIds = new Set<string>();
  if (q1LexId) usedIds.add(q1LexId);

  const q2Target = pickDistinct(usedIds);
  if (q2Target) usedIds.add(q2Target.id);

  const q3Target = pickDistinct(usedIds);
  if (q3Target) usedIds.add(q3Target.id);

  const q5Target = pickDistinct(usedIds, true);

  const questions: LevelCheckpointQuestion[] = [q1];

  if (q2Target) {
    questions.push(
      buildHanziMeaningQuestion(2, moduleNumber, q2Target, workingLexemes, lexemes, rng),
    );
  }
  if (q3Target) {
    questions.push(
      buildHanziMeaningQuestion(3, moduleNumber, q3Target, workingLexemes, lexemes, rng),
    );
  }

  // Q4: Pattern structure
  questions.push(buildPatternStructureQuestion(moduleNumber, modPatterns, patterns, rng));

  // Q5: Contextual cloze
  if (q5Target) {
    questions.push(
      buildContextualClozeQuestion(moduleNumber, q5Target, workingLexemes, lexemes, rng),
    );
  }

  return questions;
}

const SKILL_ORDER: readonly { axis: CheckpointSkillAxis; labelEs: string }[] = [
  { axis: "tones", labelEs: "Oído tonal y Sandhi" },
  { axis: "hanzi", labelEs: "Lectura Hanzi puro" },
  { axis: "patterns", labelEs: "Estructura gramatical" },
  { axis: "context", labelEs: "Comprensión contextual" },
];

/**
 * Produces calm, zero-punishment diagnostic feedback grouped by cognitive skill axis.
 */
export function evaluateLevelCheckpoint(
  questions: readonly LevelCheckpointQuestion[],
  selectedByQuestionId: Readonly<Record<string, string>>,
): CheckpointEvaluation {
  const totalQuestions = questions.length;
  let correctCount = 0;

  const tally = new Map<CheckpointSkillAxis, { correct: number; total: number }>();
  for (const s of SKILL_ORDER) {
    tally.set(s.axis, { correct: 0, total: 0 });
  }

  for (const q of questions) {
    const entry = tally.get(q.skillAxis)!;
    entry.total += 1;
    if (selectedByQuestionId[q.id] === q.correctOptionId) {
      entry.correct += 1;
      correctCount += 1;
    }
  }

  const bySkill: CheckpointSkillBreakdown[] = SKILL_ORDER.map((s) => {
    const entry = tally.get(s.axis)!;
    return {
      skillAxis: s.axis,
      skillLabelEs: s.labelEs,
      correct: entry.correct,
      total: entry.total,
    };
  }).filter((item) => item.total > 0);

  const accuracyPercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const weakest = [...bySkill]
    .filter((s) => s.correct < s.total)
    .sort((a, b) => a.correct / a.total - b.correct / b.total)[0];

  let diagnosticSummaryEs: string;
  let recommendedNextStepEs: string;

  if (correctCount === totalQuestions && totalQuestions > 0) {
    diagnosticSummaryEs =
      "Base muy sólida en las 4 dimensiones evaluadas (tonos, hanzi puro, estructura y contexto).";
    recommendedNextStepEs =
      "Puedes avanzar con confianza al siguiente módulo mientras FSRS-6 mantiene estas trazas estables.";
  } else if (accuracyPercent >= 60) {
    diagnosticSummaryEs =
      "Buen dominio operativo del módulo con pequeños puntos concretos para afinar.";
    recommendedNextStepEs = weakest
      ? `Refuerza especialmente «${weakest.skillLabelEs}» en tu próxima sesión de 35 minutos.`
      : "Continúa con el repaso intercalado en SRS para consolidar la estabilidad.";
  } else {
    diagnosticSummaryEs =
      "Las trazas de este módulo aún están consolidándose — es completamente normal en esta etapa.";
    recommendedNextStepEs = weakest
      ? `Prioriza «${weakest.skillLabelEs}» y enfoca el SRS en este módulo antes de subir la carga nueva.`
      : "Enfoca tu cola SRS en este módulo y repasa sus microdiálogos con audio antes de repetir el chequeo.";
  }

  return {
    totalQuestions,
    correctCount,
    accuracyPercent,
    bySkill,
    diagnosticSummaryEs,
    recommendedNextStepEs,
  };
}

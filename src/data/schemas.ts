import { z } from "zod";

export const ToneNumberSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
]);

export const StudyModuleNumberSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const ActiveModuleFocusSchema = z.union([
  z.literal("all"),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const SyllableInputSchema = z.object({
  hanzi: z.string().min(1).max(2),
  basePinyin: z.string().min(1).max(12),
  lexicalTone: ToneNumberSchema,
  yiContext: z.enum(["default", "counting", "ordinal", "final"]).optional(),
  prosodicGroup: z.number().int().nonnegative().optional(),
});

export const TonePairKeySchema = z.enum([
  "1-1",
  "1-2",
  "1-3",
  "1-4",
  "1-0",
  "2-1",
  "2-2",
  "2-3",
  "2-4",
  "2-0",
  "3-1",
  "3-2",
  "3-3",
  "3-4",
  "3-0",
  "4-1",
  "4-2",
  "4-3",
  "4-4",
  "4-0",
]);

export const TonePairDrillSchema = z.object({
  id: z.string().min(1),
  pairKey: TonePairKeySchema,
  firstTone: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  secondTone: ToneNumberSchema,
  hanzi: z.string().min(2).max(6),
  syllables: z.array(SyllableInputSchema).min(2),
  meaningEs: z.string().min(1),
  isSandhi: z.boolean(),
  sandhiExplanationEs: z.string().optional(),
  difficultyTier: z.enum(["anchor", "core", "confusable"]),
  audioKey: z.string().min(1),
});

export const SpanishPhonologyNoteSchema = z.object({
  id: z.string().min(1),
  titleEs: z.string().min(1),
  contrastPair: z.string().min(1),
  explanationEs: z.string().min(1),
  tipEs: z.string().min(1),
  examples: z.array(
    z.object({
      hanzi: z.string().min(1),
      syllables: z.array(SyllableInputSchema).min(1),
      meaningEs: z.string().min(1),
      audioKey: z.string().min(1),
    }),
  ),
});

export const ComponentEntrySchema = z.object({
  id: z.string().min(1),
  glyph: z.string().min(1).max(2),
  variants: z.array(z.string()).default([]),
  nameEs: z.string().min(1),
  meaningEs: z.string().min(1),
  mnemonicEs: z.string().min(1),
  roleHint: z.enum(["semantic", "phonetic", "both"]),
  strokeCount: z.number().int().positive(),
  radicalCode: z.string().min(1),
  visualConfusables: z.array(z.string()).default([]),
  traceGlyph: z.string().min(1).max(1),
  moduleNumber: StudyModuleNumberSchema.optional(),
});

export const LexemeEntrySchema = z.object({
  id: z.string().min(1),
  hanzi: z.string().min(1).max(6),
  syllables: z.array(SyllableInputSchema).min(1),
  meaningEs: z.string().min(1),
  literalEs: z.string().min(1),
  clusterTag: z.string().min(1),
  hsk3Level: z.union([z.literal(1), z.literal(2)]),
  moduleNumber: StudyModuleNumberSchema.optional(),
  components: z
    .array(
      z.object({
        componentId: z.string().min(1),
        charGlyph: z.string().min(1).max(1),
        role: z.enum(["semantic", "phonetic", "structural"]),
        noteEs: z.string().min(1),
      }),
    )
    .min(1),
  exampleSentence: z.object({
    hanzi: z.string().min(2),
    syllables: z.array(SyllableInputSchema).min(2),
    meaningEs: z.string().min(1),
    clozeTargetHanzi: z.string().min(1),
    audioKey: z.string().min(1),
  }),
  audioKey: z.string().min(1),
});

export const DialogueChunkSchema = z.object({
  text: z.string().min(1),
  lexemeId: z.string().optional(),
  syllables: z.array(SyllableInputSchema),
  glossEs: z.string().min(1),
  extractable: z.boolean(),
});

export const MicroDialogueSchema = z.object({
  id: z.string().min(1),
  titleEs: z.string().min(1),
  situationEs: z.string().min(1),
  levelTag: z.string().min(1),
  moduleNumber: StudyModuleNumberSchema.optional(),
  speakers: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        voiceId: z.string().min(1),
      }),
    )
    .min(2),
  turns: z
    .array(
      z.object({
        id: z.string().min(1),
        speakerId: z.string().min(1),
        chunks: z.array(DialogueChunkSchema).min(1),
        translationEs: z.string().min(1),
        audioKey: z.string().min(1),
      }),
    )
    .min(4),
});

// Strict runtime validation schemas for user JSON backup export/import (NFR-06)
export const SrsCardRecordSchema = z.object({
  id: z.string().min(1).max(120),
  itemId: z.string().min(1).max(120),
  itemType: z.enum(["lexeme", "component", "chunk"]),
  modality: z.enum(["audio_comprehension", "hanzi_fading", "cloze_context", "sandhi_contrast"]),
  clusterTag: z.string().min(1).max(60),
  state: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  dueAt: z.string().datetime(),
  lastReviewAt: z.string().datetime().nullable(),
  stability: z.number().min(0).max(100000),
  difficulty: z.number().min(0).max(10),
  scheduledDays: z.number().min(0).max(36500),
  learningStep: z.number().int().min(0).max(20),
  reps: z.number().int().min(0).max(100000),
  lapses: z.number().int().min(0).max(100000),
  fadingLevel: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  lastRating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
  introducedAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  deviceId: z.string().min(1).max(80),
});

export const SrsReviewLogRecordSchema = z.object({
  id: z.number().int().positive().optional(),
  clientEventId: z.string().min(1).max(120),
  cardId: z.string().min(1).max(120),
  itemId: z.string().min(1).max(120),
  modality: z.enum(["audio_comprehension", "hanzi_fading", "cloze_context", "sandhi_contrast"]),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  stateBefore: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  stateAfter: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  stabilityBefore: z.number().min(0),
  stabilityAfter: z.number().min(0),
  difficultyAfter: z.number().min(0).max(10),
  scheduledDays: z.number().min(0),
  sessionType: z.enum(["daily", "night"]),
  reviewedAt: z.string().datetime(),
});

export const ToneTrialRecordSchema = z.object({
  id: z.number().int().positive().optional(),
  clientEventId: z.string().min(1).max(120),
  drillId: z.string().min(1).max(80),
  pairKey: TonePairKeySchema,
  expectedPair: TonePairKeySchema,
  chosenPair: TonePairKeySchema,
  correct: z.boolean(),
  speakerId: z.string().min(1).max(40),
  isSandhi: z.boolean(),
  responseMs: z.number().int().min(0).max(600000),
  createdAt: z.string().datetime(),
});

export const ExtractedChunkRecordSchema = z.object({
  id: z.string().min(1).max(120),
  dialogueId: z.string().min(1).max(80),
  turnId: z.string().min(1).max(80),
  hanzi: z.string().min(1).max(40),
  syllables: z.array(SyllableInputSchema).min(1),
  meaningEs: z.string().min(1).max(200),
  contextSentenceHanzi: z.string().min(1).max(160),
  contextSentenceEs: z.string().min(1).max(240),
  audioKey: z.string().min(1).max(120),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  deviceId: z.string().min(1).max(80),
});

export const UserSettingsSchema = z.object({
  key: z.literal("profile"),
  onboardingCompleted: z.boolean(),
  themeId: z.enum([
    "graphite",
    "obsidian",
    "crimson",
    "amber",
    "mint",
    "cobalt",
    "indigo",
    "violet",
    "orchid",
    "blush",
    "slate",
    "emerald",
    "tangerine",
    "glacier",
    "sapphire",
    "aurora",
    "mocha",
    "clover",
    "forest",
  ]),
  colorScheme: z.enum(["light", "dark", "system"]),
  desiredRetention: z.number().min(0.75).max(0.97),
  playbackRate: z.union([z.literal(0.8), z.literal(1), z.literal(1.15)]),
  maxNewPerSession: z.number().int().min(1).max(20).default(5),
  activeModuleFocus: ActiveModuleFocusSchema.default("all"),
  nightModeAutoTheme: z.boolean(),
  deviceId: z.string().min(1).max(80),
  updatedAt: z.string().datetime(),
});

export const PatternAttemptRecordSchema = z.object({
  id: z.number().int().positive().optional(),
  clientEventId: z.string().min(1).max(120),
  patternId: z.string().min(1).max(80),
  exerciseId: z.string().min(1).max(80),
  correct: z.boolean(),
  createdAt: z.string().datetime(),
});

export const BackupPayloadSchema = z.object({
  schemaVersion: z.union([z.literal(1), z.literal(2)]),
  exportedAt: z.string().datetime(),
  deviceId: z.string().min(1).max(80),
  cards: z.array(SrsCardRecordSchema).max(50000),
  reviewLogs: z.array(SrsReviewLogRecordSchema).max(250000),
  toneTrials: z.array(ToneTrialRecordSchema).max(250000),
  extractedChunks: z.array(ExtractedChunkRecordSchema).max(20000),
  patternAttempts: z.array(PatternAttemptRecordSchema).max(100000).default([]),
  userSettings: UserSettingsSchema,
});

export type StudyModuleNumber = z.infer<typeof StudyModuleNumberSchema>;
export type ActiveModuleFocus = z.infer<typeof ActiveModuleFocusSchema>;
export type TonePairDrill = z.infer<typeof TonePairDrillSchema>;
export type SpanishPhonologyNote = z.infer<typeof SpanishPhonologyNoteSchema>;
export type ComponentEntry = z.infer<typeof ComponentEntrySchema>;
export type LexemeEntry = z.infer<typeof LexemeEntrySchema>;
export type MicroDialogue = z.infer<typeof MicroDialogueSchema>;
export type ExtractedChunkRecord = z.infer<typeof ExtractedChunkRecordSchema>;
export type PatternAttemptRecord = z.infer<typeof PatternAttemptRecordSchema>;
export type UserSettings = z.infer<typeof UserSettingsSchema>;
export type BackupPayload = z.infer<typeof BackupPayloadSchema>;

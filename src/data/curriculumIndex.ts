import {
  REFERENCE_TONES,
  SPANISH_PHONOLOGY_NOTES,
  TONE_PAIR_DRILLS as BASE_TONE_PAIR_DRILLS,
} from "./module0-phonetics";
import { MODULE1_COMPONENTS as BASE_COMPONENTS } from "./module1-components";
import { MODULE1_DIALOGUES as BASE_DIALOGUES } from "./module1-dialogues";
import { MODULE1_LEXEMES as BASE_LEXEMES } from "./module1-lexemes";
import {
  MODULE1_GRAMMAR_PATTERNS as BASE_GRAMMAR_PATTERNS,
  QUICK_READINGS as BASE_QUICK_READINGS,
  rankQuickReadingsForLearner,
  type GrammarPattern,
  type PatternChunkToken,
  type QuickReadingChunk,
  type QuickReadingPassage,
  type QuickReadingSentence,
} from "./module1-patterns";
import { MODULES345_COMPONENTS } from "./modules345-components";
import { MODULES345_DIALOGUES } from "./modules345-dialogues";
import { MODULES345_LEXEMES } from "./modules345-lexemes";
import {
  MODULES345_GRAMMAR_PATTERNS,
  MODULES345_QUICK_READINGS,
} from "./modules345-patterns";
import {
  EXTRA_SPANISH_MINIMAL_PAIRS,
  EXTRA_TONE_PAIR_DRILLS,
  EXTRA_VISUAL_CONFUSABLE_SETS,
} from "./modules345-phonetics";
import {
  SPANISH_MINIMAL_PAIRS as BASE_SPANISH_MINIMAL_PAIRS,
  VISUAL_CONFUSABLE_SETS as BASE_VISUAL_CONFUSABLE_SETS,
  type SpanishMinimalPair,
  type VisualConfusableSet,
} from "./trainingExtras";
import {
  ComponentEntrySchema,
  LexemeEntrySchema,
  MicroDialogueSchema,
  SpanishPhonologyNoteSchema,
  TonePairDrillSchema,
  type ComponentEntry,
  type LexemeEntry,
  type MicroDialogue,
  type StudyModuleNumber,
  type TonePairDrill,
} from "./schemas";
import {
  getComponentModuleNumber,
  getLexemeModuleNumber,
  type GrammarPatternLike,
  type QuickReadingLike,
} from "../domain/curriculum/levelRoadmap";
import { hasActiveSandhi, resolveToneSandhi } from "../domain/phonology/toneSandhi";
import { createNewSrsCard, type SrsCardRecord } from "../domain/srs/scheduler";

export const ALL_COMPONENTS: readonly ComponentEntry[] = [
  ...BASE_COMPONENTS,
  ...MODULES345_COMPONENTS,
];

export const ALL_LEXEMES: readonly LexemeEntry[] = [
  ...BASE_LEXEMES,
  ...MODULES345_LEXEMES,
];

export const ALL_DIALOGUES: readonly MicroDialogue[] = [
  ...BASE_DIALOGUES,
  ...MODULES345_DIALOGUES,
];

export const ALL_GRAMMAR_PATTERNS: readonly GrammarPatternLike[] = [
  ...BASE_GRAMMAR_PATTERNS,
  ...MODULES345_GRAMMAR_PATTERNS,
];

export const ALL_QUICK_READINGS: readonly QuickReadingLike[] = [
  ...BASE_QUICK_READINGS,
  ...MODULES345_QUICK_READINGS,
];

export const TONE_PAIR_DRILLS: readonly TonePairDrill[] = [
  ...BASE_TONE_PAIR_DRILLS,
  ...EXTRA_TONE_PAIR_DRILLS,
];

export const SPANISH_MINIMAL_PAIRS: readonly SpanishMinimalPair[] = [
  ...BASE_SPANISH_MINIMAL_PAIRS,
  ...EXTRA_SPANISH_MINIMAL_PAIRS,
];

export const VISUAL_CONFUSABLE_SETS: readonly VisualConfusableSet[] = [
  ...BASE_VISUAL_CONFUSABLE_SETS,
  ...EXTRA_VISUAL_CONFUSABLE_SETS,
];

// Keep legacy export names pointing to the full merged Basic Mandarin (M0–M5) arrays
export const MODULE1_COMPONENTS: readonly ComponentEntry[] = ALL_COMPONENTS;
export const MODULE1_LEXEMES: readonly LexemeEntry[] = ALL_LEXEMES;
export const MODULE1_DIALOGUES: readonly MicroDialogue[] = ALL_DIALOGUES;
export const MODULE1_GRAMMAR_PATTERNS: readonly GrammarPatternLike[] = ALL_GRAMMAR_PATTERNS;
export const QUICK_READINGS: readonly QuickReadingLike[] = ALL_QUICK_READINGS;

export {
  REFERENCE_TONES,
  SPANISH_PHONOLOGY_NOTES,
  rankQuickReadingsForLearner,
  type GrammarPattern,
  type GrammarPatternLike,
  type PatternChunkToken,
  type QuickReadingChunk,
  type QuickReadingLike,
  type QuickReadingPassage,
  type QuickReadingSentence,
  type SpanishMinimalPair,
  type VisualConfusableSet,
};

export const COMPONENT_BY_ID = new Map<string, ComponentEntry>(
  ALL_COMPONENTS.map((c) => [c.id, c]),
);

export const LEXEME_BY_ID = new Map<string, LexemeEntry>(
  ALL_LEXEMES.map((l) => [l.id, l]),
);

export const DRILL_BY_ID = new Map<string, TonePairDrill>(
  TONE_PAIR_DRILLS.map((d) => [d.id, d]),
);

export const DIALOGUE_BY_ID = new Map<string, MicroDialogue>(
  ALL_DIALOGUES.map((d) => [d.id, d]),
);

export function getLexemesUsingComponent(componentId: string): LexemeEntry[] {
  return ALL_LEXEMES.filter((lex) =>
    lex.components.some((c) => c.componentId === componentId),
  );
}

/**
 * Validates the entire Basic Mandarin (M0–M5) seed curriculum against strict Zod schemas,
 * uniqueness constraints, and cross-entity referential integrity.
 */
export function validateSeedCurriculum(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];

  const drillIds = new Set<string>();
  for (const drill of TONE_PAIR_DRILLS) {
    const res = TonePairDrillSchema.safeParse(drill);
    if (!res.success) errors.push(`Drill ${drill.id}: ${res.error.message}`);
    if (drillIds.has(drill.id)) errors.push(`Duplicate drill id: ${drill.id}`);
    drillIds.add(drill.id);
    if (!drill.isSandhi && drill.syllables.length >= 2) {
      const s0 = drill.syllables[0]!.lexicalTone;
      const s1 = drill.syllables[1]!.lexicalTone;
      if (s0 !== drill.firstTone || s1 !== drill.secondTone) {
        errors.push(
          `Drill ${drill.id} (${drill.hanzi}) lexical tones ${s0}-${s1} do not match pairKey ${drill.pairKey}`,
        );
      }
    }
  }

  for (const note of SPANISH_PHONOLOGY_NOTES) {
    const res = SpanishPhonologyNoteSchema.safeParse(note);
    if (!res.success) errors.push(`Note ${note.id}: ${res.error.message}`);
  }

  const componentIds = new Set<string>();
  for (const comp of ALL_COMPONENTS) {
    const res = ComponentEntrySchema.safeParse(comp);
    if (!res.success) errors.push(`Component ${comp.id}: ${res.error.message}`);
    if (componentIds.has(comp.id)) errors.push(`Duplicate component id: ${comp.id}`);
    componentIds.add(comp.id);
  }

  const lexemeIds = new Set<string>();
  for (const lex of ALL_LEXEMES) {
    const res = LexemeEntrySchema.safeParse(lex);
    if (!res.success) errors.push(`Lexeme ${lex.id}: ${res.error.message}`);
    if (lexemeIds.has(lex.id)) errors.push(`Duplicate lexeme id: ${lex.id}`);
    lexemeIds.add(lex.id);
    for (const c of lex.components) {
      if (!COMPONENT_BY_ID.has(c.componentId)) {
        errors.push(`Lexeme ${lex.id} references unknown componentId ${c.componentId}`);
      }
    }
    if (!lex.exampleSentence.hanzi.includes(lex.exampleSentence.clozeTargetHanzi)) {
      errors.push(
        `Lexeme ${lex.id} exampleSentence "${lex.exampleSentence.hanzi}" does not contain clozeTargetHanzi "${lex.exampleSentence.clozeTargetHanzi}"`,
      );
    }
  }

  const dialogueIds = new Set<string>();
  for (const dlg of ALL_DIALOGUES) {
    const res = MicroDialogueSchema.safeParse(dlg);
    if (!res.success) errors.push(`Dialogue ${dlg.id}: ${res.error.message}`);
    if (dialogueIds.has(dlg.id)) errors.push(`Duplicate dialogue id: ${dlg.id}`);
    dialogueIds.add(dlg.id);
    for (const turn of dlg.turns) {
      for (const chunk of turn.chunks) {
        if (chunk.lexemeId && !LEXEME_BY_ID.has(chunk.lexemeId)) {
          errors.push(`Dialogue ${dlg.id}/${turn.id} references unknown lexemeId ${chunk.lexemeId}`);
        }
      }
    }
  }

  const patternIds = new Set<string>();
  for (const pat of ALL_GRAMMAR_PATTERNS) {
    if (patternIds.has(pat.id)) errors.push(`Duplicate pattern id: ${pat.id}`);
    patternIds.add(pat.id);
    if (pat.exercises.length === 0) {
      errors.push(`Pattern ${pat.id} has no exercises`);
    }
    for (const ex of pat.exercises) {
      const joined = ex.tokens.map((t) => t.hanzi).join("");
      if (joined !== ex.targetHanzi) {
        errors.push(
          `Pattern ${pat.id}/${ex.id} joined tokens "${joined}" !== targetHanzi "${ex.targetHanzi}"`,
        );
      }
    }
  }

  const readingIds = new Set<string>();
  for (const qr of ALL_QUICK_READINGS) {
    if (readingIds.has(qr.id)) errors.push(`Duplicate quick reading id: ${qr.id}`);
    readingIds.add(qr.id);
    if (qr.sentences.length === 0) {
      errors.push(`Quick reading ${qr.id} has no sentences`);
    }
    for (const sent of qr.sentences) {
      for (const chunk of sent.chunks) {
        if (chunk.lexemeId && !LEXEME_BY_ID.has(chunk.lexemeId)) {
          errors.push(`Quick reading ${qr.id}/${sent.id} references unknown lexemeId ${chunk.lexemeId}`);
        }
      }
    }
  }

  const minimalPairIds = new Set<string>();
  for (const mp of SPANISH_MINIMAL_PAIRS) {
    if (minimalPairIds.has(mp.id)) errors.push(`Duplicate minimal pair id: ${mp.id}`);
    minimalPairIds.add(mp.id);
  }

  const confusableIds = new Set<string>();
  for (const set of VISUAL_CONFUSABLE_SETS) {
    if (confusableIds.has(set.id)) errors.push(`Duplicate confusable set id: ${set.id}`);
    confusableIds.add(set.id);
    if (set.options.length < 3) {
      errors.push(`Confusable set ${set.id} has fewer than 3 options`);
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Generates initial multimodal SRS cards for the full Basic Mandarin curriculum (M1 -> M5):
 * - Strictly ordered by moduleNumber (M1 -> M2 -> M3 -> M4 -> M5) so Day-0 beginners ALWAYS
 *   encounter Module 1 survival words first (你好, 我, 喝, 茶, etc.), while returning/focused
 *   learners can focus any module via `activeModuleFocus`.
 * - Within each module: lexeme cards (audio_comprehension, hanzi_fading, cloze_context, + sandhi_contrast
 *   when applicable) followed by that module's productive component chunk cards.
 */
export function buildInitialSeedCards(
  now: Date = new Date(),
  deviceId = "local",
): SrsCardRecord[] {
  const cards: SrsCardRecord[] = [];
  let offsetSec = 0;

  const moduleOrder: readonly StudyModuleNumber[] = [1, 2, 3, 4, 5];

  for (const modNum of moduleOrder) {
    const modLexemes = ALL_LEXEMES.filter((lex) => getLexemeModuleNumber(lex) === modNum);
    const modComponents = ALL_COMPONENTS.filter((comp) => getComponentModuleNumber(comp) === modNum);

    for (const lex of modLexemes) {
      const createdAt = new Date(now.getTime() + offsetSec * 1000);
      offsetSec += 1;

      cards.push(
        createNewSrsCard({
          id: `card:${lex.id}:audio_comprehension`,
          itemId: lex.id,
          itemType: "lexeme",
          modality: "audio_comprehension",
          clusterTag: lex.clusterTag,
          now: createdAt,
          deviceId,
        }),
      );

      cards.push(
        createNewSrsCard({
          id: `card:${lex.id}:hanzi_fading`,
          itemId: lex.id,
          itemType: "lexeme",
          modality: "hanzi_fading",
          clusterTag: lex.clusterTag,
          now: new Date(createdAt.getTime() + 100),
          deviceId,
        }),
      );

      cards.push(
        createNewSrsCard({
          id: `card:${lex.id}:cloze_context`,
          itemId: lex.id,
          itemType: "lexeme",
          modality: "cloze_context",
          clusterTag: lex.clusterTag,
          now: new Date(createdAt.getTime() + 200),
          deviceId,
        }),
      );

      const resolved = resolveToneSandhi(lex.syllables);
      if (hasActiveSandhi(resolved)) {
        cards.push(
          createNewSrsCard({
            id: `card:${lex.id}:sandhi_contrast`,
            itemId: lex.id,
            itemType: "lexeme",
            modality: "sandhi_contrast",
            clusterTag: lex.clusterTag,
            now: new Date(createdAt.getTime() + 300),
            deviceId,
          }),
        );
      }
    }

    for (const comp of modComponents) {
      const createdAt = new Date(now.getTime() + offsetSec * 1000);
      offsetSec += 1;
      cards.push(
        createNewSrsCard({
          id: `card:${comp.id}:hanzi_fading`,
          itemId: comp.id,
          itemType: "component",
          modality: "hanzi_fading",
          clusterTag: "components",
          now: createdAt,
          deviceId,
        }),
      );
    }
  }

  return cards;
}

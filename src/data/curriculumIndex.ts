import {
  REFERENCE_TONES,
  SPANISH_PHONOLOGY_NOTES,
  TONE_PAIR_DRILLS,
} from "./module0-phonetics";
import { MODULE1_COMPONENTS } from "./module1-components";
import { MODULE1_DIALOGUES } from "./module1-dialogues";
import { MODULE1_LEXEMES } from "./module1-lexemes";
import { MODULE1_GRAMMAR_PATTERNS, QUICK_READINGS } from "./module1-patterns";
import { SPANISH_MINIMAL_PAIRS, VISUAL_CONFUSABLE_SETS } from "./trainingExtras";
import {
  ComponentEntrySchema,
  LexemeEntrySchema,
  MicroDialogueSchema,
  SpanishPhonologyNoteSchema,
  TonePairDrillSchema,
  type ComponentEntry,
  type LexemeEntry,
  type MicroDialogue,
  type TonePairDrill,
} from "./schemas";
import { hasActiveSandhi, resolveToneSandhi } from "../domain/phonology/toneSandhi";
import { createNewSrsCard, type SrsCardRecord } from "../domain/srs/scheduler";

export {
  REFERENCE_TONES,
  SPANISH_PHONOLOGY_NOTES,
  TONE_PAIR_DRILLS,
  MODULE1_COMPONENTS,
  MODULE1_LEXEMES,
  MODULE1_DIALOGUES,
  MODULE1_GRAMMAR_PATTERNS,
  QUICK_READINGS,
  SPANISH_MINIMAL_PAIRS,
  VISUAL_CONFUSABLE_SETS,
};

export const COMPONENT_BY_ID = new Map<string, ComponentEntry>(
  MODULE1_COMPONENTS.map((c) => [c.id, c]),
);

export const LEXEME_BY_ID = new Map<string, LexemeEntry>(
  MODULE1_LEXEMES.map((l) => [l.id, l]),
);

export const DRILL_BY_ID = new Map<string, TonePairDrill>(
  TONE_PAIR_DRILLS.map((d) => [d.id, d]),
);

export const DIALOGUE_BY_ID = new Map<string, MicroDialogue>(
  MODULE1_DIALOGUES.map((d) => [d.id, d]),
);

export function getLexemesUsingComponent(componentId: string): LexemeEntry[] {
  return MODULE1_LEXEMES.filter((lex) =>
    lex.components.some((c) => c.componentId === componentId),
  );
}

/**
 * Validates the entire seed curriculum against strict Zod schemas and referential integrity.
 */
export function validateSeedCurriculum(): { ok: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const drill of TONE_PAIR_DRILLS) {
    const res = TonePairDrillSchema.safeParse(drill);
    if (!res.success) errors.push(`Drill ${drill.id}: ${res.error.message}`);
  }
  for (const note of SPANISH_PHONOLOGY_NOTES) {
    const res = SpanishPhonologyNoteSchema.safeParse(note);
    if (!res.success) errors.push(`Note ${note.id}: ${res.error.message}`);
  }
  for (const comp of MODULE1_COMPONENTS) {
    const res = ComponentEntrySchema.safeParse(comp);
    if (!res.success) errors.push(`Component ${comp.id}: ${res.error.message}`);
  }
  for (const lex of MODULE1_LEXEMES) {
    const res = LexemeEntrySchema.safeParse(lex);
    if (!res.success) errors.push(`Lexeme ${lex.id}: ${res.error.message}`);
    for (const c of lex.components) {
      if (!COMPONENT_BY_ID.has(c.componentId)) {
        errors.push(`Lexeme ${lex.id} references unknown componentId ${c.componentId}`);
      }
    }
  }
  for (const dlg of MODULE1_DIALOGUES) {
    const res = MicroDialogueSchema.safeParse(dlg);
    if (!res.success) errors.push(`Dialogue ${dlg.id}: ${res.error.message}`);
    for (const turn of dlg.turns) {
      for (const chunk of turn.chunks) {
        if (chunk.lexemeId && !LEXEME_BY_ID.has(chunk.lexemeId)) {
          errors.push(`Dialogue ${dlg.id}/${turn.id} references unknown lexemeId ${chunk.lexemeId}`);
        }
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Generates initial multimodal SRS cards for the seed curriculum (ADR-002):
 * - For each lexeme: audio_comprehension + hanzi_fading + cloze_context (+ sandhi_contrast if sandhi applies).
 * - Ordered progressively so the first daily session starts with core survival items (你好, 我, 喝, 茶, etc.).
 */
export function buildInitialSeedCards(
  now: Date = new Date(),
  deviceId = "local",
): SrsCardRecord[] {
  const cards: SrsCardRecord[] = [];
  let offsetSec = 0;

  for (const lex of MODULE1_LEXEMES) {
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

  // Also include the 6 foundational components as visual chunk cards
  for (const comp of MODULE1_COMPONENTS.slice(0, 10)) {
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

  return cards;
}

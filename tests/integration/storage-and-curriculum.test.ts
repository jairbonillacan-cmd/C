import { describe, expect, it } from "vitest";
import {
  ALL_COMPONENTS,
  ALL_DIALOGUES,
  ALL_GRAMMAR_PATTERNS,
  ALL_LEXEMES,
  ALL_QUICK_READINGS,
  COMPONENT_BY_ID,
  LEXEME_BY_ID,
  SPANISH_MINIMAL_PAIRS,
  TONE_PAIR_DRILLS,
  VISUAL_CONFUSABLE_SETS,
  validateSeedCurriculum,
} from "../../src/data/curriculumIndex";
import {
  getComponentModuleNumber,
  getDialogueModuleNumber,
  getLexemeModuleNumber,
  getPatternModuleNumber,
  getQuickReadingModuleNumber,
} from "../../src/domain/curriculum/levelRoadmap";
import { ALL_TONE_PAIR_KEYS } from "../../src/domain/phonology/tonePairs";
import { createNewSrsCard, reviewSrsCard } from "../../src/domain/srs/scheduler";
import {
  importValidatedBackup,
  parseAndValidateBackup,
  serializeBackup,
} from "../../src/services/storage/backupService";
import { DexieLearningRepository } from "../../src/services/storage/dexieRepository";

describe("Seed Curriculum Integrity & Local-First IndexedDB Persistence", () => {
  it("validates 100% of M0–M5 seed curriculum schemas and cross-references with zero errors", () => {
    const validation = validateSeedCurriculum();
    expect(validation.errors).toEqual([]);
    expect(validation.ok).toBe(true);

    // Exact Basic Mandarin (M0–M5 · A2) counts
    expect(ALL_COMPONENTS.length).toBe(42);
    expect(ALL_LEXEMES.length).toBe(135);
    expect(ALL_DIALOGUES.length).toBe(13);
    expect(ALL_QUICK_READINGS.length).toBe(10);
    expect(ALL_GRAMMAR_PATTERNS.length).toBe(16);
    expect(TONE_PAIR_DRILLS.length).toBe(66);
    expect(SPANISH_MINIMAL_PAIRS.length).toBe(10);
    expect(VISUAL_CONFUSABLE_SETS.length).toBe(12);

    // Module distribution checks (M1..M5)
    expect(ALL_COMPONENTS.filter((c) => getComponentModuleNumber(c) === 1)).toHaveLength(18);
    expect(ALL_COMPONENTS.filter((c) => getComponentModuleNumber(c) === 2)).toHaveLength(6);
    expect(ALL_COMPONENTS.filter((c) => getComponentModuleNumber(c) === 3)).toHaveLength(6);
    expect(ALL_COMPONENTS.filter((c) => getComponentModuleNumber(c) === 4)).toHaveLength(6);
    expect(ALL_COMPONENTS.filter((c) => getComponentModuleNumber(c) === 5)).toHaveLength(6);

    expect(ALL_LEXEMES.filter((l) => getLexemeModuleNumber(l) === 1)).toHaveLength(41);
    expect(ALL_LEXEMES.filter((l) => getLexemeModuleNumber(l) === 2)).toHaveLength(19);
    expect(ALL_LEXEMES.filter((l) => getLexemeModuleNumber(l) === 3)).toHaveLength(25);
    expect(ALL_LEXEMES.filter((l) => getLexemeModuleNumber(l) === 4)).toHaveLength(25);
    expect(ALL_LEXEMES.filter((l) => getLexemeModuleNumber(l) === 5)).toHaveLength(25);

    expect(ALL_DIALOGUES.filter((d) => getDialogueModuleNumber(d) === 1)).toHaveLength(5);
    expect(ALL_DIALOGUES.filter((d) => getDialogueModuleNumber(d) === 2)).toHaveLength(2);
    expect(ALL_DIALOGUES.filter((d) => getDialogueModuleNumber(d) === 3)).toHaveLength(2);
    expect(ALL_DIALOGUES.filter((d) => getDialogueModuleNumber(d) === 4)).toHaveLength(2);
    expect(ALL_DIALOGUES.filter((d) => getDialogueModuleNumber(d) === 5)).toHaveLength(2);

    expect(ALL_QUICK_READINGS.filter((q) => getQuickReadingModuleNumber(q) === 1)).toHaveLength(3);
    expect(ALL_QUICK_READINGS.filter((q) => getQuickReadingModuleNumber(q) === 2)).toHaveLength(1);
    expect(ALL_QUICK_READINGS.filter((q) => getQuickReadingModuleNumber(q) === 3)).toHaveLength(2);
    expect(ALL_QUICK_READINGS.filter((q) => getQuickReadingModuleNumber(q) === 4)).toHaveLength(2);
    expect(ALL_QUICK_READINGS.filter((q) => getQuickReadingModuleNumber(q) === 5)).toHaveLength(2);

    expect(ALL_GRAMMAR_PATTERNS.filter((p) => getPatternModuleNumber(p) === 1)).toHaveLength(6);
    expect(ALL_GRAMMAR_PATTERNS.filter((p) => getPatternModuleNumber(p) === 2)).toHaveLength(2);
    expect(ALL_GRAMMAR_PATTERNS.filter((p) => getPatternModuleNumber(p) === 3)).toHaveLength(2);
    expect(ALL_GRAMMAR_PATTERNS.filter((p) => getPatternModuleNumber(p) === 4)).toHaveLength(2);
    expect(ALL_GRAMMAR_PATTERNS.filter((p) => getPatternModuleNumber(p) === 5)).toHaveLength(4);

    // 100% lexeme -> component, clozeTargetHanzi, and spoiler-free Spanish meaning integrity
    for (const lex of ALL_LEXEMES) {
      expect(lex.components.length).toBeGreaterThanOrEqual(1);
      for (const ref of lex.components) {
        expect(COMPONENT_BY_ID.has(ref.componentId)).toBe(true);
      }
      expect(lex.exampleSentence.hanzi).toContain(lex.exampleSentence.clozeTargetHanzi);
      expect(lex.meaningEs).not.toMatch(/sandhi|[āǎēěīǐōǒūǔǖǘǚǜ]/i);
    }

    // 100% grammar pattern exercises integrity (16 patterns × 3 = 48 exercises)
    let totalPatternExercises = 0;
    for (const pat of ALL_GRAMMAR_PATTERNS) {
      expect(pat.exercises.length).toBe(3);
      totalPatternExercises += pat.exercises.length;
      for (const ex of pat.exercises) {
        expect(ex.tokens.map((t) => t.hanzi).join("")).toBe(ex.targetHanzi);
      }
    }
    expect(totalPatternExercises).toBe(48);

    // 100% dialogue & quick reading lexemeId referential integrity
    for (const dlg of ALL_DIALOGUES) {
      expect(dlg.turns.length).toBeGreaterThanOrEqual(4);
      for (const turn of dlg.turns) {
        for (const chunk of turn.chunks) {
          if (chunk.lexemeId) {
            expect(LEXEME_BY_ID.has(chunk.lexemeId)).toBe(true);
          }
        }
      }
    }
    for (const qr of ALL_QUICK_READINGS) {
      for (const s of qr.sentences) {
        for (const c of s.chunks) {
          if (c.lexemeId) {
            expect(LEXEME_BY_ID.has(c.lexemeId)).toBe(true);
          }
        }
      }
    }

    // All 20 tone pairs covered with >= 3 HVPT drills each
    for (const key of ALL_TONE_PAIR_KEYS) {
      const drills = TONE_PAIR_DRILLS.filter((d) => d.pairKey === key);
      expect(drills.length).toBeGreaterThanOrEqual(3);
    }

    // All 12 VWFA confusable sets have >= 3 unique hanzi options
    for (const set of VISUAL_CONFUSABLE_SETS) {
      expect(set.options.length).toBeGreaterThanOrEqual(3);
      expect(new Set(set.options.map((o) => o.hanzi)).size).toBe(set.options.length);
    }
  });

  it("seeds M1->M5 cards, persists activeModuleFocus, and preserves v1/v2 backup backward compatibility", async () => {
    const repo = new DexieLearningRepository(`C_TestDB_${Date.now()}`);
    try {
      const initial = await repo.initialize();
      expect(initial.cards.length).toBeGreaterThan(400);
      expect(initial.userSettings.onboardingCompleted).toBe(false);
      expect(initial.userSettings.activeModuleFocus).toBe("all");

      // Earliest seeded lexeme card must belong to Module 1 (Day-0 survival priority)
      const earliestLexemeCard = [...initial.cards]
        .filter((c) => c.itemType === "lexeme")
        .sort((a, b) => a.introducedAt.localeCompare(b.introducedAt))[0]!;
      const earliestLex = LEXEME_BY_ID.get(earliestLexemeCard.itemId)!;
      expect(getLexemeModuleNumber(earliestLex)).toBe(1);

      // Persist activeModuleFocus = 4 in IndexedDB
      await repo.saveUserSettings({
        ...initial.userSettings,
        activeModuleFocus: 4,
      });
      const afterFocusChange = await repo.getAllState();
      expect(afterFocusChange.userSettings.activeModuleFocus).toBe(4);

      // Review one card, test atomic Undo, then re-apply review
      const firstCard = initial.cards[0]!;
      const { updatedCard, reviewLog } = reviewSrsCard({
        card: firstCard,
        rating: 3,
        sessionType: "daily",
      });
      await repo.saveCardAndLog(updatedCard, reviewLog);

      const afterFirstReview = await repo.getAllState();
      expect(afterFirstReview.reviewLogs).toHaveLength(1);
      expect(afterFirstReview.cards.find((c) => c.id === firstCard.id)?.reps).toBe(1);

      await repo.undoReview(firstCard, reviewLog.clientEventId);
      const afterUndo = await repo.getAllState();
      expect(afterUndo.reviewLogs).toHaveLength(0);
      expect(afterUndo.cards.find((c) => c.id === firstCard.id)?.reps).toBe(0);

      await repo.saveCardAndLog(updatedCard, reviewLog);

      // Extract a dialogue chunk twice (second must be idempotent)
      const nowIso = new Date().toISOString();
      const chunk = {
        id: "chunk:dlg-4-study:我听不懂",
        dialogueId: "dlg-4-study",
        turnId: "dlg4-t4",
        hanzi: "我听不懂",
        syllables: [
          { hanzi: "我", basePinyin: "wo", lexicalTone: 3 as const },
          { hanzi: "听", basePinyin: "ting", lexicalTone: 1 as const },
          { hanzi: "不", basePinyin: "bu", lexicalTone: 4 as const },
          { hanzi: "懂", basePinyin: "dong", lexicalTone: 3 as const },
        ],
        meaningEs: "no entiendo (al escuchar)",
        contextSentenceHanzi: "谢谢老师。我听不懂，请再说一次。",
        contextSentenceEs: "Gracias, profesora. No entiendo al oír; por favor repítalo.",
        audioKey: "dlg4-t4",
        createdAt: nowIso,
        updatedAt: nowIso,
        deviceId: initial.userSettings.deviceId,
      };
      const chunkCard = createNewSrsCard({
        id: `card:${chunk.id}:audio_comprehension`,
        itemId: chunk.id,
        itemType: "chunk",
        modality: "audio_comprehension",
        clusterTag: "dialogue-chunks",
      });

      const firstExtract = await repo.extractDialogueChunk(chunk, [chunkCard]);
      expect(firstExtract.alreadyExists).toBe(false);
      const secondExtract = await repo.extractDialogueChunk(chunk, [chunkCard]);
      expect(secondExtract.alreadyExists).toBe(true);

      // Record a Grammar Pattern attempt (Dexie v2 table)
      await repo.addPatternAttempt({
        clientEventId: "pat-evt-1",
        patternId: "pat-shi",
        exerciseId: "pat-shi-1",
        correct: true,
        createdAt: nowIso,
      });

      // Export & validate v2 backup (preserving activeModuleFocus: 4)
      const beforeExport = await repo.getAllState();
      expect(beforeExport.patternAttempts).toHaveLength(1);
      expect(beforeExport.userSettings.activeModuleFocus).toBe(4);
      const json = serializeBackup(beforeExport);
      const parsedV2 = parseAndValidateBackup(json);
      expect(parsedV2.ok).toBe(true);
      if (parsedV2.ok) {
        expect(parsedV2.payload.userSettings.activeModuleFocus).toBe(4);
      }

      // Legacy v2 backup WITHOUT activeModuleFocus must default cleanly to "all"
      const v2Legacy = JSON.parse(json) as {
        schemaVersion: number;
        userSettings: Record<string, unknown>;
      };
      delete v2Legacy.userSettings.activeModuleFocus;
      const parsedV2Legacy = parseAndValidateBackup(JSON.stringify(v2Legacy));
      expect(parsedV2Legacy.ok).toBe(true);
      if (parsedV2Legacy.ok) {
        expect(parsedV2Legacy.payload.userSettings.activeModuleFocus).toBe("all");
      }

      // Legacy v1 backup WITHOUT patternAttempts and WITHOUT activeModuleFocus must validate & import cleanly
      const v1Compat = JSON.parse(json) as {
        schemaVersion: number;
        patternAttempts?: unknown;
        userSettings: Record<string, unknown>;
      };
      v1Compat.schemaVersion = 1;
      delete v1Compat.patternAttempts;
      delete v1Compat.userSettings.activeModuleFocus;
      const parsedV1 = parseAndValidateBackup(JSON.stringify(v1Compat));
      expect(parsedV1.ok).toBe(true);
      if (parsedV1.ok) {
        expect(parsedV1.payload.userSettings.activeModuleFocus).toBe("all");
      }

      const restoredV1 = await importValidatedBackup(repo, JSON.stringify(v1Compat));
      expect(restoredV1.ok).toBe(true);
      if (restoredV1.ok) {
        expect(restoredV1.state.userSettings.activeModuleFocus).toBe("all");
        expect(restoredV1.state.patternAttempts).toHaveLength(0);
      }

      // Reject malformed / invalid schema without touching DB
      const badImport = await importValidatedBackup(repo, '{"schemaVersion":99,"cards":"bad"}');
      expect(badImport.ok).toBe(false);

      // Reset & restore full v2 backup atomically (including activeModuleFocus: 4)
      await repo.resetAllProgress();
      const afterReset = await repo.getAllState();
      expect(afterReset.reviewLogs).toHaveLength(0);
      expect(afterReset.extractedChunks).toHaveLength(0);
      expect(afterReset.userSettings.activeModuleFocus).toBe("all");

      const restored = await importValidatedBackup(repo, json);
      expect(restored.ok).toBe(true);
      if (restored.ok) {
        expect(restored.state.reviewLogs).toHaveLength(1);
        expect(restored.state.extractedChunks).toHaveLength(1);
        expect(restored.state.patternAttempts).toHaveLength(1);
        expect(restored.state.userSettings.activeModuleFocus).toBe(4);
      }
    } finally {
      await repo.close();
    }
  });
});

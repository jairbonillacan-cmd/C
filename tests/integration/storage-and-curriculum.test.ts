import { describe, expect, it } from "vitest";
import {
  LEXEME_BY_ID,
  MODULE1_COMPONENTS,
  MODULE1_DIALOGUES,
  MODULE1_GRAMMAR_PATTERNS,
  MODULE1_LEXEMES,
  QUICK_READINGS,
  SPANISH_MINIMAL_PAIRS,
  VISUAL_CONFUSABLE_SETS,
  validateSeedCurriculum,
} from "../../src/data/curriculumIndex";
import { createNewSrsCard, reviewSrsCard } from "../../src/domain/srs/scheduler";
import {
  importValidatedBackup,
  parseAndValidateBackup,
  serializeBackup,
} from "../../src/services/storage/backupService";
import { DexieLearningRepository } from "../../src/services/storage/dexieRepository";

describe("Seed Curriculum Integrity & Local-First IndexedDB Persistence", () => {
  it("validates 100% of seed curriculum schemas and cross-references with zero errors", () => {
    const validation = validateSeedCurriculum();
    expect(validation.errors).toEqual([]);
    expect(validation.ok).toBe(true);
    expect(MODULE1_COMPONENTS.length).toBeGreaterThanOrEqual(15);
    expect(MODULE1_LEXEMES.length).toBe(41);
    expect(MODULE1_DIALOGUES.length).toBe(5);
    expect(SPANISH_MINIMAL_PAIRS.length).toBe(5);
    expect(VISUAL_CONFUSABLE_SETS.length).toBe(6);
    expect(MODULE1_GRAMMAR_PATTERNS.length).toBe(6);
    for (const pat of MODULE1_GRAMMAR_PATTERNS) {
      expect(pat.exercises.length).toBe(3);
      for (const ex of pat.exercises) {
        expect(ex.tokens.map((t) => t.hanzi).join("")).toBe(ex.targetHanzi);
      }
    }
    expect(QUICK_READINGS.length).toBe(3);
    for (const qr of QUICK_READINGS) {
      for (const s of qr.sentences) {
        for (const c of s.chunks) {
          if (c.lexemeId) {
            expect(LEXEME_BY_ID.has(c.lexemeId)).toBe(true);
          }
        }
      }
    }
  });

  it("seeds, reviews, extracts dialogue chunks idempotently, and safely validates backups", async () => {
    const repo = new DexieLearningRepository(`C_TestDB_${Date.now()}`);
    try {
      const initial = await repo.initialize();
      expect(initial.cards.length).toBeGreaterThan(80);
      expect(initial.userSettings.onboardingCompleted).toBe(false);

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

      // Export & validate v2 backup + verify v1 backward compatibility
      const beforeExport = await repo.getAllState();
      expect(beforeExport.patternAttempts).toHaveLength(1);
      const json = serializeBackup(beforeExport);
      expect(parseAndValidateBackup(json).ok).toBe(true);

      const v1Compat = JSON.parse(json) as Record<string, unknown>;
      v1Compat.schemaVersion = 1;
      delete v1Compat.patternAttempts;
      expect(parseAndValidateBackup(JSON.stringify(v1Compat)).ok).toBe(true);

      // Reject malformed / invalid schema without touching DB
      const badImport = await importValidatedBackup(repo, '{"schemaVersion":99,"cards":"bad"}');
      expect(badImport.ok).toBe(false);

      // Reset & restore backup atomically
      await repo.resetAllProgress();
      const afterReset = await repo.getAllState();
      expect(afterReset.reviewLogs).toHaveLength(0);
      expect(afterReset.extractedChunks).toHaveLength(0);

      const restored = await importValidatedBackup(repo, json);
      expect(restored.ok).toBe(true);
      if (restored.ok) {
        expect(restored.state.reviewLogs).toHaveLength(1);
        expect(restored.state.extractedChunks).toHaveLength(1);
        expect(restored.state.patternAttempts).toHaveLength(1);
      }
    } finally {
      await repo.close();
    }
  });
});

import { BackupPayloadSchema, type BackupPayload } from "../../data/schemas";
import type { FullLearningState, LearningRepository } from "./repository";

const MAX_BACKUP_BYTES = 10 * 1024 * 1024; // 10 MB hard cap (NFR-06)

export function serializeBackup(state: FullLearningState): string {
  const payload: BackupPayload = {
    schemaVersion: 2,
    exportedAt: new Date().toISOString(),
    deviceId: state.userSettings.deviceId,
    cards: state.cards,
    reviewLogs: state.reviewLogs,
    toneTrials: state.toneTrials,
    extractedChunks: state.extractedChunks,
    patternAttempts: state.patternAttempts,
    userSettings: state.userSettings,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAndValidateBackup(rawJson: string): {
  ok: true;
  payload: BackupPayload;
} | {
  ok: false;
  errorEs: string;
} {
  if (typeof rawJson !== "string" || rawJson.trim().length === 0) {
    return { ok: false, errorEs: "El archivo está vacío." };
  }
  if (rawJson.length > MAX_BACKUP_BYTES) {
    return { ok: false, errorEs: "El archivo supera el tamaño máximo seguro de 10 MB." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson, (key, value) => {
      if (key === "__proto__" || key === "constructor" || key === "prototype") {
        return undefined;
      }
      return value;
    });
  } catch {
    return { ok: false, errorEs: "El archivo no contiene JSON válido." };
  }

  const validated = BackupPayloadSchema.safeParse(parsed);
  if (!validated.success) {
    const firstIssue = validated.error.issues[0];
    const path = firstIssue?.path.join(".") || "raíz";
    return {
      ok: false,
      errorEs: `Esquema de copia de seguridad inválido (${path}): ${firstIssue?.message ?? "formato incorrecto"}.`,
    };
  }

  return { ok: true, payload: validated.data };
}

export async function importValidatedBackup(
  repository: LearningRepository,
  rawJson: string,
): Promise<{ ok: true; state: FullLearningState } | { ok: false; errorEs: string }> {
  const parsed = parseAndValidateBackup(rawJson);
  if (!parsed.ok) return parsed;

  const nextState: FullLearningState = {
    cards: parsed.payload.cards,
    reviewLogs: parsed.payload.reviewLogs,
    toneTrials: parsed.payload.toneTrials,
    extractedChunks: parsed.payload.extractedChunks,
    patternAttempts: parsed.payload.patternAttempts ?? [],
    userSettings: parsed.payload.userSettings,
  };

  await repository.replaceAllData(nextState);
  const refreshed = await repository.getAllState();
  return { ok: true, state: refreshed };
}

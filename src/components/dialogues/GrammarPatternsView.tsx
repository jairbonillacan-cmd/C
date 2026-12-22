import { useEffect, useMemo, useState } from "react";
import {
  ALL_GRAMMAR_PATTERNS,
  type PatternChunkToken,
} from "../../data/curriculumIndex";
import type { StudyModuleNumber } from "../../data/schemas";
import { getPatternModuleNumber } from "../../domain/curriculum/levelRoadmap";
import type { PatternMasteryStat } from "../../domain/metrics/skillRadar";
import { hasActiveSandhi, resolveToneSandhi } from "../../domain/phonology/toneSandhi";
import { audioPlayer } from "../../services/audio/audioPlayer";

interface GrammarPatternsViewProps {
  patternMastery: Readonly<Record<string, PatternMasteryStat>>;
  playbackRate: 0.8 | 1 | 1.15;
  initialModuleFilter?: "all" | StudyModuleNumber;
  onRecordPatternAttempt: (attempt: {
    patternId: string;
    exerciseId: string;
    correct: boolean;
  }) => Promise<void>;
}

function deterministicShuffle<T extends { id: string }>(
  items: readonly T[],
  seedStr: string,
): T[] {
  const arr = [...items];
  let seed = seedStr.split("").reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 13);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 31 + 7) % 9973;
    const j = seed % (i + 1);
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  // Ensure shuffled order differs from canonical order whenever length >= 2
  const sameAsOriginal = arr.every((item, idx) => item.id === items[idx]?.id);
  if (sameAsOriginal && arr.length >= 2) {
    const first = arr.shift()!;
    arr.push(first);
  }
  return arr;
}

/**
 * Lemma-inspired Pattern-by-Pattern Grammar trainer:
 * tracks live mastery % per Level 0-1 structure and trains active sentence assembly by chunks.
 */
const MODULE_FILTER_OPTIONS: readonly ("all" | StudyModuleNumber)[] = ["all", 1, 2, 3, 4, 5];

export function GrammarPatternsView({
  patternMastery,
  playbackRate,
  initialModuleFilter = "all",
  onRecordPatternAttempt,
}: GrammarPatternsViewProps) {
  const [moduleFilter, setModuleFilter] = useState<"all" | StudyModuleNumber>(initialModuleFilter);
  const [selectedPatternId, setSelectedPatternId] = useState(ALL_GRAMMAR_PATTERNS[0]!.id);
  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [assembledIds, setAssembledIds] = useState<string[]>([]);
  const [checkedStatus, setCheckedStatus] = useState<"idle" | "correct" | "wrong">("idle");

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
    if (initialModuleFilter !== "all") {
      const first = ALL_GRAMMAR_PATTERNS.find(
        (p) => getPatternModuleNumber(p) === initialModuleFilter,
      );
      if (first) {
        setSelectedPatternId(first.id);
        setExerciseIdx(0);
        setAssembledIds([]);
        setCheckedStatus("idle");
      }
    }
  }, [initialModuleFilter]);

  const filteredPatterns = useMemo(() => {
    if (moduleFilter === "all") return ALL_GRAMMAR_PATTERNS;
    return ALL_GRAMMAR_PATTERNS.filter((p) => getPatternModuleNumber(p) === moduleFilter);
  }, [moduleFilter]);

  const pattern =
    filteredPatterns.find((p) => p.id === selectedPatternId) ??
    filteredPatterns[0] ??
    ALL_GRAMMAR_PATTERNS[0]!;
  const exercise = pattern.exercises[exerciseIdx % pattern.exercises.length]!;

  const shuffledTokens = useMemo(
    () => deterministicShuffle(exercise.tokens, exercise.id),
    [exercise],
  );

  const tokenMap = useMemo(
    () => new Map(exercise.tokens.map((t) => [t.id, t])),
    [exercise],
  );

  const assembledTokens: PatternChunkToken[] = assembledIds
    .map((id) => tokenMap.get(id))
    .filter((t): t is PatternChunkToken => Boolean(t));

  const remainingTokens = shuffledTokens.filter((t) => !assembledIds.includes(t.id));

  const selectPattern = (id: string) => {
    setSelectedPatternId(id);
    setExerciseIdx(0);
    setAssembledIds([]);
    setCheckedStatus("idle");
  };

  const handleCheck = async () => {
    if (assembledTokens.length !== exercise.tokens.length) return;
    const builtHanzi = assembledTokens.map((t) => t.hanzi).join("");
    const isCorrect = builtHanzi === exercise.targetHanzi;
    setCheckedStatus(isCorrect ? "correct" : "wrong");

    await onRecordPatternAttempt({
      patternId: pattern.id,
      exerciseId: exercise.id,
      correct: isCorrect,
    });

    const allSyllables = exercise.tokens.flatMap((t) => t.syllables);
    void audioPlayer.play({
      text: exercise.targetHanzi,
      syllables: allSyllables,
      rate: playbackRate,
    });
  };

  const handleNextExercise = () => {
    setExerciseIdx((idx) => (idx + 1) % pattern.exercises.length);
    setAssembledIds([]);
    setCheckedStatus("idle");
  };

  const resolvedCorrect = useMemo(
    () => resolveToneSandhi(exercise.tokens.flatMap((t) => t.syllables)),
    [exercise],
  );

  const stat = patternMastery[pattern.id];

  return (
    <div className="c-grid-2">
      {/* Lista de los 16 patrones con filtro por módulo y barra individual de dominio */}
      <div className="content-box border-hairline padding-16 gap-12">
        <div className="simple-container direction-column gap-8">
          <div>
            <span className="label-small primary-text">ENTRENAMIENTO POR ESTRUCTURAS</span>
            <h2 className="title-medium">
              {ALL_GRAMMAR_PATTERNS.length} Patrones núcleo (Módulos 1–5)
            </h2>
            <p className="body-small on-surface-variant-text" style={{ margin: "4px 0 0" }}>
              Ensambla oraciones reales por bloques (<em>chunks</em>) para interiorizar el orden
              sintáctico del mandarín sin traducir palabra por palabra.
            </p>
          </div>
          <div className="simple-container gap-4 flex-wrap" role="group" aria-label="Filtrar patrones por módulo">
            {MODULE_FILTER_OPTIONS.map((m) => (
              <button
                key={`pm-${String(m)}`}
                type="button"
                className={
                  moduleFilter === m
                    ? "style-7 primary-container on-primary-container-text rounded"
                    : "style-6 rounded"
                }
                style={{ padding: "3px 9px", fontSize: 12 }}
                onClick={() => {
                  setModuleFilter(m);
                  const nextList =
                    m === "all"
                      ? ALL_GRAMMAR_PATTERNS
                      : ALL_GRAMMAR_PATTERNS.filter((p) => getPatternModuleNumber(p) === m);
                  if (nextList[0]) selectPattern(nextList[0].id);
                }}
              >
                {m === "all" ? "Todos" : `M${m}`}
              </button>
            ))}
          </div>
        </div>

        <div className="simple-container direction-column gap-8">
          {filteredPatterns.map((pat) => {
            const pStat = patternMastery[pat.id];
            const pct = pStat?.masteryPercent ?? 0;
            const isSelected = pat.id === pattern.id;
            return (
              <button
                key={pat.id}
                type="button"
                className={
                  isSelected
                    ? "content-box padding-12 gap-6 c-protocol-card primary-container on-primary-container-text"
                    : "content-box surface-container padding-12 gap-6 c-protocol-card"
                }
                onClick={() => selectPattern(pat.id)}
              >
                <div className="simple-container justify-between align-center gap-8" style={{ inlineSize: "100%" }}>
                  <strong className="title-small" lang="zh-Hans">
                    {pat.formula}
                  </strong>
                  <span className="label-small tabular-nums">{pct}%</span>
                </div>
                <span className="body-small" style={{ opacity: 0.9 }}>
                  {pat.titleEs}
                </span>
                <div className="c-stacked-bar" style={{ blockSize: 6 }} aria-hidden="true">
                  <div className="c-stacked-seg--l2" style={{ inlineSize: `${pct}%` }} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Área activa de ensamblaje sintáctico */}
      <article className="content-box border-hairline padding-24 gap-16">
        <div className="simple-container justify-between align-center flex-wrap gap-8">
          <span className="c-role-pill c-role-pill--semantic">{pattern.levelTag}</span>
          <span className="label-small on-surface-variant-text tabular-nums">
            Dominio actual: <strong>{stat?.masteryPercent ?? 0}%</strong> · Ejercicio{" "}
            {(exerciseIdx % pattern.exercises.length) + 1}/{pattern.exercises.length}
          </span>
        </div>

        <div>
          <h2 className="title-large" lang="zh-Hans">
            {pattern.formula}
          </h2>
          <p className="body-small on-surface-variant-text" style={{ margin: "4px 0 0" }}>
            {pattern.explanationEs}
          </p>
          <p className="body-small" style={{ color: "var(--c-tone-3)", margin: "6px 0 0" }}>
            <strong>Trampa del español:</strong> {pattern.spanishTrapEs}
          </p>
        </div>

        <div className="content-box surface-container padding-16 gap-12">
          <strong className="title-medium">{exercise.promptEs}</strong>

          {/* Zona de oración construida */}
          <div
            className="content-box border-hairline padding-12"
            style={{ minBlockSize: 64, justifyContent: "center" }}
            aria-label="Oración ensamblada"
          >
            {assembledTokens.length === 0 ? (
              <span className="body-small on-surface-variant-text">
                Toca los bloques en orden para ensamblar la oración en mandarín…
              </span>
            ) : (
              <div className="simple-container gap-8 flex-wrap">
                {assembledTokens.map((tok) => (
                  <button
                    key={`asm-${tok.id}`}
                    type="button"
                    className="style-7 primary-container on-primary-container-text rounded"
                    disabled={checkedStatus !== "idle"}
                    onClick={() =>
                      setAssembledIds((prev) => prev.filter((id) => id !== tok.id))
                    }
                  >
                    <span lang="zh-Hans" style={{ fontSize: 20 }}>
                      {tok.hanzi}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Banco de chunks disponibles */}
          <div className="simple-container gap-8 flex-wrap" role="group" aria-label="Bloques disponibles">
            {remainingTokens.map((tok) => (
              <button
                key={`bank-${tok.id}`}
                type="button"
                className="style-6 rounded"
                disabled={checkedStatus !== "idle"}
                onClick={() => setAssembledIds((prev) => [...prev, tok.id])}
              >
                <span lang="zh-Hans" style={{ fontSize: 19, marginInlineEnd: 6 }}>
                  {tok.hanzi}
                </span>
                <span className="label-small on-surface-variant-text">{tok.glossEs}</span>
              </button>
            ))}
          </div>

          {/* Acciones de comprobación o feedback */}
          {checkedStatus === "idle" ? (
            <div className="simple-container justify-between align-center flex-wrap gap-8">
              <button
                type="button"
                className="style-6 rounded"
                disabled={assembledIds.length === 0}
                onClick={() => setAssembledIds([])}
              >
                Limpiar
              </button>
              <button
                type="button"
                className="style-7 primary-container on-primary-container-text rounded"
                disabled={assembledTokens.length !== exercise.tokens.length}
                onClick={() => void handleCheck()}
              >
                Comprobar estructura
              </button>
            </div>
          ) : (
            <div className="simple-container direction-column gap-10" aria-live="polite">
              <strong
                style={{
                  color: checkedStatus === "correct" ? "var(--c-tone-2)" : "var(--c-tone-4)",
                }}
              >
                {checkedStatus === "correct"
                  ? `¡Correcto! ${exercise.targetHanzi}`
                  : `Orden natural: ${exercise.targetHanzi}`}
              </strong>
              <div className="title-small">
                {resolvedCorrect.map((s, idx) => (
                  <span key={idx} className={`c-tone-${s.surfaceTone}`} style={{ marginInlineEnd: 6 }}>
                    {s.surfacePinyin}
                  </span>
                ))}
              </div>
              {hasActiveSandhi(resolvedCorrect) && (
                <span className="c-sandhi-tag">
                  Sandhi en la oración: {resolvedCorrect.map((s) => s.lexicalPinyin).join(" ")} →{" "}
                  {resolvedCorrect.map((s) => s.surfacePinyin).join(" ")}
                </span>
              )}
              <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
                {exercise.noteEs}
              </p>
              <div className="simple-container justify-between align-center flex-wrap gap-8">
                <button
                  type="button"
                  className="style-6 rounded"
                  onClick={() =>
                    void audioPlayer.play({
                      text: exercise.targetHanzi,
                      syllables: exercise.tokens.flatMap((t) => t.syllables),
                      rate: playbackRate,
                    })
                  }
                >
                  Escuchar de nuevo
                </button>
                <button
                  type="button"
                  className="style-7 primary-container on-primary-container-text rounded"
                  onClick={handleNextExercise}
                >
                  Siguiente oración →
                </button>
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

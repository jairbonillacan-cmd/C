import { useEffect, useMemo, useState, type RefObject } from "react";
import { closeModal } from "devand-ui";
import { ALL_GRAMMAR_PATTERNS, ALL_LEXEMES } from "../../data/curriculumIndex";
import type { StudyModuleNumber } from "../../data/schemas";
import {
  BASIC_LEVELS,
  buildLevelCheckpointQuestions,
  evaluateLevelCheckpoint,
  type LevelCheckpointQuestion,
} from "../../domain/curriculum/levelRoadmap";
import { useAccessibleDialogRef } from "../../hooks/useDevandUI";
import { audioPlayer } from "../../services/audio/audioPlayer";
import { SegmentedProgressBar } from "../layout/SegmentedProgressBar";

interface LevelCheckpointDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  moduleNumber: StudyModuleNumber | null;
  playbackRate: 0.8 | 1 | 1.15;
  onClose: () => void;
  onFocusModuleSrs: (modNum: StudyModuleNumber) => void;
}

export function LevelCheckpointDialog({
  dialogRef,
  moduleNumber,
  playbackRate,
  onClose,
  onFocusModuleSrs,
}: LevelCheckpointDialogProps) {
  useAccessibleDialogRef(dialogRef);

  const [seed, setSeed] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedByQuestionId, setSelectedByQuestionId] = useState<Record<string, string>>({});
  const [showSummary, setShowSummary] = useState(false);

  // Reset checkpoint session whenever a different module is opened
  useEffect(() => {
    setSeed(0);
    setQuestionIndex(0);
    setSelectedByQuestionId({});
    setShowSummary(false);
  }, [moduleNumber]);

  // Modern Web Guidance fallback for browsers without native <dialog closedby="any"> support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        audioPlayer.stop();
        void closeModal(dialog);
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [dialogRef]);

  const activeModule: StudyModuleNumber = moduleNumber ?? 1;
  const levelMeta = BASIC_LEVELS[activeModule]!;

  const questions = useMemo<LevelCheckpointQuestion[]>(() => {
    if (!moduleNumber) return [];
    return buildLevelCheckpointQuestions({
      moduleNumber,
      lexemes: ALL_LEXEMES,
      patterns: ALL_GRAMMAR_PATTERNS,
      seed,
    });
  }, [moduleNumber, seed]);

  const currentQuestion = questions[questionIndex] ?? null;
  const currentSelected = currentQuestion ? selectedByQuestionId[currentQuestion.id] : undefined;
  const isAnswered = currentSelected !== undefined;

  const evaluation = useMemo(
    () => evaluateLevelCheckpoint(questions, selectedByQuestionId),
    [questions, selectedByQuestionId],
  );

  const handleClose = () => {
    audioPlayer.stop();
    const dialog = dialogRef.current;
    if (dialog?.open) {
      if (typeof dialog.close === "function") {
        void closeModal(dialog);
      } else {
        dialog.removeAttribute("open");
      }
    }
    onClose();
  };

  const handlePlayQuestionAudio = (question: LevelCheckpointQuestion) => {
    if (!question.syllables || question.syllables.length === 0) return;
    const spokenText = question.syllables.map((s) => s.hanzi).join("");
    void audioPlayer.play({
      text: spokenText,
      audioKey: question.audioKey,
      syllables: question.syllables,
      rate: playbackRate,
    });
  };

  const handleSelectOption = (optionId: string) => {
    if (!currentQuestion || isAnswered) return;
    setSelectedByQuestionId((prev) => ({
      ...prev,
      [currentQuestion.id]: optionId,
    }));
  };

  const handleNext = () => {
    audioPlayer.stop();
    if (questionIndex + 1 < questions.length) {
      setQuestionIndex((idx) => idx + 1);
    } else {
      setShowSummary(true);
    }
  };

  const handleRestartNewSet = () => {
    audioPlayer.stop();
    setSeed((s) => s + 1);
    setQuestionIndex(0);
    setSelectedByQuestionId({});
    setShowSummary(false);
  };

  const answeredCount = Object.keys(selectedByQuestionId).length;

  return (
    <dialog
      ref={dialogRef}
      className="du-dialog du-dialog--stage"
      aria-labelledby="checkpoint-dialog-title"
      onClose={() => {
        audioPlayer.stop();
        onClose();
      }}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div
        className="c-modal-card simple-container direction-column gap-16"
        style={{ inlineSize: "min(94dvw, 600px)" }}
      >
        <div className="simple-container justify-between align-start gap-12">
          <div>
            <span className="label-small primary-text">
              CHEQUEO DIAGNÓSTICO · {levelMeta.code} · {levelMeta.cefrTag}
            </span>
            <h1 id="checkpoint-dialog-title" className="title-large" style={{ margin: "2px 0 0" }}>
              Chequeo de nivel · {levelMeta.shortLabelEs}: {levelMeta.titleEs}
            </h1>
          </div>
          <button
            type="button"
            className="style-6 rounded"
            autoFocus
            onClick={handleClose}
          >
            Cerrar
          </button>
        </div>

        {moduleNumber && questions.length > 0 && !showSummary && currentQuestion && (
          <>
            <div className="simple-container direction-column gap-8">
              <div className="simple-container justify-between align-center flex-wrap gap-8">
                <span className="c-role-pill c-role-pill--semantic">
                  {currentQuestion.skillLabelEs}
                </span>
                <span className="label-small on-surface-variant-text tabular-nums">
                  Pregunta {questionIndex + 1} de {questions.length}
                </span>
              </div>
              <SegmentedProgressBar
                completed={answeredCount}
                total={questions.length}
                labelEs="Progreso del chequeo de nivel"
              />
            </div>

            <div className="content-box surface-container padding-16 gap-12">
              <p className="body-medium" style={{ margin: 0, fontWeight: 600 }}>
                {currentQuestion.promptEs}
              </p>

              {currentQuestion.hanziStimulus && (
                <div
                  className="simple-container direction-column align-center gap-8"
                  style={{ paddingBlock: 8, textAlign: "center" }}
                >
                  <span className="c-hanzi-xl" lang="zh-Hans">
                    {currentQuestion.hanziStimulus}
                  </span>
                  {currentQuestion.hintEs && (
                    <span className="body-small on-surface-variant-text">
                      {currentQuestion.hintEs}
                    </span>
                  )}
                </div>
              )}

              {!currentQuestion.hanziStimulus && currentQuestion.hintEs && (
                <span className="body-small on-surface-variant-text">
                  {currentQuestion.hintEs}
                </span>
              )}

              {currentQuestion.syllables && currentQuestion.syllables.length > 0 && (
                <div className="simple-container justify-center">
                  <button
                    type="button"
                    className="style-6 rounded"
                    onClick={() => handlePlayQuestionAudio(currentQuestion)}
                  >
                    Escuchar audio
                  </button>
                </div>
              )}

              <div
                className="c-checkpoint-options"
                role="group"
                aria-label="Opciones de respuesta del chequeo"
              >
                {currentQuestion.options.map((opt) => {
                  const isPicked = currentSelected === opt.id;
                  const isCorrectOpt = opt.id === currentQuestion.correctOptionId;
                  const optionStyle: React.CSSProperties = {};
                  if (isAnswered) {
                    if (isCorrectOpt) {
                      optionStyle.borderColor = "var(--c-tone-2)";
                      optionStyle.background =
                        "color-mix(in oklab, var(--c-tone-2) 15%, var(--md-sys-color-surface-container-low))";
                    } else if (isPicked) {
                      optionStyle.borderColor = "var(--c-tone-4)";
                      optionStyle.background =
                        "color-mix(in oklab, var(--c-tone-4) 15%, var(--md-sys-color-surface-container-low))";
                    }
                  }
                  const hasHanzi =
                    currentQuestion.kind === "pattern_structure" ||
                    currentQuestion.kind === "contextual_cloze";

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      className={`c-rating-btn ${isPicked && !isCorrectOpt ? "anim-error-shake" : ""}`}
                      style={optionStyle}
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(opt.id)}
                    >
                      <span
                        className={hasHanzi ? "c-hanzi-md" : "title-small"}
                        lang={hasHanzi ? "zh-Hans" : undefined}
                      >
                        {opt.label}
                      </span>
                      {opt.sublabel && (
                        <span className="label-small on-surface-variant-text">
                          {opt.sublabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="simple-container direction-column gap-12 top-margin-4" aria-live="polite">
                  <strong
                    style={{
                      color:
                        currentSelected === currentQuestion.correctOptionId
                          ? "var(--c-tone-2)"
                          : "var(--c-tone-4)",
                    }}
                  >
                    {currentSelected === currentQuestion.correctOptionId
                      ? "Respuesta precisa"
                      : "Punto útil para reforzar"}
                  </strong>
                  <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
                    {currentQuestion.explanationEs}
                  </p>
                  <div className="simple-container justify-right">
                    <button
                      type="button"
                      className="style-7 primary-container on-primary-container-text rounded animation-spring-pop"
                      onClick={handleNext}
                    >
                      {questionIndex + 1 < questions.length
                        ? "Siguiente pregunta →"
                        : "Ver diagnóstico por habilidad →"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {moduleNumber && showSummary && (
          <div className="simple-container direction-column gap-16" aria-live="polite">
            <div className="content-box surface-container padding-16 gap-8">
              <div className="simple-container justify-between align-center flex-wrap gap-8">
                <span className="label-small primary-text">DIAGNÓSTICO MULTIMODAL (SIN PENALIZACIÓN)</span>
                <strong className="title-large tabular-nums">
                  {evaluation.correctCount}/{evaluation.totalQuestions} ({evaluation.accuracyPercent}%)
                </strong>
              </div>
              <p className="body-medium" style={{ margin: 0 }}>
                {evaluation.diagnosticSummaryEs}
              </p>
              <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
                <strong>Siguiente paso sugerido:</strong> {evaluation.recommendedNextStepEs}
              </p>
            </div>

            <div className="simple-container direction-column gap-10">
              <strong className="title-small">Desglose por habilidad cognitiva</strong>
              {evaluation.bySkill.map((skill) => {
                const pct = Math.round((skill.correct / Math.max(1, skill.total)) * 100);
                return (
                  <div key={skill.skillAxis} className="simple-container direction-column gap-4">
                    <div className="simple-container justify-between align-center body-small tabular-nums">
                      <span>{skill.skillLabelEs}</span>
                      <strong>
                        {skill.correct}/{skill.total} ({pct}%)
                      </strong>
                    </div>
                    <progress
                      className="c-progress"
                      max={skill.total}
                      value={skill.correct}
                      aria-label={`${skill.skillLabelEs}: ${skill.correct} de ${skill.total}`}
                    />
                  </div>
                );
              })}
            </div>

            <div className="simple-container justify-between align-center flex-wrap gap-8">
              <button
                type="button"
                className="style-6 rounded"
                onClick={handleRestartNewSet}
              >
                Probar otro set (5 preguntas)
              </button>
              <div className="simple-container gap-8 flex-wrap">
                <button
                  type="button"
                  className="style-7 primary-container on-primary-container-text rounded"
                  onClick={() => {
                    handleClose();
                    onFocusModuleSrs(moduleNumber);
                  }}
                >
                  Practicar SRS de {levelMeta.code} →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}

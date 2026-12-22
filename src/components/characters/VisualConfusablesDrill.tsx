import { useState } from "react";
import { VISUAL_CONFUSABLE_SETS } from "../../data/curriculumIndex";
import { audioPlayer } from "../../services/audio/audioPlayer";

interface VisualConfusablesDrillProps {
  playbackRate: 0.8 | 1 | 1.15;
  onOpenTracer: (glyph: string, originEl: HTMLElement | null) => void;
}

export function VisualConfusablesDrill({
  playbackRate,
  onOpenTracer,
}: VisualConfusablesDrillProps) {
  const [setIndex, setSetIndex] = useState(0);
  const [targetOptionIndex, setTargetOptionIndex] = useState(1);
  const [pickedHanzi, setPickedHanzi] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const currentSet = VISUAL_CONFUSABLE_SETS[setIndex]!;
  const target = currentSet.options[targetOptionIndex] ?? currentSet.options[0]!;

  const selectSet = (nextSetIdx: number, nextOptIdx?: number) => {
    const safeSetIdx = nextSetIdx % VISUAL_CONFUSABLE_SETS.length;
    const setLen = VISUAL_CONFUSABLE_SETS[safeSetIdx]!.options.length;
    const chosenTarget =
      nextOptIdx !== undefined
        ? nextOptIdx % setLen
        : Math.floor(Math.random() * setLen);
    setSetIndex(safeSetIdx);
    setTargetOptionIndex(chosenTarget);
    setPickedHanzi(null);
  };

  const handlePick = (hanzi: string) => {
    if (pickedHanzi !== null) return;
    setPickedHanzi(hanzi);
    setScore((prev) => ({
      correct: prev.correct + (hanzi === target.hanzi ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  return (
    <div className="c-study-stage simple-container direction-column gap-16">
      <div className="content-box border-hairline padding-24 gap-16">
        <div className="simple-container justify-between align-center flex-wrap gap-8">
          <div>
            <span className="label-small primary-text">
              ENTRENAMIENTO VISUAL VWFA · DISCRIMINACIÓN FINA DE TRAZOS
            </span>
            <h2 className="title-large">
              Confusables visuales frecuentes ({VISUAL_CONFUSABLE_SETS.length} tríos)
            </h2>
            <p className="body-small on-surface-variant-text" style={{ margin: "4px 0 0" }}>
              Entrena el reconocimiento rápido por forma estructural (sin depender del pinyin) en tríos
              que suelen confundirse al empezar.
            </p>
          </div>
          {score.total > 0 && (
            <span className="c-role-pill c-role-pill--semantic tabular-nums">
              Aciertos: {score.correct}/{score.total} (
              {Math.round((score.correct / score.total) * 100)}%)
            </span>
          )}
        </div>

        {/* Selector de familia confusable */}
        <div className="simple-container gap-8 flex-wrap" role="group" aria-label="Trío de caracteres confusables">
          {VISUAL_CONFUSABLE_SETS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              className={
                idx === setIndex
                  ? "style-7 primary-container on-primary-container-text rounded"
                  : "style-6 rounded"
              }
              onClick={() => selectSet(idx)}
            >
              <span lang="zh-Hans">{item.options.map((o) => o.hanzi).join(" · ")}</span>
            </button>
          ))}
        </div>

        {/* Tarjeta de discriminación */}
        <div className="content-box surface-container padding-20 gap-16">
          <div className="simple-container direction-column align-center gap-8" style={{ textAlign: "center" }}>
            <span className="label-small on-surface-variant-text">SELECCIONA EL CARÁCTER PARA:</span>
            <strong className="headline-small">{target.meaningEs}</strong>
            <span className="body-small on-surface-variant-text">
              Pista visual: {currentSet.hintEs}
            </span>
            <button
              type="button"
              className="style-6 rounded"
              onClick={() =>
                void audioPlayer.play({
                  text: target.hanzi,
                  rate: playbackRate,
                })
              }
            >
              Escuchar pronunciación
            </button>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 12,
            }}
            role="group"
            aria-label="Opciones visuales de Hanzi"
          >
            {currentSet.options.map((opt) => {
              const isPicked = pickedHanzi === opt.hanzi;
              const isAnswer = opt.hanzi === target.hanzi;
              let borderStyle: React.CSSProperties = {};
              if (pickedHanzi !== null) {
                if (isAnswer) {
                  borderStyle = {
                    borderColor: "var(--c-tone-2)",
                    background:
                      "color-mix(in oklab, var(--c-tone-2) 14%, var(--md-sys-color-surface-container-low))",
                  };
                } else if (isPicked) {
                  borderStyle = {
                    borderColor: "var(--c-tone-4)",
                    background:
                      "color-mix(in oklab, var(--c-tone-4) 14%, var(--md-sys-color-surface-container-low))",
                  };
                }
              }

              return (
                <button
                  key={opt.hanzi}
                  type="button"
                  className={`c-rating-btn ${isPicked && !isAnswer ? "anim-error-shake" : ""}`}
                  style={{ paddingBlock: 18, ...borderStyle }}
                  disabled={pickedHanzi !== null}
                  onClick={() => handlePick(opt.hanzi)}
                >
                  <span className="c-hanzi-xl" lang="zh-Hans">
                    {opt.hanzi}
                  </span>
                  {pickedHanzi !== null && (
                    <span className="label-small on-surface-variant-text">
                      {opt.pinyin} · {opt.meaningEs}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {pickedHanzi !== null && (
            <div className="simple-container direction-column gap-12" aria-live="polite">
              <strong
                style={{
                  color: pickedHanzi === target.hanzi ? "var(--c-tone-2)" : "var(--c-tone-4)",
                }}
              >
                {pickedHanzi === target.hanzi
                  ? `Correcto: ${target.hanzi} (${target.pinyin}) = ${target.meaningEs}`
                  : `Elegiste ${pickedHanzi} · El carácter para «${target.meaningEs}» es ${target.hanzi} (${target.pinyin})`}
              </strong>
              <p className="body-medium on-surface-variant-text" style={{ margin: 0 }}>
                <strong>Diferencia clave:</strong> {currentSet.differenceEs}
              </p>

              <div className="simple-container justify-between align-center flex-wrap gap-8">
                <div className="simple-container gap-8 flex-wrap">
                  {currentSet.options.map((opt) => (
                    <button
                      key={`trace-${opt.hanzi}`}
                      type="button"
                      className="style-6 rounded"
                      onClick={(e) => onOpenTracer(opt.hanzi, e.currentTarget)}
                    >
                      Trazar <span lang="zh-Hans">{opt.hanzi}</span>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="style-7 primary-container on-primary-container-text rounded animation-spring-pop"
                  onClick={() => selectSet(setIndex + 1)}
                >
                  Siguiente trío →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

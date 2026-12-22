import { useCallback, useState } from "react";
import { SPANISH_MINIMAL_PAIRS } from "../../data/curriculumIndex";
import { resolveToneSandhi } from "../../domain/phonology/toneSandhi";
import { audioPlayer } from "../../services/audio/audioPlayer";

interface SpanishMinimalPairsDrillProps {
  speakerId: string;
  playbackRate: 0.8 | 1 | 1.15;
}

export function SpanishMinimalPairsDrill({
  speakerId,
  playbackRate,
}: SpanishMinimalPairsDrillProps) {
  const [pairIndex, setPairIndex] = useState(0);
  const [targetSide, setTargetSide] = useState<"left" | "right">("left");
  const [chosenSide, setChosenSide] = useState<"left" | "right" | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const pair = SPANISH_MINIMAL_PAIRS[pairIndex]!;
  const targetItem = targetSide === "left" ? pair.left : pair.right;

  const playItem = useCallback(
    (side: "left" | "right") => {
      const item = side === "left" ? pair.left : pair.right;
      void audioPlayer.play({
        text: item.hanzi,
        speakerId,
        syllables: item.syllables,
        rate: playbackRate,
      });
    },
    [pair, playbackRate, speakerId],
  );

  const startNextRound = (nextIdx?: number) => {
    const idx = nextIdx ?? (pairIndex + 1) % SPANISH_MINIMAL_PAIRS.length;
    const nextSide: "left" | "right" = Math.random() < 0.5 ? "left" : "right";
    setPairIndex(idx);
    setTargetSide(nextSide);
    setChosenSide(null);

    const nextPair = SPANISH_MINIMAL_PAIRS[idx]!;
    const item = nextSide === "left" ? nextPair.left : nextPair.right;
    void audioPlayer.play({
      text: item.hanzi,
      speakerId,
      syllables: item.syllables,
      rate: playbackRate,
    });
  };

  const handleAnswer = (picked: "left" | "right") => {
    if (chosenSide !== null) return;
    setChosenSide(picked);
    setScore((prev) => ({
      correct: prev.correct + (picked === targetSide ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const leftPinyin = resolveToneSandhi(pair.left.syllables)
    .map((s) => s.surfacePinyin)
    .join(" ");
  const rightPinyin = resolveToneSandhi(pair.right.syllables)
    .map((s) => s.surfacePinyin)
    .join(" ");

  return (
    <div className="content-box border-hairline padding-24 gap-16">
      <div className="simple-container justify-between align-center flex-wrap gap-8">
        <div>
          <span className="label-small primary-text">
            MINI-DRILL AUDITIVO · {pair.categoryEs.toUpperCase()}
          </span>
          <h2 className="title-large">Contraste de Pares Mínimos ({pair.contrastLabel})</h2>
          <p className="body-small on-surface-variant-text" style={{ margin: "4px 0 0" }}>
            {pair.explanationEs}
          </p>
        </div>
        {score.total > 0 && (
          <span className="c-role-pill c-role-pill--semantic tabular-nums">
            Sesión: {score.correct}/{score.total} ({Math.round((score.correct / score.total) * 100)}%)
          </span>
        )}
      </div>

      {/* Selector de contraste */}
      <div className="simple-container gap-8 flex-wrap" role="group" aria-label="Elegir contraste consonántico o vocálico">
        {SPANISH_MINIMAL_PAIRS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={
              idx === pairIndex
                ? "style-7 primary-container on-primary-container-text rounded"
                : "style-6 rounded"
            }
            onClick={() => startNextRound(idx)}
          >
            {item.contrastLabel}
          </button>
        ))}
      </div>

      {/* Escucha a ciegas + 2 botones de discriminación */}
      <div className="content-box surface-container padding-16 gap-16">
        <div className="simple-container justify-center">
          <button
            type="button"
            className="style-7 primary-container on-primary-container-text rounded animation-spring-pop"
            onClick={() => playItem(targetSide)}
          >
            Escuchar sonido objetivo a ciegas
          </button>
        </div>

        <div className="c-grid-2" role="group" aria-label="Opciones del par mínimo">
          {(["left", "right"] as const).map((side) => {
            const item = side === "left" ? pair.left : pair.right;
            const py = side === "left" ? leftPinyin : rightPinyin;
            const isPicked = chosenSide === side;
            const isAnswer = side === targetSide;
            let borderStyle: React.CSSProperties = {};
            if (chosenSide !== null) {
              if (isAnswer) {
                borderStyle = {
                  borderColor: "var(--c-tone-2)",
                  background: "color-mix(in oklab, var(--c-tone-2) 14%, var(--md-sys-color-surface-container-low))",
                };
              } else if (isPicked) {
                borderStyle = {
                  borderColor: "var(--c-tone-4)",
                  background: "color-mix(in oklab, var(--c-tone-4) 14%, var(--md-sys-color-surface-container-low))",
                };
              }
            }
            return (
              <button
                key={side}
                type="button"
                className="c-rating-btn"
                style={{ paddingBlock: 14, ...borderStyle }}
                disabled={chosenSide !== null}
                onClick={() => handleAnswer(side)}
              >
                <span className="c-hanzi-md" lang="zh-Hans">
                  {item.hanzi}
                </span>
                <strong className="title-small">
                  {py} · {item.meaningEs}
                </strong>
                <span className="label-small on-surface-variant-text">{item.cueEs}</span>
              </button>
            );
          })}
        </div>

        {chosenSide !== null && (
          <div className="simple-container justify-between align-center flex-wrap gap-12" aria-live="polite">
            <strong
              style={{
                color: chosenSide === targetSide ? "var(--c-tone-2)" : "var(--c-tone-4)",
              }}
            >
              {chosenSide === targetSide
                ? `Correcto: oíste ${targetItem.hanzi} (${targetItem.cueEs})`
                : `Era ${targetItem.hanzi} (${targetItem.cueEs}) — compara ambos sonidos:`}
            </strong>
            <div className="simple-container gap-8 flex-wrap">
              <button type="button" className="style-6 rounded" onClick={() => playItem("left")}>
                Oír {pair.left.hanzi} ({leftPinyin})
              </button>
              <button type="button" className="style-6 rounded" onClick={() => playItem("right")}>
                Oír {pair.right.hanzi} ({rightPinyin})
              </button>
              <button
                type="button"
                className="style-7 primary-container on-primary-container-text rounded"
                onClick={() => startNextRound()}
              >
                Siguiente contraste →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

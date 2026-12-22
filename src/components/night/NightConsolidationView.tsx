import { useCallback, useEffect, useMemo, useState } from "react";
import { COMPONENT_BY_ID, LEXEME_BY_ID } from "../../data/curriculumIndex";
import type { ExtractedChunkRecord } from "../../data/schemas";
import { resolveToneSandhi } from "../../domain/phonology/toneSandhi";
import type { SrsCardRecord, SrsRatingValue } from "../../domain/srs/scheduler";
import { audioPlayer } from "../../services/audio/audioPlayer";
import { SegmentedProgressBar } from "../layout/SegmentedProgressBar";

interface NightConsolidationViewProps {
  nightQueue: readonly SrsCardRecord[];
  extractedChunks: readonly ExtractedChunkRecord[];
  onSubmitNightReview: (card: SrsCardRecord, rating: SrsRatingValue) => Promise<void>;
  onExitNightMode: () => void;
  onGoToDailySrs: () => void;
}

const MAX_NIGHT_SECONDS = 5 * 60; // Hard 5-minute soft cap

export function NightConsolidationView({
  nightQueue,
  extractedChunks,
  onSubmitNightReview,
  onExitNightMode,
  onGoToDailySrs,
}: NightConsolidationViewProps) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewedInSession, setReviewedInSession] = useState(0);

  const chunkMap = useMemo(
    () => new Map(extractedChunks.map((c) => [c.id, c])),
    [extractedChunks],
  );

  // Soft elapsed timer (never stressful — simply closes cleanly at 5 minutes)
  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSec((s) => Math.min(MAX_NIGHT_SECONDS, s + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const currentCard = elapsedSec < MAX_NIGHT_SECONDS ? (nightQueue[0] ?? null) : null;

  const currentItem = useMemo(() => {
    if (!currentCard) return null;
    if (currentCard.itemType === "lexeme") {
      const lex = LEXEME_BY_ID.get(currentCard.itemId);
      if (!lex) return null;
      return {
        hanzi: lex.hanzi,
        syllables: lex.syllables,
        meaningEs: lex.meaningEs,
        audioKey: lex.audioKey,
      };
    }
    if (currentCard.itemType === "chunk") {
      const ch = chunkMap.get(currentCard.itemId);
      if (!ch) return null;
      return {
        hanzi: ch.hanzi,
        syllables: ch.syllables,
        meaningEs: ch.meaningEs,
        audioKey: ch.audioKey,
      };
    }
    const comp = COMPONENT_BY_ID.get(currentCard.itemId);
    if (!comp) return null;
    return {
      hanzi: comp.glyph,
      syllables: [],
      meaningEs: `${comp.nameEs} (${comp.meaningEs})`,
      audioKey: "",
    };
  }, [chunkMap, currentCard]);

  useEffect(() => {
    setRevealed(false);
    if (currentItem && currentItem.syllables.length > 0) {
      void audioPlayer.play({
        text: currentItem.hanzi,
        audioKey: currentItem.audioKey,
        syllables: currentItem.syllables,
        rate: 0.85,
      });
    }
  }, [currentCard?.id, currentItem]);

  const handleRate = useCallback(
    async (rating: SrsRatingValue) => {
      if (!currentCard) return;
      await onSubmitNightReview(currentCard, rating);
      setReviewedInSession((n) => n + 1);
      setRevealed(false);
    },
    [currentCard, onSubmitNightReview],
  );

  // Keyboard shortcuts for effortless pre-sleep review (Space/Enter reveal, R audio, 1/2/3 rate)
  useEffect(() => {
    if (!currentCard || !currentItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.key === "r" || e.key === "R") && currentItem.syllables.length > 0) {
        e.preventDefault();
        void audioPlayer.play({
          text: currentItem.hanzi,
          audioKey: currentItem.audioKey,
          syllables: currentItem.syllables,
          rate: 0.85,
        });
      } else if (!revealed && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && (e.key === "1" || e.key === "2" || e.key === "3")) {
        e.preventDefault();
        void handleRate(Number(e.key) as SrsRatingValue);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentCard, currentItem, handleRate, revealed]);

  const mins = Math.floor(elapsedSec / 60);
  const secs = String(elapsedSec % 60).padStart(2, "0");
  const totalTonight = Math.max(1, reviewedInSession + nightQueue.length);

  return (
    <section className="c-study-stage simple-container direction-column gap-20">
      <div className="simple-container justify-between align-center flex-wrap gap-12">
        <div>
          <span className="label-medium primary-text">CONSOLIDACIÓN PRE-SUEÑO (SWS) · MÁX. 5 MIN</span>
          <h1 className="headline-small">Modo Consolidación Nocturna</h1>
        </div>
        <div className="simple-container gap-12 align-center">
          <span className="label-medium on-surface-variant-text tabular-nums">
            {mins}:{secs} / 5:00
          </span>
          <button type="button" className="style-6 rounded" onClick={onExitNightMode}>
            Salir del modo nocturno
          </button>
        </div>
      </div>

      {(nightQueue.length > 0 || reviewedInSession > 0) && (
        <SegmentedProgressBar
          completed={reviewedInSession}
          total={totalTonight}
          labelEs="Avance de la consolidación nocturna"
        />
      )}

      {!currentCard || !currentItem ? (
        <div className="content-box border-hairline padding-24 gap-16">
          {reviewedInSession > 0 ? (
            <>
              <h2 className="title-large">Trazas listas para consolidar esta noche</h2>
              <p className="body-medium on-surface-variant-text">
                Reactivaste suavemente {reviewedInSession} trazas vistas hoy sin añadir carga
                nueva. Dejar el aprendizaje descansar justo antes de dormir maximiza la
                consolidación en sueño profundo (Gais et al., 2006; Mazza et al., 2016). Descansa.
              </p>
              <div>
                <button
                  type="button"
                  className="style-7 primary-container on-primary-container-text rounded"
                  onClick={onExitNightMode}
                >
                  Cerrar sesión nocturna
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="title-large">Aún no hay trazas estudiadas hoy</h2>
              <p className="body-medium on-surface-variant-text">
                Por principio neurocientífico, el Modo Consolidación Nocturna <strong>nunca introduce
                vocabulario nuevo</strong> antes de dormir: solo reactiva suavemente los ítems que
                practicaste durante el día. Completa primero unas tarjetas del SRS diario y vuelve
                antes de acostarte.
              </p>
              <div className="simple-container gap-8 flex-wrap">
                <button
                  type="button"
                  className="style-7 primary-container on-primary-container-text rounded"
                  onClick={onGoToDailySrs}
                >
                  Ir al SRS Diario
                </button>
                <button type="button" className="style-6 rounded" onClick={onExitNightMode}>
                  Volver a Hoy
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <article className="content-box border-hairline padding-24 gap-20">
          <div className="simple-container justify-between align-center body-small on-surface-variant-text">
            <span>Cero ítems nuevos · Solo reactivación tranquila de hoy</span>
            <span className="tabular-nums">Pendientes hoy: {nightQueue.length}</span>
          </div>

          <div
            className="simple-container direction-column align-center gap-16"
            style={{ paddingBlock: 20, textAlign: "center" }}
          >
            <p className="body-medium on-surface-variant-text" style={{ margin: 0 }}>
              Escucha con calma y evoca su significado sin esfuerzo:
            </p>
            {currentItem.syllables.length > 0 && (
              <button
                type="button"
                className="style-7 primary-container on-primary-container-text rounded"
                onClick={() =>
                  void audioPlayer.play({
                    text: currentItem.hanzi,
                    audioKey: currentItem.audioKey,
                    syllables: currentItem.syllables,
                    rate: 0.85,
                  })
                }
              >
                Escuchar de nuevo (0.85×)
              </button>
            )}

            {!revealed ? (
              <button
                type="button"
                className="style-6 rounded top-margin-8"
                onClick={() => setRevealed(true)}
              >
                Ver respuesta
              </button>
            ) : (
              <div className="simple-container direction-column align-center gap-12 top-margin-8">
                <span className="c-hanzi-hero" lang="zh-Hans">
                  {currentItem.hanzi}
                </span>
                {currentItem.syllables.length > 0 && (
                  <span className="title-medium">
                    {resolveToneSandhi(currentItem.syllables).map((s, idx) => (
                      <span key={idx} className={`c-tone-${s.surfaceTone}`} style={{ marginInline: 4 }}>
                        {s.surfacePinyin}
                      </span>
                    ))}
                  </span>
                )}
                <strong className="title-large">{currentItem.meaningEs}</strong>

                <div className="simple-container gap-8 flex-wrap justify-center top-margin-16">
                  <button
                    type="button"
                    className="style-6 rounded"
                    onClick={() => void handleRate(1)}
                  >
                    Difuso (repasar mañana)
                  </button>
                  <button
                    type="button"
                    className="style-6 rounded"
                    onClick={() => void handleRate(2)}
                  >
                    Con algo de esfuerzo
                  </button>
                  <button
                    type="button"
                    className="style-7 primary-container on-primary-container-text rounded"
                    onClick={() => void handleRate(3)}
                  >
                    Claro y tranquilo
                  </button>
                </div>
              </div>
            )}
          </div>
        </article>
      )}
    </section>
  );
}

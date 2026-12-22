import { useCallback, useEffect, useMemo, useState } from "react";
import {
  COMPONENT_BY_ID,
  LEXEME_BY_ID,
  MODULE1_LEXEMES,
} from "../../data/curriculumIndex";
import type { ExtractedChunkRecord } from "../../data/schemas";
import { getFadingLabelEs } from "../../domain/orthography/pinyinFading";
import {
  hasActiveSandhi,
  resolveToneSandhi,
  type SyllableInput,
} from "../../domain/phonology/toneSandhi";
import {
  previewSrsRatings,
  type SrsCardRecord,
  type SrsModality,
  type SrsRatingValue,
} from "../../domain/srs/scheduler";
import { audioPlayer } from "../../services/audio/audioPlayer";
import { FadingSyllables } from "../characters/FadingSyllables";
import { ToneContourCanvas } from "../tone-lab/ToneContourCanvas";

interface SrsSessionViewProps {
  queue: readonly SrsCardRecord[];
  extractedChunks: readonly ExtractedChunkRecord[];
  desiredRetention: number;
  playbackRate: 0.8 | 1;
  canUndo?: boolean;
  onSubmitReview: (card: SrsCardRecord, rating: SrsRatingValue) => Promise<void>;
  onUndoLastReview?: () => Promise<boolean>;
  onNotify?: (message: string, tone?: "info" | "success" | "error") => void;
  onGoToDialogues: () => void;
}

interface ResolvedCardContent {
  hanzi: string;
  syllables: readonly SyllableInput[];
  meaningEs: string;
  subNoteEs: string;
  sentenceHanzi?: string;
  sentenceSyllables?: readonly SyllableInput[];
  sentenceMeaningEs?: string;
  clozeTargetHanzi?: string;
  audioKey: string;
}

const MODALITY_LABELS: Record<SrsModality, string> = {
  audio_comprehension: "Audio-first → Significado y Hanzi",
  hanzi_fading: "Hanzi (Progressive Fading) → Lectura y Significado",
  cloze_context: "Oración con hueco (Cloze) → Chunk en contexto",
  sandhi_contrast: "Contraste de Tone Sandhi (léxico → pronunciado)",
};

export function SrsSessionView({
  queue,
  extractedChunks,
  desiredRetention,
  playbackRate,
  canUndo = false,
  onSubmitReview,
  onUndoLastReview,
  onNotify,
  onGoToDialogues,
}: SrsSessionViewProps) {
  const [revealed, setRevealed] = useState(false);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [completedCount, setCompletedCount] = useState(0);

  const currentCard = queue[0] ?? null;

  const chunkMap = useMemo(
    () => new Map(extractedChunks.map((c) => [c.id, c])),
    [extractedChunks],
  );

  const content = useMemo<ResolvedCardContent | null>(() => {
    if (!currentCard) return null;

    if (currentCard.itemType === "lexeme") {
      const lex = LEXEME_BY_ID.get(currentCard.itemId);
      if (!lex) return null;
      return {
        hanzi: lex.hanzi,
        syllables: lex.syllables,
        meaningEs: lex.meaningEs,
        subNoteEs: `Estructura: ${lex.literalEs}`,
        sentenceHanzi: lex.exampleSentence.hanzi,
        sentenceSyllables: lex.exampleSentence.syllables,
        sentenceMeaningEs: lex.exampleSentence.meaningEs,
        clozeTargetHanzi: lex.exampleSentence.clozeTargetHanzi,
        audioKey: lex.audioKey,
      };
    }

    if (currentCard.itemType === "component") {
      const comp = COMPONENT_BY_ID.get(currentCard.itemId);
      if (!comp) return null;
      return {
        hanzi: comp.glyph,
        syllables: [{ hanzi: comp.glyph, basePinyin: comp.nameEs, lexicalTone: 0 }],
        meaningEs: `${comp.nameEs} (${comp.meaningEs})`,
        subNoteEs: comp.mnemonicEs,
        audioKey: "",
      };
    }

    const chunk = chunkMap.get(currentCard.itemId);
    if (!chunk) return null;
    return {
      hanzi: chunk.hanzi,
      syllables: chunk.syllables,
      meaningEs: chunk.meaningEs,
      subNoteEs: `Extraído de diálogo · ${chunk.contextSentenceEs}`,
      sentenceHanzi: chunk.contextSentenceHanzi,
      sentenceSyllables: chunk.syllables,
      sentenceMeaningEs: chunk.contextSentenceEs,
      clozeTargetHanzi: chunk.hanzi,
      audioKey: chunk.audioKey,
    };
  }, [chunkMap, currentCard]);

  // Reset card reveal state whenever the front card changes
  useEffect(() => {
    setRevealed(false);
    setPickedOption(null);
  }, [currentCard?.id]);

  // Distractors for audio-first or cloze active recognition
  const distractors = useMemo(() => {
    if (!currentCard || !content) return [];
    if (currentCard.itemType === "component") return [];
    const pool = MODULE1_LEXEMES.filter((l) => l.hanzi !== content.hanzi);
    // Deterministic slice based on card id so options don't jump during re-renders
    const seed = currentCard.id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const picked: string[] = [content.hanzi];
    for (let i = 0; i < pool.length && picked.length < 4; i += 1) {
      const candidate = pool[(seed + i * 7) % pool.length]!;
      if (!picked.includes(candidate.hanzi)) {
        picked.push(candidate.hanzi);
      }
    }
    return picked.sort((a, b) => ((a.charCodeAt(0) + seed) % 13) - ((b.charCodeAt(0) + seed) % 13));
  }, [content, currentCard]);

  const ratingsPreview = useMemo(() => {
    if (!currentCard) return [];
    return previewSrsRatings(currentCard, new Date(), { desiredRetention });
  }, [currentCard, desiredRetention]);

  const playCardAudio = useCallback(async () => {
    if (!content || !currentCard) return;
    if (currentCard.itemType === "component") return;
    const isSentence = currentCard.modality === "cloze_context" && Boolean(content.sentenceHanzi);
    await audioPlayer.play({
      text: isSentence ? content.sentenceHanzi! : content.hanzi,
      audioKey: content.audioKey,
      syllables: isSentence ? content.sentenceSyllables : content.syllables,
      rate: playbackRate,
    });
  }, [content, currentCard, playbackRate]);

  // Auto-play audio on Audio-first cards when a card appears
  useEffect(() => {
    if (currentCard?.modality === "audio_comprehension" && content && !revealed) {
      void playCardAudio();
    }
  }, [content, currentCard?.id, currentCard?.modality, playCardAudio, revealed]);

  const handleRate = useCallback(
    async (rating: SrsRatingValue) => {
      if (!currentCard) return;
      await onSubmitReview(currentCard, rating);
      setCompletedCount((c) => c + 1);
      setRevealed(false);
      setPickedOption(null);
    },
    [currentCard, onSubmitReview],
  );

  const handleUndo = useCallback(async () => {
    if (!canUndo || !onUndoLastReview) return;
    const undone = await onUndoLastReview();
    if (undone) {
      setCompletedCount((c) => Math.max(0, c - 1));
      setRevealed(false);
      setPickedOption(null);
      onNotify?.("Último repaso deshecho (estado FSRS restaurado).", "info");
    }
  }, [canUndo, onNotify, onUndoLastReview]);

  // Keyboard shortcuts (Space/Enter reveal, R replay audio, 1-4 rate, Z undo)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.key === "z" || e.key === "Z") && canUndo && onUndoLastReview) {
        e.preventDefault();
        void handleUndo();
        return;
      }
      if (!currentCard) return;
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        void playCardAudio();
      } else if (!revealed && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        void handleRate(Number(e.key) as SrsRatingValue);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canUndo, currentCard, handleRate, handleUndo, onUndoLastReview, playCardAudio, revealed]);

  if (!currentCard || !content) {
    return (
      <section className="c-study-stage content-box border-hairline padding-24 gap-16">
        <span className="label-medium primary-text">BLOQUE 3 · SRS MULTIMODAL (FSRS-6)</span>
        <h1 className="headline-small">Cola diaria completada</h1>
        <p className="body-medium on-surface-variant-text">
          Has terminado todas las tarjetas vencidas y el lote de elementos nuevos de esta sesión (
          {completedCount} repasos registrados hoy). El siguiente paso óptimo es leer un
          microdiálogo y extraer <em>chunks</em> nuevos o esperar a la consolidación nocturna.
        </p>
        <div className="simple-container gap-8 flex-wrap">
          {canUndo && onUndoLastReview && (
            <button
              type="button"
              className="style-6 rounded"
              onClick={() => void handleUndo()}
            >
              ↶ Deshacer último repaso (Z)
            </button>
          )}
          <button
            type="button"
            className="style-7 primary-container on-primary-container-text rounded"
            onClick={onGoToDialogues}
          >
            Ir a Microdiálogos comprensibles →
          </button>
        </div>
      </section>
    );
  }

  const resolvedSyllables =
    currentCard.itemType !== "component" ? resolveToneSandhi(content.syllables) : [];

  const clozeSentence =
    content.sentenceHanzi && content.clozeTargetHanzi
      ? content.sentenceHanzi.replace(content.clozeTargetHanzi, " [ ___ ] ")
      : content.sentenceHanzi;

  return (
    <section className="c-study-stage simple-container direction-column gap-16">
      <div className="simple-container justify-between align-center flex-wrap gap-8">
        <div>
          <span className="label-medium primary-text">BLOQUE 3 · SRS MULTIMODAL (FSRS-6)</span>
          <h1 className="headline-small">Recuperación activa intercalada</h1>
        </div>
        <div className="simple-container gap-8 align-center body-small tabular-nums flex-wrap">
          {canUndo && onUndoLastReview && (
            <button
              type="button"
              className="style-6 rounded"
              style={{ padding: "5px 12px", fontSize: 13 }}
              onClick={() => void handleUndo()}
              title="Restaura atómicamente la tarjeta anterior (tecla Z)"
            >
              ↶ Deshacer (Z)
            </button>
          )}
          <span className="c-role-pill c-role-pill--semantic">
            {getFadingLabelEs(currentCard.fadingLevel)}
          </span>
          <span className="on-surface-variant-text">
            Restantes en cola: <strong>{queue.length}</strong>
          </span>
        </div>
      </div>

      <article className="content-box border-hairline padding-24 gap-20">
        <div className="simple-container justify-between align-center flex-wrap gap-8">
          <span className="label-medium on-surface-variant-text">
            {MODALITY_LABELS[currentCard.modality]}
          </span>
          <span className="label-small on-surface-variant-text tabular-nums">
            {currentCard.reps === 0
              ? "Tarjeta nueva"
              : `Estabilidad S = ${currentCard.stability.toFixed(1)} d · Repasos: ${currentCard.reps}`}
          </span>
        </div>

        {/* ANVERSO según modalidad */}
        <div
          className="simple-container direction-column align-center gap-16"
          style={{ paddingBlock: 16, textAlign: "center" }}
        >
          {currentCard.modality === "audio_comprehension" && (
            <>
              <p className="body-medium on-surface-variant-text" style={{ margin: 0 }}>
                Escucha primero sin leer. Recupera el significado mentalmente y selecciona el hanzi que escuchaste:
              </p>
              <button
                type="button"
                className="style-7 primary-container on-primary-container-text rounded animation-spring-pop"
                onClick={() => void playCardAudio()}
              >
                Reproducir audio (R)
              </button>
              {!revealed && distractors.length > 0 && (
                <div className="c-grid-4" style={{ inlineSize: "100%", marginTop: 8 }}>
                  {distractors.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className="style-6 rounded"
                      style={{ paddingBlock: 14, fontSize: 28 }}
                      lang="zh-Hans"
                      onClick={() => {
                        setPickedOption(opt);
                        setRevealed(true);
                      }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {currentCard.modality === "hanzi_fading" && (
            <>
              <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
                Pronuncia en voz alta (respetando el tono) y recupera el significado antes de revelar:
              </p>
              {currentCard.itemType === "component" ? (
                <span className="c-hanzi-hero" lang="zh-Hans">
                  {content.hanzi}
                </span>
              ) : (
                <FadingSyllables
                  syllables={content.syllables}
                  fadingLevel={currentCard.fadingLevel}
                  size="hero"
                />
              )}
            </>
          )}

          {currentCard.modality === "cloze_context" && (
            <>
              <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
                Completa el <em>chunk</em> que falta en esta oración real:
              </p>
              <p className="c-hanzi-xl" lang="zh-Hans" style={{ margin: 0 }}>
                {clozeSentence}
              </p>
              {content.sentenceMeaningEs && (
                <p className="body-medium on-surface-variant-text" style={{ margin: 0 }}>
                  Sentido: «{content.sentenceMeaningEs}»
                </p>
              )}
              <button type="button" className="style-6 rounded" onClick={() => void playCardAudio()}>
                Escuchar oración completa (R)
              </button>
            </>
          )}

          {currentCard.modality === "sandhi_contrast" && (
            <>
              <span className="c-sandhi-tag">Verifica el cambio tonal en habla natural</span>
              <span className="c-hanzi-hero" lang="zh-Hans">
                {content.hanzi}
              </span>
              <p className="body-medium on-surface-variant-text" style={{ margin: 0 }}>
                Tono de diccionario:{" "}
                <strong>{resolvedSyllables.map((s) => s.lexicalPinyin).join(" ")}</strong>. ¿Cómo se
                pronuncia realmente al decirla junta?
              </p>
            </>
          )}

          {!revealed && (
            <button
              type="button"
              className="style-7 primary-container on-primary-container-text rounded top-margin-8"
              onClick={() => setRevealed(true)}
            >
              Revelar respuesta (Espacio / Enter)
            </button>
          )}
        </div>

        {/* REVERSO (Feedback diferido completo + contorno + 4 calificaciones FSRS-6) */}
        {revealed && (
          <div className="simple-container direction-column gap-16" aria-live="polite">
            <div className="content-box surface-container padding-16 gap-12">
              {pickedOption && (
                <strong
                  style={{
                    color: pickedOption === content.hanzi ? "var(--c-tone-2)" : "var(--c-tone-4)",
                  }}
                >
                  {pickedOption === content.hanzi
                    ? `Acertaste el hanzi (${content.hanzi})`
                    : `Elegiste ${pickedOption} · El correcto era ${content.hanzi}`}
                </strong>
              )}

              <div className="simple-container justify-between align-center flex-wrap gap-12">
                <div>
                  <div className="simple-container align-center gap-12">
                    <span className="c-hanzi-xl" lang="zh-Hans">
                      {content.hanzi}
                    </span>
                    <div className="simple-container direction-column gap-4">
                      {resolvedSyllables.length > 0 && (
                        <span className="title-medium">
                          {resolvedSyllables.map((s, i) => (
                            <span key={i} className={`c-tone-${s.surfaceTone}`} style={{ marginInlineEnd: 6 }}>
                              {s.surfacePinyin}
                            </span>
                          ))}
                        </span>
                      )}
                      <strong className="title-medium">{content.meaningEs}</strong>
                    </div>
                  </div>
                  <p className="body-small on-surface-variant-text top-margin-8" style={{ marginBottom: 0 }}>
                    {content.subNoteEs}
                  </p>
                </div>

                {currentCard.itemType !== "component" && (
                  <button
                    type="button"
                    className="style-6 rounded"
                    onClick={() => void playCardAudio()}
                  >
                    Escuchar (R)
                  </button>
                )}
              </div>

              {resolvedSyllables.length > 0 && hasActiveSandhi(resolvedSyllables) && (
                <div className="c-sandhi-tag">
                  Sandhi aplicado: {resolvedSyllables.map((s) => s.lexicalPinyin).join(" ")} →{" "}
                  {resolvedSyllables.map((s) => s.surfacePinyin).join(" ")}
                </div>
              )}

              {content.sentenceHanzi && (
                <div className="body-small">
                  <span lang="zh-Hans" style={{ fontSize: 18, marginInlineEnd: 8 }}>
                    {content.sentenceHanzi}
                  </span>
                  <span className="on-surface-variant-text">— {content.sentenceMeaningEs}</span>
                </div>
              )}

              {resolvedSyllables.length > 0 && (
                <ToneContourCanvas
                  syllables={resolvedSyllables}
                  labelEs={`Contorno tonal para ${content.hanzi}`}
                />
              )}
            </div>

            <div className="simple-container direction-column gap-8">
              <span className="label-medium on-surface-variant-text">
                Evalúa tu recuperación real (sin penalizaciones artificiales):
              </span>
              <div className="c-srs-ratings">
                {ratingsPreview.map((opt) => (
                  <button
                    key={opt.rating}
                    type="button"
                    className={`c-rating-btn ${
                      opt.rating === 1
                        ? "c-rating-btn--again"
                        : opt.rating >= 3
                          ? "c-rating-btn--good"
                          : ""
                    }`}
                    onClick={() => void handleRate(opt.rating)}
                  >
                    <strong className="title-small">
                      {opt.labelEs} ({opt.shortcut})
                    </strong>
                    <span className="label-small on-surface-variant-text tabular-nums">
                      {opt.intervalLabelEs}
                    </span>
                    {opt.nextFadingLevel !== currentCard.fadingLevel && (
                      <span className="label-small" style={{ color: "var(--c-tone-2)" }}>
                        → Fading N{opt.nextFadingLevel}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </article>
    </section>
  );
}

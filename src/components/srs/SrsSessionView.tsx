import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_LEXEMES,
  COMPONENT_BY_ID,
  LEXEME_BY_ID,
  getLexemesUsingComponent,
} from "../../data/curriculumIndex";
import type { ActiveModuleFocus, ExtractedChunkRecord } from "../../data/schemas";
import { getFadingLabelEs } from "../../domain/orthography/pinyinFading";
import { computeContourSimilarity } from "../../domain/phonology/pitchDsp";
import { samplePhraseContour } from "../../domain/phonology/toneContours";
import {
  getToneSymbol,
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
import {
  LivePitchTracker,
  type LivePitchSnapshot,
  type PitchTrackerState,
} from "../../services/audio/pitchTracker";
import { FadingSyllables } from "../characters/FadingSyllables";
import { SegmentedProgressBar } from "../layout/SegmentedProgressBar";
import { ToneContourCanvas } from "../tone-lab/ToneContourCanvas";

interface SrsSessionViewProps {
  queue: readonly SrsCardRecord[];
  fragileQueue?: readonly SrsCardRecord[];
  fragileCardsCount?: number;
  activeModuleFocus?: ActiveModuleFocus;
  initialFragileMode?: boolean;
  extractedChunks: readonly ExtractedChunkRecord[];
  desiredRetention: number;
  playbackRate: 0.8 | 1 | 1.15;
  canUndo?: boolean;
  onChangeModuleFocus?: (focus: ActiveModuleFocus) => Promise<void>;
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

const SRS_FOCUS_OPTIONS: Array<{ id: ActiveModuleFocus; label: string }> = [
  { id: "all", label: "Progresivo" },
  { id: 1, label: "M1" },
  { id: 2, label: "M2" },
  { id: 3, label: "M3" },
  { id: 4, label: "M4" },
  { id: 5, label: "M5" },
];

export function SrsSessionView({
  queue,
  fragileQueue = [],
  fragileCardsCount = 0,
  activeModuleFocus = "all",
  initialFragileMode = false,
  extractedChunks,
  desiredRetention,
  playbackRate,
  canUndo = false,
  onChangeModuleFocus,
  onSubmitReview,
  onUndoLastReview,
  onNotify,
  onGoToDialogues,
}: SrsSessionViewProps) {
  const [fragileMode, setFragileMode] = useState(initialFragileMode);
  const [revealed, setRevealed] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const [showAnatomy, setShowAnatomy] = useState(false);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    setFragileMode(initialFragileMode);
  }, [initialFragileMode]);

  // Optional 100% local on-card pitch verification (Lemma-inspired, AudioWorklet + Pitchy)
  const trackerRef = useRef<LivePitchTracker | null>(null);
  const [micState, setMicState] = useState<PitchTrackerState>("idle");
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const [pitchSnapshot, setPitchSnapshot] = useState<LivePitchSnapshot | null>(null);

  const activeQueue = fragileMode ? fragileQueue : queue;
  const currentCard = activeQueue[0] ?? null;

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

  // Reset card reveal/scaffolding/mic state whenever the front card changes
  useEffect(() => {
    setRevealed(false);
    setHintShown(false);
    setShowAnatomy(false);
    setPickedOption(null);
    trackerRef.current?.stop();
    setMicState("idle");
    setMicMessage(null);
    setPitchSnapshot(null);
  }, [currentCard?.id]);

  // Ensure microphone stops on unmount
  useEffect(() => {
    return () => {
      trackerRef.current?.stop();
    };
  }, []);

  // Distractors for audio-first or cloze active recognition
  const distractors = useMemo(() => {
    if (!currentCard || !content) return [];
    if (currentCard.itemType === "component") return [];
    const pool = ALL_LEXEMES.filter((l) => l.hanzi !== content.hanzi);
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
      } else if (!revealed && (e.key === "p" || e.key === "P")) {
        e.preventDefault();
        setHintShown(true);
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

  const resolvedSyllables = useMemo(
    () =>
      currentCard && content && currentCard.itemType !== "component"
        ? resolveToneSandhi(content.syllables)
        : [],
    [content, currentCard],
  );

  const currentLexeme =
    currentCard?.itemType === "lexeme" ? LEXEME_BY_ID.get(currentCard.itemId) : undefined;
  const currentComponent =
    currentCard?.itemType === "component" ? COMPONENT_BY_ID.get(currentCard.itemId) : undefined;

  const relatedLexemes = useMemo(() => {
    if (!currentLexeme) return [];
    const primaryCompId = currentLexeme.components[0]?.componentId;
    if (!primaryCompId) return [];
    return getLexemesUsingComponent(primaryCompId)
      .filter((l) => l.id !== currentLexeme.id)
      .slice(0, 4);
  }, [currentLexeme]);

  const referenceChao = useMemo(
    () =>
      resolvedSyllables.length > 0
        ? samplePhraseContour(resolvedSyllables, 18).map((p) => p.pitch)
        : [],
    [resolvedSyllables],
  );

  const pitchSimilarity = useMemo(() => {
    if (!pitchSnapshot || referenceChao.length === 0) return null;
    return computeContourSimilarity(referenceChao, pitchSnapshot.chaoSeries);
  }, [pitchSnapshot, referenceChao]);

  const hintTextEs = useMemo(() => {
    if (currentLexeme) {
      const compCues = currentLexeme.components
        .map((c) => {
          const comp = COMPONENT_BY_ID.get(c.componentId);
          return `${comp?.glyph ?? c.charGlyph} (${comp?.nameEs ?? c.role})`;
        })
        .join(" + ");
      const toneMarks = resolvedSyllables.map((s) => getToneSymbol(s.surfaceTone)).join(" ");
      return `Bloques: ${compCues} · Tonos: ${toneMarks}`;
    }
    if (currentComponent) {
      return `Radical ${currentComponent.radicalCode} · ${currentComponent.strokeCount} trazos`;
    }
    const toneMarks = resolvedSyllables.map((s) => getToneSymbol(s.surfaceTone)).join(" ");
    return `${resolvedSyllables.length} sílabas · Contorno: ${toneMarks}`;
  }, [currentComponent, currentLexeme, resolvedSyllables]);

  const srsControlsBar = (
    <div className="content-box surface-container padding-12 gap-8">
      <div className="simple-container justify-between align-center flex-wrap gap-8">
        {onChangeModuleFocus && (
          <div
            className="simple-container gap-4 flex-wrap align-center"
            role="group"
            aria-label="Foco de módulo en la cola SRS"
          >
            <span className="label-small on-surface-variant-text">Foco:</span>
            {SRS_FOCUS_OPTIONS.map((opt) => (
              <button
                key={String(opt.id)}
                type="button"
                aria-pressed={activeModuleFocus === opt.id}
                className={
                  activeModuleFocus === opt.id
                    ? "style-7 primary-container on-primary-container-text rounded"
                    : "style-6 rounded"
                }
                style={{ padding: "3px 9px", fontSize: 12 }}
                onClick={() => void onChangeModuleFocus(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          aria-pressed={fragileMode}
          className={
            fragileMode
              ? "style-7 primary-container on-primary-container-text rounded"
              : "style-6 rounded"
          }
          style={{ padding: "5px 12px", fontSize: 12 }}
          onClick={() => setFragileMode((v) => !v)}
        >
          {fragileMode
            ? `Reforzar tarjetas frágiles: activo (${fragileCardsCount})`
            : `Reforzar tarjetas frágiles (${fragileCardsCount})`}
        </button>
      </div>
      {fragileMode && (
        <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
          Mostrando solo tarjetas con lapsos previos o calificadas «Otra vez» para estabilizarlas sin presión.
        </p>
      )}
    </div>
  );

  if (!currentCard || !content) {
    return (
      <section className="c-study-stage simple-container direction-column gap-16">
        {srsControlsBar}
        <div className="content-box border-hairline padding-24 gap-16">
          <span className="label-medium primary-text">BLOQUE 3 · SRS MULTIMODAL (FSRS-6)</span>
          <h1 className="headline-small">
            {fragileMode ? "Sin tarjetas frágiles pendientes" : "Cola diaria completada"}
          </h1>
          <p className="body-medium on-surface-variant-text">
            {fragileMode
              ? "Ahora mismo no tienes tarjetas con lapsos ni respuestas «Otra vez» pendientes de refuerzo. Vuelve a tu cola diaria o sigue leyendo microdiálogos."
              : `Has terminado todas las tarjetas vencidas y el lote de elementos nuevos de esta sesión (${completedCount} repasos registrados hoy). El siguiente paso óptimo es leer un microdiálogo y extraer chunks nuevos o esperar a la consolidación nocturna.`}
          </p>
          <div className="simple-container gap-8 flex-wrap">
            {fragileMode && (
              <button
                type="button"
                className="style-7 primary-container on-primary-container-text rounded"
                onClick={() => setFragileMode(false)}
              >
                Volver a la cola diaria ({queue.length})
              </button>
            )}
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
              className={
                fragileMode
                  ? "style-6 rounded"
                  : "style-7 primary-container on-primary-container-text rounded"
              }
              onClick={onGoToDialogues}
            >
              Ir a Microdiálogos comprensibles →
            </button>
          </div>
        </div>
      </section>
    );
  }

  const toggleCardMic = async () => {
    if (micState === "listening") {
      trackerRef.current?.stop();
      setMicState("idle");
      setMicMessage(null);
      return;
    }
    if (!trackerRef.current) {
      trackerRef.current = new LivePitchTracker();
    }
    setMicMessage(null);
    await trackerRef.current.start(
      (snap) => setPitchSnapshot(snap),
      (nextState, msg) => {
        setMicState(nextState);
        setMicMessage(msg ?? null);
      },
    );
  };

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
            Restantes en cola: <strong>{activeQueue.length}</strong>
          </span>
        </div>
      </div>

      {srsControlsBar}

      <SegmentedProgressBar
        completed={completedCount}
        total={completedCount + activeQueue.length}
        labelEs="Progreso de la sesión SRS"
      />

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
            <div className="simple-container direction-column align-center gap-8 top-margin-8">
              {hintShown && (
                <div className="content-box surface-container padding-12 body-small" aria-live="polite">
                  <strong>Pista de andamiaje:</strong> {hintTextEs}
                </div>
              )}
              <div className="simple-container gap-8 flex-wrap justify-center">
                {!hintShown && (
                  <button
                    type="button"
                    className="style-6 rounded"
                    onClick={() => setHintShown(true)}
                  >
                    Pista suave (P)
                  </button>
                )}
                <button
                  type="button"
                  className="style-7 primary-container on-primary-container-text rounded"
                  onClick={() => setRevealed(true)}
                >
                  Revelar respuesta (Espacio / Enter)
                </button>
              </div>
            </div>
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
                  userChaoSeries={pitchSnapshot?.chaoSeries}
                  labelEs={`Contorno tonal para ${content.hanzi}`}
                />
              )}

              {/* Herramientas en tarjeta inspiradas en Lemma: Anatomía + Micrófono F0 100% local */}
              <div className="simple-container gap-8 flex-wrap">
                {currentLexeme && (
                  <button
                    type="button"
                    className="style-6 rounded"
                    aria-expanded={showAnatomy}
                    onClick={() => setShowAnatomy((v) => !v)}
                  >
                    {showAnatomy ? "Ocultar anatomía" : "Anatomía y relacionadas"}
                  </button>
                )}
                {resolvedSyllables.length > 0 && (
                  <button
                    type="button"
                    className={
                      micState === "listening"
                        ? "style-7 primary-container on-primary-container-text rounded"
                        : "style-6 rounded"
                    }
                    onClick={() => void toggleCardMic()}
                  >
                    {micState === "listening"
                      ? "Detener micrófono F0"
                      : "Comprobar mi tono (mic local)"}
                  </button>
                )}
              </div>

              {micState === "listening" && (
                <div className="simple-container gap-12 flex-wrap body-small tabular-nums">
                  <span>
                    F0:{" "}
                    <strong>
                      {pitchSnapshot?.currentHz ? `${Math.round(pitchSnapshot.currentHz)} Hz` : "habla ahora…"}
                    </strong>
                  </span>
                  {pitchSimilarity !== null && (
                    <span style={{ color: "var(--c-tone-2)" }}>
                      Similitud de curva: <strong>{pitchSimilarity}%</strong>
                    </span>
                  )}
                </div>
              )}

              {micMessage && (
                <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
                  {micMessage}
                </p>
              )}

              {showAnatomy && currentLexeme && (
                <div className="content-box border-hairline padding-12 gap-8">
                  <span className="label-small primary-text">DESCOMPOSICIÓN DEL CARÁCTER</span>
                  {currentLexeme.components.map((c, idx) => {
                    const comp = COMPONENT_BY_ID.get(c.componentId);
                    return (
                      <p key={idx} className="body-small" style={{ margin: 0 }}>
                        <strong lang="zh-Hans">{comp?.glyph ?? c.charGlyph}</strong> ({comp?.nameEs} ·{" "}
                        {c.role}): {c.noteEs}
                      </p>
                    );
                  })}
                  {relatedLexemes.length > 0 && (
                    <div className="body-small on-surface-variant-text">
                      <strong>Comparten componente:</strong>{" "}
                      {relatedLexemes.map((r) => `${r.hanzi} (${r.meaningEs.split("/")[0]?.trim()})`).join(" · ")}
                    </div>
                  )}
                </div>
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

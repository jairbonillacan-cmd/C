import { useEffect, useMemo, useRef, useState } from "react";
import { closeModal, openModal } from "devand-ui";
import {
  ALL_DIALOGUES,
  ALL_GRAMMAR_PATTERNS,
  ALL_QUICK_READINGS,
  COMPONENT_BY_ID,
  LEXEME_BY_ID,
} from "../../data/curriculumIndex";
import type { ExtractedChunkRecord, MicroDialogue, StudyModuleNumber } from "../../data/schemas";
import { getDialogueModuleNumber } from "../../domain/curriculum/levelRoadmap";
import { getItemFadingLevel } from "../../domain/metrics/learningMetrics";
import type { PatternMasteryStat } from "../../domain/metrics/skillRadar";
import {
  getFamiliarityLabelEs,
  getItemFamiliarity,
} from "../../domain/orthography/familiarity";
import { renderSyllableCue, type FadingLevel } from "../../domain/orthography/pinyinFading";
import { hasActiveSandhi, resolveToneSandhi } from "../../domain/phonology/toneSandhi";
import type { SrsCardRecord } from "../../domain/srs/scheduler";
import { useAccessibleDialogRef } from "../../hooks/useDevandUI";
import { audioPlayer } from "../../services/audio/audioPlayer";
import { ToneContourCanvas } from "../tone-lab/ToneContourCanvas";
import { GrammarPatternsView } from "./GrammarPatternsView";
import { QuickPracticeReader } from "./QuickPracticeReader";

interface DialoguesViewProps {
  cards: readonly SrsCardRecord[];
  extractedChunks: readonly ExtractedChunkRecord[];
  patternMastery: Readonly<Record<string, PatternMasteryStat>>;
  playbackRate: 0.8 | 1 | 1.15;
  initialModuleFilter?: "all" | StudyModuleNumber;
  onChangeRate: (rate: 0.8 | 1 | 1.15) => void;
  onRecordPatternAttempt: (attempt: {
    patternId: string;
    exerciseId: string;
    correct: boolean;
  }) => Promise<void>;
  onExtractChunk: (params: {
    dialogueId: string;
    turnId: string;
    hanzi: string;
    syllables: ExtractedChunkRecord["syllables"];
    meaningEs: string;
    contextSentenceHanzi: string;
    contextSentenceEs: string;
    audioKey: string;
  }) => Promise<{ alreadyExists: boolean }>;
  onNotify: (msg: string, variant?: "success" | "info") => void;
}

type ReadingMode = "progress" | "pure_hanzi" | "temporary_help";

interface InspectedChunkState {
  dialogueId: string;
  turnId: string;
  chunk: MicroDialogue["turns"][number]["chunks"][number];
  turnHanzi: string;
  turnTranslationEs: string;
  turnAudioKey: string;
  voiceId: string;
}

const MODULE_FILTER_OPTIONS: readonly ("all" | StudyModuleNumber)[] = ["all", 1, 2, 3, 4, 5];

export function DialoguesView({
  cards,
  extractedChunks,
  patternMastery,
  playbackRate,
  initialModuleFilter = "all",
  onChangeRate,
  onRecordPatternAttempt,
  onExtractChunk,
  onNotify,
}: DialoguesViewProps) {
  const [sectionTab, setSectionTab] = useState<"dialogues" | "quick" | "patterns">("dialogues");
  const [moduleFilter, setModuleFilter] = useState<"all" | StudyModuleNumber>(initialModuleFilter);
  const [selectedId, setSelectedId] = useState(ALL_DIALOGUES[0]!.id);
  const [readingMode, setReadingMode] = useState<ReadingMode>("progress");
  const [showTranslations, setShowTranslations] = useState(false);
  const [activeTurnId, setActiveTurnId] = useState<string | null>(null);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [inspected, setInspected] = useState<InspectedChunkState | null>(null);

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
    if (initialModuleFilter !== "all") {
      const firstInMod = ALL_DIALOGUES.find(
        (d) => getDialogueModuleNumber(d) === initialModuleFilter,
      );
      if (firstInMod) setSelectedId(firstInMod.id);
    }
  }, [initialModuleFilter]);

  const inspectorDialogRef = useRef<HTMLDialogElement | null>(null);
  useAccessibleDialogRef(inspectorDialogRef);

  const filteredDialogues = useMemo(() => {
    if (moduleFilter === "all") return ALL_DIALOGUES;
    return ALL_DIALOGUES.filter((d) => getDialogueModuleNumber(d) === moduleFilter);
  }, [moduleFilter]);

  const dialogue = useMemo(
    () =>
      filteredDialogues.find((d) => d.id === selectedId) ??
      filteredDialogues[0] ??
      ALL_DIALOGUES[0]!,
    [filteredDialogues, selectedId],
  );

  const extractedIdSet = useMemo(
    () => new Set(extractedChunks.map((c) => c.id)),
    [extractedChunks],
  );

  const speakerMap = useMemo(
    () => new Map(dialogue.speakers.map((s) => [s.id, s])),
    [dialogue],
  );

  const playTurn = async (turn: MicroDialogue["turns"][number]) => {
    const spk = speakerMap.get(turn.speakerId);
    const fullHanzi = turn.chunks.map((c) => c.text).join("");
    const allSyllables = turn.chunks.flatMap((c) => c.syllables);
    setActiveTurnId(turn.id);
    const res = await audioPlayer.play({
      text: fullHanzi,
      audioKey: turn.audioKey,
      speakerId: spk?.voiceId ?? "zf_xiaobei",
      syllables: allSyllables,
      rate: playbackRate,
    });
    return res.durationMs;
  };

  const playFullDialogue = async (withShadowingPause: boolean) => {
    if (isPlayingAll) {
      audioPlayer.stop();
      setIsPlayingAll(false);
      setActiveTurnId(null);
      return;
    }

    setIsPlayingAll(true);
    for (const turn of dialogue.turns) {
      const durationMs = await playTurn(turn);
      const pauseMs = withShadowingPause ? Math.max(1600, durationMs + 700) : 450;
      await new Promise((r) => window.setTimeout(r, durationMs + pauseMs));
    }
    setIsPlayingAll(false);
    setActiveTurnId(null);
  };

  const openInspector = (
    turn: MicroDialogue["turns"][number],
    chunk: MicroDialogue["turns"][number]["chunks"][number],
    originEl: HTMLElement | null,
  ) => {
    const spk = speakerMap.get(turn.speakerId);
    const turnHanzi = turn.chunks.map((c) => c.text).join("");
    const voiceId = spk?.voiceId ?? "zf_xiaobei";
    setInspected({
      dialogueId: dialogue.id,
      turnId: turn.id,
      chunk,
      turnHanzi,
      turnTranslationEs: turn.translationEs,
      turnAudioKey: turn.audioKey,
      voiceId,
    });

    void audioPlayer.play({
      text: chunk.text,
      speakerId: voiceId,
      syllables: chunk.syllables,
      rate: playbackRate,
    });

    if (inspectorDialogRef.current) {
      openModal(inspectorDialogRef.current, { originEl, variant: "liquid-goo" });
    }
  };

  const closeInspector = () => {
    if (inspectorDialogRef.current) {
      void closeModal(inspectorDialogRef.current);
    }
  };

  const handleSaveInspectedChunk = async () => {
    if (!inspected || inspected.chunk.syllables.length === 0) return;
    const res = await onExtractChunk({
      dialogueId: inspected.dialogueId,
      turnId: inspected.turnId,
      hanzi: inspected.chunk.text,
      syllables: inspected.chunk.syllables,
      meaningEs: inspected.chunk.glossEs,
      contextSentenceHanzi: inspected.turnHanzi,
      contextSentenceEs: inspected.turnTranslationEs,
      audioKey: inspected.turnAudioKey,
    });
    if (res.alreadyExists) {
      onNotify(`«${inspected.chunk.text}» ya estaba en tu mazo SRS.`, "info");
    } else {
      onNotify(`Chunk «${inspected.chunk.text}» añadido al SRS con contexto real.`, "success");
    }
    closeInspector();
  };

  const inspectedResolved = inspected ? resolveToneSandhi(inspected.chunk.syllables) : [];
  const inspectedLexeme = inspected?.chunk.lexemeId
    ? LEXEME_BY_ID.get(inspected.chunk.lexemeId)
    : undefined;
  const inspectedAlreadyExtracted = inspected
    ? extractedIdSet.has(`chunk:${inspected.dialogueId}:${inspected.chunk.text}`)
    : false;
  const inspectedFamiliarity = inspected
    ? getItemFamiliarity(inspected.chunk.lexemeId, cards)
    : "unseen";

  return (
    <section className="simple-container direction-column gap-24">
      <div className="simple-container justify-between align-center flex-wrap gap-12">
        <div>
          <span className="label-medium primary-text">BLOQUE 4 · INPUT COMPRENSIBLE Y PRODUCCIÓN</span>
          <h1 className="headline-medium">Microdiálogos de supervivencia, Lectura i+1 y Patrones</h1>
        </div>

        <div className="simple-container gap-8 flex-wrap align-center">
          <button
            type="button"
            className="style-6 rounded"
            onClick={() =>
              onChangeRate(playbackRate === 0.8 ? 1 : playbackRate === 1 ? 1.15 : 0.8)
            }
          >
            Velocidad: {playbackRate}×
          </button>
          {sectionTab !== "patterns" && (
            <button
              type="button"
              className="style-6 rounded"
              aria-pressed={showTranslations}
              onClick={() => setShowTranslations((v) => !v)}
            >
              {showTranslations ? "Ocultar traducción ES" : "Mostrar traducción ES"}
            </button>
          )}
        </div>
      </div>

      {/* Pestañas principales del bloque 4 */}
      <div className="simple-container gap-8 flex-wrap" role="tablist" aria-label="Modos de comprensión y patrones">
        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === "dialogues"}
          className={
            sectionTab === "dialogues"
              ? "style-7 primary-container on-primary-container-text rounded"
              : "style-6 rounded"
          }
          onClick={() => setSectionTab("dialogues")}
        >
          Microdiálogos ({ALL_DIALOGUES.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === "quick"}
          className={
            sectionTab === "quick"
              ? "style-7 primary-container on-primary-container-text rounded"
              : "style-6 rounded"
          }
          onClick={() => setSectionTab("quick")}
        >
          Lectura Rápida ({ALL_QUICK_READINGS.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sectionTab === "patterns"}
          className={
            sectionTab === "patterns"
              ? "style-7 primary-container on-primary-container-text rounded"
              : "style-6 rounded"
          }
          onClick={() => setSectionTab("patterns")}
        >
          Patrones ({ALL_GRAMMAR_PATTERNS.length})
        </button>
      </div>

      {sectionTab === "quick" && (
        <QuickPracticeReader
          cards={cards}
          extractedIdSet={extractedIdSet}
          playbackRate={playbackRate}
          readingMode={readingMode}
          showTranslations={showTranslations}
          initialModuleFilter={moduleFilter}
          onInspectChunk={({
            dialogueId,
            turnId,
            chunk,
            turnHanzi,
            turnTranslationEs,
            turnAudioKey,
            voiceId,
            originEl,
          }) => {
            setInspected({
              dialogueId,
              turnId,
              chunk: {
                ...chunk,
                syllables: [...chunk.syllables],
              },
              turnHanzi,
              turnTranslationEs,
              turnAudioKey,
              voiceId,
            });
            void audioPlayer.play({
              text: chunk.text,
              speakerId: voiceId,
              syllables: chunk.syllables,
              rate: playbackRate,
            });
            if (inspectorDialogRef.current) {
              openModal(inspectorDialogRef.current, { originEl, variant: "liquid-goo" });
            }
          }}
        />
      )}

      {sectionTab === "patterns" && (
        <GrammarPatternsView
          patternMastery={patternMastery}
          playbackRate={playbackRate}
          initialModuleFilter={moduleFilter}
          onRecordPatternAttempt={onRecordPatternAttempt}
        />
      )}

      {sectionTab === "dialogues" && (
        <>
      {/* Filtro por módulo (M1–M5) y selector de microdiálogos */}
      <div className="simple-container direction-column gap-10">
        <div className="simple-container gap-6 flex-wrap align-center" role="group" aria-label="Filtrar microdiálogos por módulo">
          <span className="label-small on-surface-variant-text">Módulo:</span>
          {MODULE_FILTER_OPTIONS.map((m) => (
            <button
              key={`dm-${String(m)}`}
              type="button"
              className={
                moduleFilter === m
                  ? "style-7 primary-container on-primary-container-text rounded"
                  : "style-6 rounded"
              }
              style={{ padding: "4px 10px", fontSize: 12 }}
              onClick={() => {
                audioPlayer.stop();
                setIsPlayingAll(false);
                setModuleFilter(m);
                const nextList =
                  m === "all"
                    ? ALL_DIALOGUES
                    : ALL_DIALOGUES.filter((d) => getDialogueModuleNumber(d) === m);
                if (nextList[0]) setSelectedId(nextList[0].id);
              }}
            >
              {m === "all" ? `Todos (${ALL_DIALOGUES.length})` : `M${m}`}
            </button>
          ))}
        </div>

        <div className="simple-container gap-8 flex-wrap" role="tablist" aria-label="Elegir microdiálogo">
          {filteredDialogues.map((d) => (
            <button
              key={d.id}
              type="button"
              role="tab"
              aria-selected={d.id === dialogue.id}
              className={
                d.id === dialogue.id
                  ? "style-7 primary-container on-primary-container-text rounded"
                  : "style-6 rounded"
              }
              onClick={() => {
                audioPlayer.stop();
                setIsPlayingAll(false);
                setSelectedId(d.id);
              }}
            >
              {d.titleEs}
            </button>
          ))}
        </div>
      </div>

      <article className="c-study-stage content-box border-hairline padding-24 gap-20">
        <div className="simple-container justify-between align-start flex-wrap gap-12">
          <div>
            <span className="label-small primary-text">{dialogue.levelTag}</span>
            <h2 className="title-large">{dialogue.titleEs}</h2>
            <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
              {dialogue.situationEs} Toca cualquier bloque para inspeccionar tonos y enviarlo al SRS.
            </p>
          </div>

          <div className="simple-container gap-8 flex-wrap">
            <button
              type="button"
              className="style-7 primary-container on-primary-container-text rounded anim-ripple"
              onClick={() => void playFullDialogue(false)}
            >
              {isPlayingAll ? "Detener lectura" : "Escuchar diálogo"}
            </button>
            <button
              type="button"
              className="style-6 rounded"
              onClick={() => void playFullDialogue(true)}
            >
              Shadowing (con pausas)
            </button>
          </div>
        </div>

        {/* Selector de visibilidad del pinyin sin subtítulos permanentes */}
        <div
          className="simple-container gap-8 flex-wrap align-center"
          role="group"
          aria-label="Visibilidad del pinyin en el diálogo"
        >
          <span className="label-small on-surface-variant-text">Vista de pinyin:</span>
          {(
            [
              { id: "progress", label: "Según mi progreso (Fading)" },
              { id: "pure_hanzi", label: "Solo Hanzi" },
              { id: "temporary_help", label: "Ayuda temporal" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={
                readingMode === opt.id
                  ? "style-7 primary-container on-primary-container-text rounded"
                  : "style-6 rounded"
              }
              style={{ padding: "5px 12px", fontSize: 12 }}
              onClick={() => setReadingMode(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Turnos del diálogo */}
        <div className="simple-container direction-column gap-12">
          {dialogue.turns.map((turn) => {
            const spk = speakerMap.get(turn.speakerId);
            const isActive = activeTurnId === turn.id;
            return (
              <div
                key={turn.id}
                className="content-box surface-container padding-16 gap-8"
                style={
                  isActive
                    ? { boxShadow: "0 0 0 2px var(--md-sys-color-primary) inset" }
                    : undefined
                }
              >
                <div className="simple-container justify-between align-center gap-8">
                  <span className="label-small primary-text">{spk?.name ?? turn.speakerId}</span>
                  <button
                    type="button"
                    className="style-6 rounded"
                    style={{ padding: "4px 12px", fontSize: 12 }}
                    onClick={() => void playTurn(turn)}
                  >
                    Escuchar línea
                  </button>
                </div>

                <div style={{ lineHeight: 1.8 }} lang="zh-Hans">
                  {turn.chunks.map((chunk, cIdx) => {
                    if (chunk.syllables.length === 0) {
                      return (
                        <span key={cIdx} className="c-hanzi-md" style={{ marginInline: 2 }}>
                          {chunk.text}
                        </span>
                      );
                    }

                    const resolved = resolveToneSandhi(chunk.syllables);
                    const itemFading: FadingLevel =
                      readingMode === "pure_hanzi"
                        ? 2
                        : readingMode === "temporary_help"
                          ? 0
                          : chunk.lexemeId
                            ? getItemFadingLevel(chunk.lexemeId, cards)
                            : 0;

                    const isExtracted = extractedIdSet.has(`chunk:${dialogue.id}:${chunk.text}`);
                    const familiarity = getItemFamiliarity(chunk.lexemeId, cards);

                    return (
                      <button
                        key={`${turn.id}-${cIdx}`}
                        type="button"
                        className={`c-dialogue-chunk c-fam-${familiarity} ${isExtracted ? "c-dialogue-chunk--extracted" : ""}`}
                        onClick={(e) => openInspector(turn, chunk, e.currentTarget)}
                        aria-label={`Inspeccionar ${chunk.text}: ${chunk.glossEs}`}
                      >
                        {itemFading < 2 && (
                          <span style={{ fontSize: 12, fontWeight: 600 }}>
                            {resolved.map((syl, sIdx) => {
                              const cue = renderSyllableCue(syl, itemFading);
                              return (
                                <span
                                  key={sIdx}
                                  className={`c-tone-${cue.surfaceTone}`}
                                  style={{ marginInline: 2 }}
                                >
                                  {cue.displayText}
                                </span>
                              );
                            })}
                          </span>
                        )}
                        <span className="c-hanzi-md">{chunk.text}</span>
                      </button>
                    );
                  })}
                </div>

                {showTranslations && (
                  <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
                    {turn.translationEs}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </article>
        </>
      )}

      {/* Modal nativo <dialog> de Inspección de Chunk con animación liquid-goo de devand-ui */}
      <dialog
        ref={inspectorDialogRef}
        className="du-dialog du-dialog--stage"
        aria-labelledby="chunk-inspector-title"
        {...({ closedby: "any" } as Record<string, string>)}
      >
        <div className="c-modal-card simple-container direction-column gap-16">
          <div className="simple-container justify-between align-center gap-8">
            <h1 id="chunk-inspector-title" className="title-large">
              Inspector de Chunk
            </h1>
            <button type="button" className="style-6 rounded" onClick={closeInspector}>
              Cerrar
            </button>
          </div>

          {inspected && (
            <>
              <div className="simple-container direction-column align-center gap-8">
                <span className="c-hanzi-hero" lang="zh-Hans">
                  {inspected.chunk.text}
                </span>
                <span className="title-medium">
                  {inspectedResolved.map((s, idx) => (
                    <span key={idx} className={`c-tone-${s.surfaceTone}`} style={{ marginInline: 4 }}>
                      {s.surfacePinyin}
                    </span>
                  ))}
                </span>
                <strong className="body-large">{inspected.chunk.glossEs}</strong>
                <span className="c-role-pill c-role-pill--semantic">
                  Familiaridad SRS: {getFamiliarityLabelEs(inspectedFamiliarity)}
                </span>
                {hasActiveSandhi(inspectedResolved) && (
                  <span className="c-sandhi-tag">
                    Sandhi: {inspectedResolved.map((s) => s.lexicalPinyin).join(" ")} →{" "}
                    {inspectedResolved.map((s) => s.surfacePinyin).join(" ")}
                  </span>
                )}
              </div>

              {inspectedResolved.length > 0 && (
                <ToneContourCanvas
                  syllables={inspectedResolved}
                  labelEs={`Contorno tonal de ${inspected.chunk.text}`}
                />
              )}

              {inspectedLexeme && (
                <div className="content-box surface-container padding-12 gap-4">
                  <span className="label-small primary-text">COMPONENTES CLAVE</span>
                  {inspectedLexeme.components.map((c, idx) => {
                    const comp = COMPONENT_BY_ID.get(c.componentId);
                    return (
                      <p key={idx} className="body-small" style={{ margin: 0 }}>
                        <strong lang="zh-Hans">{comp?.glyph ?? c.charGlyph}</strong> ({comp?.nameEs}):{" "}
                        {c.noteEs}
                      </p>
                    );
                  })}
                </div>
              )}

              <div className="content-box surface-container padding-12 gap-4">
                <span className="label-small on-surface-variant-text">ORACIÓN DE CONTEXTO</span>
                <p className="body-medium" lang="zh-Hans" style={{ margin: 0 }}>
                  {inspected.turnHanzi}
                </p>
                <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
                  {inspected.turnTranslationEs}
                </p>
              </div>

              <div className="simple-container justify-between align-center flex-wrap gap-8">
                <button
                  type="button"
                  className="style-6 rounded"
                  onClick={() =>
                    void audioPlayer.play({
                      text: inspected.chunk.text,
                      speakerId: inspected.voiceId,
                      syllables: inspected.chunk.syllables,
                      rate: playbackRate,
                    })
                  }
                >
                  Repetir audio
                </button>

                {inspected.chunk.extractable && (
                  <button
                    type="button"
                    className="style-7 primary-container on-primary-container-text rounded animation-spring-pop"
                    onClick={() => void handleSaveInspectedChunk()}
                  >
                    {inspectedAlreadyExtracted
                      ? "Ya guardado en tu SRS"
                      : "Añadir chunk al SRS +"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}

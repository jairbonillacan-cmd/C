import { useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_QUICK_READINGS,
  rankQuickReadingsForLearner,
  type QuickReadingChunk,
  type QuickReadingSentence,
} from "../../data/curriculumIndex";
import type { StudyModuleNumber } from "../../data/schemas";
import { getQuickReadingModuleNumber } from "../../domain/curriculum/levelRoadmap";
import { getItemFadingLevel } from "../../domain/metrics/learningMetrics";
import { getItemFamiliarity } from "../../domain/orthography/familiarity";
import { renderSyllableCue, type FadingLevel } from "../../domain/orthography/pinyinFading";
import { resolveToneSandhi } from "../../domain/phonology/toneSandhi";
import type { SrsCardRecord } from "../../domain/srs/scheduler";
import { audioPlayer } from "../../services/audio/audioPlayer";

interface QuickPracticeReaderProps {
  cards: readonly SrsCardRecord[];
  extractedIdSet: ReadonlySet<string>;
  playbackRate: 0.8 | 1 | 1.15;
  readingMode: "progress" | "pure_hanzi" | "temporary_help";
  showTranslations: boolean;
  initialModuleFilter?: "all" | StudyModuleNumber;
  onInspectChunk: (params: {
    dialogueId: string;
    turnId: string;
    chunk: QuickReadingChunk;
    turnHanzi: string;
    turnTranslationEs: string;
    turnAudioKey: string;
    voiceId: string;
    originEl: HTMLElement | null;
  }) => void;
}

/**
 * Lemma-inspired Quick Practice reader: calibrates micro-stories against real FSRS-6
 * memory traces, marks unfamiliar/shaky words with subtle underlines, and supports Follow Along audio.
 */
const MODULE_FILTER_OPTIONS: readonly ("all" | StudyModuleNumber)[] = ["all", 1, 2, 3, 4, 5];

export function QuickPracticeReader({
  cards,
  extractedIdSet,
  playbackRate,
  readingMode,
  showTranslations,
  initialModuleFilter = "all",
  onInspectChunk,
}: QuickPracticeReaderProps) {
  const [moduleFilter, setModuleFilter] = useState<"all" | StudyModuleNumber>(initialModuleFilter);

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
  }, [initialModuleFilter]);

  const ranked = useMemo(
    () => rankQuickReadingsForLearner(ALL_QUICK_READINGS, cards),
    [cards],
  );

  const filteredRanked = useMemo(() => {
    if (moduleFilter === "all") return ranked;
    return ranked.filter((item) => getQuickReadingModuleNumber(item.passage) === moduleFilter);
  }, [moduleFilter, ranked]);

  const [selectedId, setSelectedId] = useState<string>(ranked[0]!.passage.id);
  const [activeSentenceId, setActiveSentenceId] = useState<string | null>(null);
  const [followAlong, setFollowAlong] = useState(false);
  const abortFollowRef = useRef(false);

  const currentRanked =
    filteredRanked.find((r) => r.passage.id === selectedId) ??
    filteredRanked[0] ??
    ranked[0]!;
  const passage = currentRanked.passage;

  const playSentence = async (sentence: QuickReadingSentence) => {
    const fullHanzi = sentence.chunks.map((c) => c.text).join("");
    const allSyllables = sentence.chunks.flatMap((c) => c.syllables);
    setActiveSentenceId(sentence.id);
    const res = await audioPlayer.play({
      text: fullHanzi,
      speakerId: passage.voiceId,
      syllables: allSyllables,
      rate: playbackRate,
    });
    return res.durationMs;
  };

  const toggleFollowAlong = async () => {
    if (followAlong) {
      abortFollowRef.current = true;
      audioPlayer.stop();
      setFollowAlong(false);
      setActiveSentenceId(null);
      return;
    }

    abortFollowRef.current = false;
    setFollowAlong(true);
    for (const sentence of passage.sentences) {
      if (abortFollowRef.current) break;
      const durationMs = await playSentence(sentence);
      await new Promise((r) => window.setTimeout(r, durationMs + 550));
    }
    setFollowAlong(false);
    setActiveSentenceId(null);
  };

  return (
    <div className="c-study-stage simple-container direction-column gap-16">
      {/* Filtro de módulo + selector calibrado por cobertura FSRS */}
      <div className="simple-container gap-6 flex-wrap align-center" role="group" aria-label="Filtrar lecturas rápidas por módulo">
        <span className="label-small on-surface-variant-text">Módulo:</span>
        {MODULE_FILTER_OPTIONS.map((m) => (
          <button
            key={`qm-${String(m)}`}
            type="button"
            className={
              moduleFilter === m
                ? "style-7 primary-container on-primary-container-text rounded"
                : "style-6 rounded"
            }
            style={{ padding: "4px 10px", fontSize: 12 }}
            onClick={() => {
              abortFollowRef.current = true;
              audioPlayer.stop();
              setFollowAlong(false);
              setActiveSentenceId(null);
              setModuleFilter(m);
            }}
          >
            {m === "all" ? `Todos (${ALL_QUICK_READINGS.length})` : `M${m}`}
          </button>
        ))}
      </div>

      <div className="c-grid-2" role="tablist" aria-label="Elegir microlectura calibrada">
        {filteredRanked.map((item) => {
          const isSelected = item.passage.id === passage.id;
          return (
            <button
              key={item.passage.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={
                isSelected
                  ? "content-box border-hairline padding-16 gap-6 c-protocol-card primary-container on-primary-container-text"
                  : "content-box surface-container padding-16 gap-6 c-protocol-card"
              }
              onClick={() => {
                abortFollowRef.current = true;
                audioPlayer.stop();
                setFollowAlong(false);
                setActiveSentenceId(null);
                setSelectedId(item.passage.id);
              }}
            >
              <div className="simple-container justify-between align-center gap-8" style={{ inlineSize: "100%" }}>
                <span className="label-small">
                  {item.passage.topicEs} · {item.passage.estimatedMinutes}
                </span>
                {item.isOptimalIPlusOne && (
                  <span className="c-role-pill c-role-pill--semantic">Óptimo i+1</span>
                )}
              </div>
              <strong className="title-small">{item.passage.titleEs}</strong>
              <span className="label-small tabular-nums" style={{ opacity: 0.85 }}>
                Familiaridad FSRS: {item.coveragePercent}% ({item.familiarTokens}/
                {item.totalTrackedTokens} bloques)
              </span>
            </button>
          );
        })}
      </div>

      {/* Tarjeta de lectura inmersiva */}
      <article className="content-box border-hairline padding-24 gap-20">
        <div className="simple-container justify-between align-start flex-wrap gap-12">
          <div>
            <span className="label-small primary-text">
              LECTURA RÁPIDA CALIBRADA · {passage.estimatedMinutes}
            </span>
            <h2 className="title-large">{passage.titleEs}</h2>
            <p className="body-small on-surface-variant-text" style={{ margin: "4px 0 0" }}>
              Los subrayados sutiles reflejan tu memoria real en FSRS-6 (punteado ámbar = nuevo;
              ondulado = frágil; limpio = consolidado). Toca cualquier bloque para inspeccionar o
              enviar al SRS.
            </p>
          </div>
          <button
            type="button"
            className="style-7 primary-container on-primary-container-text rounded"
            onClick={() => void toggleFollowAlong()}
          >
            {followAlong ? "Detener Follow along" : "Seguir con audio (Follow along)"}
          </button>
        </div>

        <div className="simple-container direction-column gap-12">
          {passage.sentences.map((sentence) => {
            const isActive = activeSentenceId === sentence.id;
            const sentenceHanzi = sentence.chunks.map((c) => c.text).join("");
            return (
              <div
                key={sentence.id}
                className="content-box surface-container padding-16 gap-8"
                style={
                  isActive
                    ? { boxShadow: "0 0 0 2px var(--md-sys-color-primary) inset" }
                    : undefined
                }
              >
                <div className="simple-container justify-between align-start gap-8">
                  <div style={{ lineHeight: 1.85 }} lang="zh-Hans">
                    {sentence.chunks.map((chunk, idx) => {
                      if (chunk.syllables.length === 0) {
                        return (
                          <span key={idx} className="c-hanzi-md" style={{ marginInline: 2 }}>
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
                      const familiarity = getItemFamiliarity(chunk.lexemeId, cards);
                      const isExtracted = extractedIdSet.has(
                        `chunk:${passage.id}:${chunk.text}`,
                      );

                      return (
                        <button
                          key={`${sentence.id}-${idx}`}
                          type="button"
                          className={`c-dialogue-chunk c-fam-${familiarity} ${
                            isExtracted ? "c-dialogue-chunk--extracted" : ""
                          }`}
                          onClick={(e) =>
                            onInspectChunk({
                              dialogueId: passage.id,
                              turnId: sentence.id,
                              chunk,
                              turnHanzi: sentenceHanzi,
                              turnTranslationEs: sentence.translationEs,
                              turnAudioKey: sentence.id,
                              voiceId: passage.voiceId,
                              originEl: e.currentTarget,
                            })
                          }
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

                  <button
                    type="button"
                    className="style-6 rounded"
                    style={{ padding: "4px 10px", fontSize: 12, flexShrink: 0 }}
                    onClick={() => void playSentence(sentence)}
                    aria-label="Escuchar oración"
                  >
                    Oír
                  </button>
                </div>

                {showTranslations && (
                  <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
                    {sentence.translationEs}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </article>
    </div>
  );
}

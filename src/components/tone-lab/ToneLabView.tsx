import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  HVPT_SPEAKERS,
  pickNextHvptSpeaker,
  type SpeakerProfile,
} from "../../data/audioManifest";
import { SPANISH_PHONOLOGY_NOTES, TONE_PAIR_DRILLS } from "../../data/module0-phonetics";
import type { TonePairDrill } from "../../data/schemas";
import { computeContourSimilarity } from "../../domain/phonology/pitchDsp";
import { samplePhraseContour } from "../../domain/phonology/toneContours";
import {
  FIRST_TONES,
  SECOND_TONES,
  computeToneConfusionSummary,
  generateTonePairChoices,
  makeTonePairKey,
  parseTonePairKey,
  selectNextToneDrill,
  type ToneLabMode,
  type TonePairKey,
  type ToneTrialRecord,
} from "../../domain/phonology/tonePairs";
import {
  getToneSymbol,
  hasActiveSandhi,
  resolveToneSandhi,
} from "../../domain/phonology/toneSandhi";
import { audioPlayer } from "../../services/audio/audioPlayer";
import {
  LivePitchTracker,
  type LivePitchSnapshot,
  type PitchTrackerState,
} from "../../services/audio/pitchTracker";
import { SegmentedProgressBar } from "../layout/SegmentedProgressBar";
import { PinyinSoundboard } from "./PinyinSoundboard";
import { SandhiSimulator } from "./SandhiSimulator";
import { SpanishMinimalPairsDrill } from "./SpanishMinimalPairsDrill";
import { ToneContourCanvas } from "./ToneContourCanvas";

interface ToneLabViewProps {
  trials: readonly ToneTrialRecord[];
  playbackRate: 0.8 | 1 | 1.15;
  onRecordTrial: (
    trial: Omit<ToneTrialRecord, "id" | "clientEventId" | "createdAt">,
  ) => Promise<void>;
  onChangeRate: (rate: 0.8 | 1 | 1.15) => void;
}

const MODE_LABELS: Array<{ id: ToneLabMode; label: string }> = [
  { id: "adaptive", label: "Adaptativo HVPT" },
  { id: "anchor", label: "Anclaje inicial" },
  { id: "confusable", label: "Confusables (T2↔T3)" },
  { id: "sandhi", label: "Tone Sandhi (不/一/T3)" },
  { id: "all20", label: "Los 20 pares" },
];

function formatPairBadge(key: TonePairKey): string {
  const [t1, t2] = parseTonePairKey(key);
  const s1 = getToneSymbol(t1);
  const s2 = getToneSymbol(t2);
  return `T${t1} ${s1} + T${t2 === 0 ? "0" : t2} ${s2}`;
}

export function ToneLabView({
  trials,
  playbackRate,
  onRecordTrial,
  onChangeRate,
}: ToneLabViewProps) {
  const [mode, setMode] = useState<ToneLabMode>("adaptive");
  const [activeSubTab, setActiveSubTab] = useState<"drill" | "sandhi" | "heatmap" | "spanish">("drill");
  const [currentDrill, setCurrentDrill] = useState<TonePairDrill>(() =>
    selectNextToneDrill(TONE_PAIR_DRILLS, trials, "adaptive"),
  );
  const [speaker, setSpeaker] = useState<SpeakerProfile>(() => pickNextHvptSpeaker());
  const [choices, setChoices] = useState<TonePairKey[]>(() =>
    generateTonePairChoices(currentDrill.pairKey),
  );
  const [chosenPair, setChosenPair] = useState<TonePairKey | null>(null);
  const [trialStartedAt, setTrialStartedAt] = useState<number>(() => Date.now());
  const [shadowingActive, setShadowingActive] = useState(false);

  // Optional 100% local live pitch tracker (ADR-003)
  const trackerRef = useRef<LivePitchTracker | null>(null);
  const [micState, setMicState] = useState<PitchTrackerState>("idle");
  const [micMessage, setMicMessage] = useState<string | null>(null);
  const [pitchSnapshot, setPitchSnapshot] = useState<LivePitchSnapshot | null>(null);

  const summary = useMemo(() => computeToneConfusionSummary(trials), [trials]);
  const resolvedSyllables = useMemo(
    () => resolveToneSandhi(currentDrill.syllables),
    [currentDrill],
  );
  const surfacePairKey = useMemo<TonePairKey>(() => {
    const s0 = resolvedSyllables[0]?.surfaceTone ?? currentDrill.firstTone;
    const s1 = resolvedSyllables[1]?.surfaceTone ?? currentDrill.secondTone;
    const first = (s0 === 0 ? currentDrill.firstTone : s0) as 1 | 2 | 3 | 4;
    return makeTonePairKey(first, s1);
  }, [resolvedSyllables, currentDrill]);

  const referenceChao = useMemo(
    () => samplePhraseContour(resolvedSyllables, 18).map((p) => p.pitch),
    [resolvedSyllables],
  );

  const pitchSimilarity = useMemo(() => {
    if (!pitchSnapshot) return null;
    return computeContourSimilarity(referenceChao, pitchSnapshot.chaoSeries);
  }, [pitchSnapshot, referenceChao]);

  const playCurrent = useCallback(
    async (playMode: "speech" | "contour_hum" = "speech", overrideSpeaker?: SpeakerProfile) => {
      const spk = overrideSpeaker ?? speaker;
      await audioPlayer.play({
        text: currentDrill.hanzi,
        audioKey: currentDrill.audioKey,
        speakerId: spk.id,
        syllables: currentDrill.syllables,
        rate: playbackRate,
        mode: playMode,
      });
    },
    [currentDrill, playbackRate, speaker],
  );

  const loadNextDrill = useCallback(
    (nextMode: ToneLabMode = mode) => {
      const next = selectNextToneDrill(TONE_PAIR_DRILLS, trials, nextMode, currentDrill.id);
      const nextSpeaker = pickNextHvptSpeaker(speaker.id);
      setCurrentDrill(next);
      setSpeaker(nextSpeaker);
      setChoices(generateTonePairChoices(next.pairKey));
      setChosenPair(null);
      setShadowingActive(false);
      setTrialStartedAt(Date.now());
      trackerRef.current?.clearHistory();
      setPitchSnapshot(null);

      void audioPlayer.play({
        text: next.hanzi,
        audioKey: next.audioKey,
        speakerId: nextSpeaker.id,
        syllables: next.syllables,
        rate: playbackRate,
      });
    },
    [currentDrill.id, mode, playbackRate, speaker.id, trials],
  );

  const handleChoose = useCallback(
    async (picked: TonePairKey) => {
      if (chosenPair !== null) return;
      setChosenPair(picked);
      const correct = picked === currentDrill.pairKey || (currentDrill.isSandhi && picked === surfacePairKey);
      const responseMs = Math.max(100, Date.now() - trialStartedAt);

      await onRecordTrial({
        drillId: currentDrill.id,
        pairKey: currentDrill.pairKey,
        expectedPair: currentDrill.pairKey,
        chosenPair: picked,
        correct,
        speakerId: speaker.id,
        isSandhi: currentDrill.isSandhi,
        responseMs,
      });
    },
    [chosenPair, currentDrill, onRecordTrial, speaker.id, surfacePairKey, trialStartedAt],
  );

  // Stop microphone cleanly when leaving the Tone Lab
  useEffect(() => {
    return () => {
      trackerRef.current?.stop();
      audioPlayer.stop();
    };
  }, []);

  // Keyboard shortcuts for low-friction desktop HVPT sessions
  useEffect(() => {
    if (activeSubTab !== "drill") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        void playCurrent("speech");
      } else if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        void playCurrent("contour_hum");
      } else if (chosenPair === null && ["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const pick = choices[idx];
        if (pick) {
          e.preventDefault();
          void handleChoose(pick);
        }
      } else if (chosenPair !== null && e.key === "Enter") {
        e.preventDefault();
        loadNextDrill();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeSubTab, choices, chosenPair, handleChoose, loadNextDrill, playCurrent]);

  const toggleMicrophone = async () => {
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

  const playContrastDrill = (pairKey: TonePairKey) => {
    const drill = TONE_PAIR_DRILLS.find((d) => d.pairKey === pairKey);
    if (!drill) return;
    void audioPlayer.play({
      text: drill.hanzi,
      audioKey: drill.audioKey,
      speakerId: speaker.id,
      syllables: drill.syllables,
      rate: playbackRate,
    });
  };

  const isCorrect =
    chosenPair !== null &&
    (chosenPair === currentDrill.pairKey ||
      (currentDrill.isSandhi && chosenPair === surfacePairKey));

  return (
    <section className="simple-container direction-column gap-24">
      <div className="simple-container justify-between align-center flex-wrap gap-12">
        <div>
          <span className="label-medium primary-text">BLOQUE 1 · REENTRENAMIENTO AUDITIVO HVPT</span>
          <h1 className="headline-medium">Laboratorio de Tonos (20 pares + Sandhi)</h1>
        </div>
        <div className="simple-container gap-8 flex-wrap" role="tablist" aria-label="Secciones del Laboratorio de Tonos">
          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === "drill"}
            className={
              activeSubTab === "drill"
                ? "style-7 primary-container on-primary-container-text rounded"
                : "style-6 rounded"
            }
            onClick={() => setActiveSubTab("drill")}
          >
            Entrenar HVPT
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === "sandhi"}
            className={
              activeSubTab === "sandhi"
                ? "style-7 primary-container on-primary-container-text rounded"
                : "style-6 rounded"
            }
            onClick={() => setActiveSubTab("sandhi")}
          >
            Simulador Sandhi
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === "heatmap"}
            className={
              activeSubTab === "heatmap"
                ? "style-7 primary-container on-primary-container-text rounded"
                : "style-6 rounded"
            }
            onClick={() => setActiveSubTab("heatmap")}
          >
            Mapa 4×5 ({summary.totalTrials})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSubTab === "spanish"}
            className={
              activeSubTab === "spanish"
                ? "style-7 primary-container on-primary-container-text rounded"
                : "style-6 rounded"
            }
            onClick={() => setActiveSubTab("spanish")}
          >
            Guía Hispanohablantes
          </button>
        </div>
      </div>

      {activeSubTab === "drill" && (
        <div className="c-study-stage simple-container direction-column gap-16">
          <SegmentedProgressBar
            completed={
              trials.filter(
                (t) =>
                  new Date(t.createdAt).toDateString() === new Date().toDateString(),
              ).length
            }
            total={15}
            labelEs="Progreso de los 15 ensayos HVPT recomendados hoy"
          />
          {/* Selector de progresión adaptativa y velocidad */}
          <div className="simple-container justify-between align-center flex-wrap gap-8">
            <div className="simple-container gap-8 flex-wrap" aria-label="Modo de dificultad HVPT">
              {MODE_LABELS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={
                    mode === m.id
                      ? "style-2 rounded primary-container on-primary-container-text"
                      : "style-6 rounded"
                  }
                  onClick={() => {
                    setMode(m.id);
                    loadNextDrill(m.id);
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="simple-container gap-8 align-center">
              <button
                type="button"
                className="style-6 rounded"
                onClick={() =>
                  onChangeRate(playbackRate === 0.8 ? 1 : playbackRate === 1 ? 1.15 : 0.8)
                }
                aria-label="Cambiar velocidad de reproducción"
              >
                Velocidad: {playbackRate}×
              </button>
            </div>
          </div>

          {/* Tarjeta principal de discriminación auditiva */}
          <div className="content-box border-hairline padding-24 gap-16">
            <div className="simple-container justify-between align-center flex-wrap gap-8">
              <span className="label-medium on-surface-variant-text">
                {speaker.labelEs} · {HVPT_SPEAKERS.length} hablantes rotativos
              </span>
              {currentDrill.isSandhi && (
                <span className="c-sandhi-tag">Incluye regla de Tone Sandhi</span>
              )}
            </div>

            <div
              className="simple-container direction-column align-center gap-12"
              style={{ paddingBlock: 12 }}
            >
              {chosenPair === null ? (
                <>
                  <p className="body-medium on-surface-variant-text" style={{ textAlign: "center" }}>
                    Escucha sin leer el pinyin y elige el par tonal que oyes.
                  </p>
                  <div className="simple-container gap-12 flex-wrap justify-center">
                    <button
                      type="button"
                      className="style-7 primary-container on-primary-container-text rounded animation-spring-pop"
                      onClick={() => void playCurrent("speech")}
                    >
                      Escuchar palabra (R)
                    </button>
                    <button
                      type="button"
                      className="style-6 rounded"
                      onClick={() => void playCurrent("contour_hum")}
                    >
                      Solo contorno F0 (H)
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="c-syllable-row" lang="zh-Hans">
                    {resolvedSyllables.map((syl, i) => (
                      <span key={`${syl.hanzi}-${i}`} className="c-syllable-unit">
                        <span className={`c-pinyin-cue c-tone-${syl.surfaceTone}`}>
                          {syl.surfacePinyin}
                          {syl.lexicalTone !== syl.surfaceTone && (
                            <small className="on-surface-variant-text">({syl.lexicalPinyin})</small>
                          )}
                        </span>
                        <span className="c-hanzi-hero">{syl.hanzi}</span>
                      </span>
                    ))}
                  </div>
                  <p className="title-medium">{currentDrill.meaningEs}</p>
                  <div className="simple-container gap-8 flex-wrap justify-center">
                    <button
                      type="button"
                      className="style-6 rounded"
                      onClick={() => void playCurrent("speech")}
                    >
                      Repetir voz (R)
                    </button>
                    <button
                      type="button"
                      className="style-6 rounded"
                      onClick={() => void playCurrent("contour_hum")}
                    >
                      Oír F0 puro (H)
                    </button>
                    <button
                      type="button"
                      className="style-6 rounded"
                      onClick={() => {
                        setShadowingActive(true);
                        void playCurrent("speech");
                      }}
                    >
                      Shadowing (escucha y repite)
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* 4 opciones de par tonal */}
            <div className="c-grid-2" role="group" aria-label="Opciones de par tonal">
              {choices.map((pairKey, idx) => {
                const isPicked = chosenPair === pairKey;
                const isAnswer =
                  pairKey === currentDrill.pairKey ||
                  (currentDrill.isSandhi && pairKey === surfacePairKey);
                let borderStyle: React.CSSProperties = {};
                if (chosenPair !== null) {
                  if (isAnswer) {
                    borderStyle = {
                      borderColor: "var(--c-tone-2)",
                      background: "color-mix(in oklab, var(--c-tone-2) 14%, var(--md-sys-color-surface-container-low))",
                    };
                  } else if (isPicked && !isAnswer) {
                    borderStyle = {
                      borderColor: "var(--c-tone-4)",
                      background: "color-mix(in oklab, var(--c-tone-4) 14%, var(--md-sys-color-surface-container-low))",
                    };
                  }
                }

                return (
                  <button
                    key={pairKey}
                    type="button"
                    className={`c-rating-btn ${isPicked && !isAnswer ? "anim-error-shake" : ""}`}
                    style={borderStyle}
                    disabled={chosenPair !== null}
                    onClick={() => void handleChoose(pairKey)}
                  >
                    <span className="title-small">{formatPairBadge(pairKey)}</span>
                    <span className="label-small on-surface-variant-text">Tecla {idx + 1}</span>
                  </button>
                );
              })}
            </div>

            {/* Retroalimentación inmediata, contorno F0, sandhi y comparación en contraste */}
            {chosenPair !== null && (
              <div className="simple-container direction-column gap-12 top-margin-8" aria-live="polite">
                <div className="content-box surface-container padding-16 gap-8">
                  <strong style={{ color: isCorrect ? "var(--c-tone-2)" : "var(--c-tone-4)" }}>
                    {isCorrect
                      ? `Correcto · ${formatPairBadge(currentDrill.pairKey)}`
                      : `Escuchaste ${formatPairBadge(currentDrill.pairKey)} · Elegiste ${formatPairBadge(chosenPair)}`}
                  </strong>

                  {hasActiveSandhi(resolvedSyllables) && (
                    <p className="body-small">
                      <strong>Tone Sandhi activo:</strong>{" "}
                      {currentDrill.sandhiExplanationEs ??
                        resolvedSyllables.find((s) => s.explanationEs)?.explanationEs}
                    </p>
                  )}

                  {resolvedSyllables.some((s) => s.sandhiRule === "half_third") && (
                    <p className="body-small on-surface-variant-text">
                      <strong>Medio tono 3 [21]:</strong> La primera sílaba desciende grave y corta sin subir.
                    </p>
                  )}

                  {!isCorrect && (
                    <div className="simple-container gap-8 flex-wrap">
                      <button
                        type="button"
                        className="style-6 rounded"
                        onClick={() => void playCurrent("speech")}
                      >
                        Oír correcto ({currentDrill.pairKey})
                      </button>
                      <button
                        type="button"
                        className="style-6 rounded"
                        onClick={() => playContrastDrill(chosenPair)}
                      >
                        Comparar con {chosenPair}
                      </button>
                    </div>
                  )}
                </div>

                <ToneContourCanvas
                  syllables={resolvedSyllables}
                  userChaoSeries={pitchSnapshot?.chaoSeries}
                  labelEs={`Contorno tonal para ${currentDrill.hanzi}`}
                />

                {shadowingActive && (
                  <p className="body-small" style={{ color: "var(--c-tone-2)" }}>
                    <strong>Shadowing:</strong> Repite en voz alta justo después de la voz modelo imitando la curva.
                  </p>
                )}

                {/* Control opt-in de micrófono para contorno F0 en vivo (100% local) */}
                <div className="content-box surface-container padding-16 gap-8">
                  <div className="simple-container justify-between align-center flex-wrap gap-8">
                    <div>
                      <strong className="title-small">Contorno de tu voz en vivo (opcional)</strong>
                      <p className="body-small on-surface-variant-text">
                        Procesado 100% local en tu navegador (AudioWorklet + Pitchy). Ningún audio sale de tu dispositivo.
                      </p>
                    </div>
                    <button
                      type="button"
                      className={
                        micState === "listening"
                          ? "style-7 primary-container on-primary-container-text rounded"
                          : "style-6 rounded"
                      }
                      onClick={() => void toggleMicrophone()}
                    >
                      {micState === "listening" ? "Detener micrófono" : "Activar micrófono (opt-in)"}
                    </button>
                  </div>

                  {micState === "listening" && (
                    <div className="simple-container gap-16 flex-wrap body-small tabular-nums">
                      <span>
                        F0 actual:{" "}
                        <strong>
                          {pitchSnapshot?.currentHz ? `${Math.round(pitchSnapshot.currentHz)} Hz` : "habla ahora…"}
                        </strong>
                      </span>
                      {pitchSnapshot?.speakerMedianHz && (
                        <span>
                          Base vocal: <strong>{Math.round(pitchSnapshot.speakerMedianHz)} Hz</strong>
                        </span>
                      )}
                      {pitchSimilarity !== null && (
                        <span style={{ color: "var(--c-tone-2)" }}>
                          Similitud de forma: <strong>{pitchSimilarity}%</strong>
                        </span>
                      )}
                    </div>
                  )}

                  {micMessage && (
                    <p className="body-small on-surface-variant-text">{micMessage}</p>
                  )}
                </div>

                <div className="simple-container justify-right">
                  <button
                    type="button"
                    className="style-7 primary-container on-primary-container-text rounded animation-spring-pop"
                    onClick={() => loadNextDrill()}
                  >
                    Siguiente par tonal (Enter) →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeSubTab === "sandhi" && (
        <SandhiSimulator speakerId={speaker.id} playbackRate={playbackRate} />
      )}

      {activeSubTab === "heatmap" && (
        <div className="content-box border-hairline padding-24 gap-16">
          <div className="simple-container justify-between align-center flex-wrap gap-8">
            <div>
              <h2 className="title-large">Mapa de calor · 20 pares tonales (4 × 5)</h2>
              <p className="body-small on-surface-variant-text">
                Toca cualquier celda para escuchar una palabra real de ese par. El selector adaptativo prioriza las celdas débiles.
              </p>
            </div>
            <div className="simple-container gap-12 body-small tabular-nums">
              <span>
                Global:{" "}
                <strong>
                  {summary.overallAccuracy !== null
                    ? `${Math.round(summary.overallAccuracy * 100)}%`
                    : "Sin ensayos"}
                </strong>
              </span>
              <span>
                Confusión T2↔T3:{" "}
                <strong>
                  {summary.t2t3ConfusionRate !== null
                    ? `${Math.round(summary.t2t3ConfusionRate * 100)}%`
                    : "—"}
                </strong>
              </span>
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table className="c-heatmap-table">
              <caption className="visually-hidden">
                Precisión por par tonal (primera sílaba en filas T1 a T4, segunda sílaba en columnas T1 a T0)
              </caption>
              <thead>
                <tr>
                  <th scope="col">1.ª \ 2.ª</th>
                  {SECOND_TONES.map((t2) => (
                    <th key={t2} scope="col">
                      T{t2 === 0 ? "0 ·" : `${t2} ${getToneSymbol(t2)}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FIRST_TONES.map((t1) => (
                  <tr key={t1}>
                    <th scope="row">
                      T{t1} {getToneSymbol(t1)}
                    </th>
                    {SECOND_TONES.map((t2) => {
                      const key = makeTonePairKey(t1, t2);
                      const stat = summary.pairStats[key];
                      const drill = TONE_PAIR_DRILLS.find((d) => d.pairKey === key);
                      const cellClass =
                        stat.status === "weak"
                          ? "c-heat-cell c-heat-cell--weak"
                          : stat.status === "learning"
                            ? "c-heat-cell c-heat-cell--learning"
                            : stat.status === "mastered"
                              ? "c-heat-cell c-heat-cell--mastered"
                              : "c-heat-cell";

                      return (
                        <td key={key}>
                          <button
                            type="button"
                            className={cellClass}
                            style={{ inlineSize: "100%", cursor: "pointer" }}
                            onClick={() => drill && playContrastDrill(key)}
                            aria-label={`Par ${key}, ejemplo ${drill?.hanzi ?? ""}, precisión ${
                              stat.recentAccuracy !== null ? `${Math.round(stat.recentAccuracy * 100)}%` : "sin ensayos"
                            }`}
                          >
                            <div lang="zh-Hans" style={{ fontSize: 16 }}>
                              {drill?.hanzi}
                            </div>
                            <div>
                              {stat.recentAccuracy !== null
                                ? `${Math.round(stat.recentAccuracy * 100)}%`
                                : "—"}
                            </div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === "spanish" && (
        <div className="simple-container direction-column gap-16">
          <SpanishMinimalPairsDrill speakerId={speaker.id} playbackRate={playbackRate} />
          <PinyinSoundboard speakerId={speaker.id} playbackRate={playbackRate} />
          <div className="c-grid-2">
            {SPANISH_PHONOLOGY_NOTES.map((note) => (
              <article key={note.id} className="content-box border-hairline padding-24 gap-12">
                <span className="label-small primary-text">{note.contrastPair}</span>
                <h2 className="title-medium">{note.titleEs}</h2>
                <p className="body-medium on-surface-variant-text">{note.explanationEs}</p>
                <p className="body-small" style={{ color: "var(--c-tone-2)" }}>
                  <strong>Práctica rápida:</strong> {note.tipEs}
                </p>
                <div className="simple-container gap-8 flex-wrap">
                  {note.examples.map((ex) => {
                    const res = resolveToneSandhi(ex.syllables);
                    return (
                      <button
                        key={ex.hanzi}
                        type="button"
                        className="style-6 rounded"
                        onClick={() =>
                          void audioPlayer.play({
                            text: ex.hanzi,
                            audioKey: ex.audioKey,
                            speakerId: speaker.id,
                            syllables: ex.syllables,
                            rate: playbackRate,
                          })
                        }
                      >
                        <span lang="zh-Hans">{ex.hanzi}</span> ·{" "}
                        {res.map((r) => r.surfacePinyin).join(" ")} ({ex.meaningEs})
                      </button>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

import { useState } from "react";
import { REFERENCE_TONES } from "../../data/module0-phonetics";
import { resolveToneSandhi } from "../../domain/phonology/toneSandhi";
import { audioPlayer } from "../../services/audio/audioPlayer";
import { ToneContourCanvas } from "../tone-lab/ToneContourCanvas";

interface OnboardingViewProps {
  onComplete: () => void;
}

export function OnboardingView({ onComplete }: OnboardingViewProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [audioChecked, setAudioChecked] = useState(false);

  const currentTone = REFERENCE_TONES[selectedIdx]!;
  const resolved = resolveToneSandhi([
    {
      hanzi: currentTone.exampleHanzi,
      basePinyin: "ma",
      lexicalTone: currentTone.tone,
    },
  ]);

  const handlePlayTone = async (mode: "speech" | "contour_hum" = "speech") => {
    await audioPlayer.play({
      text: currentTone.exampleHanzi,
      audioKey: currentTone.audioKey,
      speakerId: "zf_xiaobei",
      syllables: [{ hanzi: currentTone.exampleHanzi, basePinyin: "ma", lexicalTone: currentTone.tone }],
      mode,
    });
    setAudioChecked(true);
  };

  return (
    <section className="c-study-stage simple-container direction-column gap-24">
      <div className="content-box border-hairline padding-24 gap-16">
        <span className="label-medium primary-text">NIVEL 0 ABSOLUTO · PROTOCOLO BASADO EN EVIDENCIA</span>
        <h1 className="display-small">Aprende mandarín desde cómo lo procesa tu cerebro</h1>
        <p className="body-large on-surface-variant-text">
          Sin rachas superficiales, sin vidas y sin traducir palabras sueltas. Entrenarás en el
          orden neurocognitivo óptimo para un hispanohablante:
        </p>

        <div className="c-grid-4" style={{ marginTop: 4 }}>
          <div className="content-box surface-container padding-16 gap-4">
            <span className="label-small primary-text">01 · OÍDO (HVPT)</span>
            <strong className="title-small">20 pares tonales</strong>
            <span className="body-small on-surface-variant-text">
              Múltiples voces + contorno visual y reglas reales de <em>tone sandhi</em>.
            </span>
          </div>
          <div className="content-box surface-container padding-16 gap-4">
            <span className="label-small primary-text">02 · FORMA (VWFA)</span>
            <strong className="title-small">Chunking sin pinyin fijo</strong>
            <span className="body-small on-surface-variant-text">
              Componentes fono-semánticos y desvanecimiento automático del pinyin.
            </span>
          </div>
          <div className="content-box surface-container padding-16 gap-4">
            <span className="label-small primary-text">03 · MEMORIA (FSRS-6)</span>
            <strong className="title-small">Recuperación multimodal</strong>
            <span className="body-small on-surface-variant-text">
              Audio-first, frases con hueco (<em>cloze</em>) e intercalado inteligente.
            </span>
          </div>
          <div className="content-box surface-container padding-16 gap-4">
            <span className="label-small primary-text">04 · SUEÑO (SWS)</span>
            <strong className="title-small">Consolidación 5 min</strong>
            <span className="body-small on-surface-variant-text">
              Microsesión nocturna tranquila solo con lo visto hoy antes de dormir.
            </span>
          </div>
        </div>
      </div>

      <div className="content-box border-hairline padding-24 gap-16">
        <div className="simple-container justify-between align-center flex-wrap gap-12">
          <div>
            <h2 className="title-large">Prueba rápida de audio: los 5 tonos de referencia</h2>
            <p className="body-medium on-surface-variant-text">
              Ponte auriculares si puedes y escucha cómo cambia el significado de «ma» según el contorno tonal.
            </p>
          </div>
          {audioChecked && (
            <span className="c-role-pill c-role-pill--semantic">Audio comprobado</span>
          )}
        </div>

        <div className="simple-container gap-8 flex-wrap" role="tablist" aria-label="Tonos de referencia">
          {REFERENCE_TONES.map((t, idx) => (
            <button
              key={t.tone}
              type="button"
              role="tab"
              aria-selected={selectedIdx === idx}
              className={
                selectedIdx === idx
                  ? "style-7 primary-container on-primary-container-text rounded"
                  : "style-6 rounded"
              }
              onClick={() => {
                setSelectedIdx(idx);
                void audioPlayer.play({
                  text: t.exampleHanzi,
                  audioKey: t.audioKey,
                  speakerId: "zf_xiaobei",
                  syllables: [{ hanzi: t.exampleHanzi, basePinyin: "ma", lexicalTone: t.tone }],
                });
                setAudioChecked(true);
              }}
            >
              <span lang="zh-Hans">{t.exampleHanzi}</span> · {t.examplePinyin} ({t.tone === 0 ? "T0" : `T${t.tone}`})
            </button>
          ))}
        </div>

        <div className="c-grid-2 align-center">
          <div className="simple-container direction-column gap-8">
            <div className="simple-container align-center gap-16">
              <span className={`c-hanzi-hero c-tone-${currentTone.tone}`} lang="zh-Hans">
                {currentTone.exampleHanzi}
              </span>
              <div className="simple-container direction-column gap-4">
                <strong className="title-medium">{currentTone.nameEs}</strong>
                <span className="body-medium">
                  <strong>{currentTone.examplePinyin}</strong> — {currentTone.exampleMeaningEs}
                </span>
              </div>
            </div>
            <p className="body-medium on-surface-variant-text">{currentTone.cueEs}</p>
            <p className="body-small" style={{ color: "var(--c-tone-3)" }}>
              <strong>Clave para hispanohablantes:</strong> {currentTone.spanishWarningEs}
            </p>
            <div className="simple-container gap-8 flex-wrap top-margin-8">
              <button
                type="button"
                className="style-7 primary-container on-primary-container-text rounded anim-ripple"
                onClick={() => void handlePlayTone("speech")}
              >
                Escuchar voz
              </button>
              <button
                type="button"
                className="style-6 rounded"
                onClick={() => void handlePlayTone("contour_hum")}
              >
                Escuchar contorno F0 puro
              </button>
            </div>
          </div>

          <ToneContourCanvas
            syllables={resolved}
            labelEs={`Contorno tonal de referencia para ${currentTone.nameEs}`}
          />
        </div>
      </div>

      <div className="simple-container justify-right gap-12">
        <button
          type="button"
          className="style-7 primary-container on-primary-container-text rounded animation-spring-pop"
          onClick={onComplete}
        >
          Empezar Protocolo Diario (Nivel 0) →
        </button>
      </div>
    </section>
  );
}

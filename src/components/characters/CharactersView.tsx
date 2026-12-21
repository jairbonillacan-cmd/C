import { useMemo, useRef, useState } from "react";
import { closeModal, openModal } from "devand-ui";
import {
  COMPONENT_BY_ID,
  MODULE1_COMPONENTS,
  MODULE1_LEXEMES,
  getLexemesUsingComponent,
} from "../../data/curriculumIndex";
import type { ComponentEntry, LexemeEntry } from "../../data/schemas";
import { getItemFadingLevel } from "../../domain/metrics/learningMetrics";
import { getFadingLabelEs, type FadingLevel } from "../../domain/orthography/pinyinFading";
import { hasActiveSandhi, resolveToneSandhi } from "../../domain/phonology/toneSandhi";
import type { SrsCardRecord } from "../../domain/srs/scheduler";
import { useAccessibleDialogRef } from "../../hooks/useDevandUI";
import { audioPlayer } from "../../services/audio/audioPlayer";
import { FadingSyllables } from "./FadingSyllables";
import { HanziTraceCanvas } from "./HanziTraceCanvas";

interface CharactersViewProps {
  cards: readonly SrsCardRecord[];
  playbackRate: 0.8 | 1;
}

export function CharactersView({ cards, playbackRate }: CharactersViewProps) {
  const [subTab, setSubTab] = useState<"components" | "lexemes">("components");
  const [selectedComponent, setSelectedComponent] = useState<ComponentEntry>(MODULE1_COMPONENTS[0]!);
  const [selectedLexeme, setSelectedLexeme] = useState<LexemeEntry>(MODULE1_LEXEMES[0]!);
  const [previewFadingOverride, setPreviewFadingOverride] = useState<FadingLevel | "auto">("auto");

  // Optional micro-tracing native <dialog> using devand-ui top-layer physics
  const traceDialogRef = useRef<HTMLDialogElement | null>(null);
  useAccessibleDialogRef(traceDialogRef);
  const [traceChar, setTraceChar] = useState<string | null>(null);

  const openTracer = (glyph: string, originEl: HTMLElement | null) => {
    setTraceChar(glyph);
    if (traceDialogRef.current) {
      openModal(traceDialogRef.current, { originEl, variant: "radial-origin" });
    }
  };

  const closeTracer = () => {
    if (traceDialogRef.current) {
      void closeModal(traceDialogRef.current);
    }
    setTraceChar(null);
  };

  const derivedForComponent = useMemo(
    () => getLexemesUsingComponent(selectedComponent.id),
    [selectedComponent.id],
  );

  const realFadingLevel = getItemFadingLevel(selectedLexeme.id, cards);
  const activeFadingLevel: FadingLevel =
    previewFadingOverride === "auto" ? realFadingLevel : previewFadingOverride;

  const resolvedLexeme = useMemo(
    () => resolveToneSandhi(selectedLexeme.syllables),
    [selectedLexeme],
  );

  return (
    <section className="simple-container direction-column gap-24">
      <div className="simple-container justify-between align-center flex-wrap gap-12">
        <div>
          <span className="label-medium primary-text">BLOQUE 2 · CHUNKING ORTOGRÁFICO (VWFA)</span>
          <h1 className="headline-medium">Descomposición de Caracteres y Componentes</h1>
        </div>

        <div className="simple-container gap-8" role="tablist" aria-label="Vista de caracteres">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "components"}
            className={
              subTab === "components"
                ? "style-7 primary-container on-primary-container-text rounded"
                : "style-6 rounded"
            }
            onClick={() => setSubTab("components")}
          >
            18 Componentes base
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "lexemes"}
            className={
              subTab === "lexemes"
                ? "style-7 primary-container on-primary-container-text rounded"
                : "style-6 rounded"
            }
            onClick={() => setSubTab("lexemes")}
          >
            {MODULE1_LEXEMES.length} Palabras derivadas
          </button>
        </div>
      </div>

      {subTab === "components" ? (
        <div className="c-grid-2">
          {/* Galería compacta de los 18 componentes productivos */}
          <div className="content-box border-hairline padding-16 gap-12">
            <h2 className="title-medium">Elige un bloque reutilizable</h2>
            <p className="body-small on-surface-variant-text">
              En lugar de memorizar caracteres trazo por trazo, agrupa bloques visuales frecuentes en la VWFA.
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(76px, 1fr))",
                gap: 8,
              }}
            >
              {MODULE1_COMPONENTS.map((comp) => {
                const isSelected = comp.id === selectedComponent.id;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    className={
                      isSelected
                        ? "style-7 primary-container on-primary-container-text rounded"
                        : "style-6 rounded"
                    }
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      padding: "10px 6px",
                      gap: 2,
                    }}
                    onClick={() => setSelectedComponent(comp)}
                  >
                    <span className="c-hanzi-md" lang="zh-Hans">
                      {comp.glyph}
                    </span>
                    <span className="label-small">{comp.nameEs}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ficha cognitiva del componente seleccionado */}
          <article className="content-box border-hairline padding-24 gap-16">
            <div className="simple-container justify-between align-start gap-12">
              <div className="simple-container align-center gap-16">
                <span className="c-hanzi-hero" lang="zh-Hans">
                  {selectedComponent.glyph}
                </span>
                <div className="simple-container direction-column gap-4">
                  <h2 className="headline-small">{selectedComponent.nameEs}</h2>
                  <span className="body-medium">{selectedComponent.meaningEs}</span>
                  <div className="simple-container gap-8 flex-wrap">
                    <span className="c-role-pill c-role-pill--semantic">
                      {selectedComponent.roleHint === "both"
                        ? "Semántico + Fonético"
                        : selectedComponent.roleHint === "phonetic"
                          ? "Pista fonética"
                          : "Radical semántico"}
                    </span>
                    <span className="label-small on-surface-variant-text">
                      {selectedComponent.radicalCode} · {selectedComponent.strokeCount} trazos
                    </span>
                    {selectedComponent.variants.length > 0 && (
                      <span className="label-small on-surface-variant-text">
                        Variante lateral: <strong lang="zh-Hans">{selectedComponent.variants.join(", ")}</strong>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <p className="body-medium on-surface-variant-text">{selectedComponent.mnemonicEs}</p>

            {selectedComponent.visualConfusables.length > 0 && (
              <div className="content-box surface-container padding-12 gap-4">
                <span className="label-small" style={{ color: "var(--c-tone-3)" }}>
                  NO CONFUNDIR VISUALMENTE CON
                </span>
                <span className="body-medium" lang="zh-Hans">
                  {selectedComponent.visualConfusables.join(" · ")}
                </span>
              </div>
            )}

            <div className="simple-container gap-8 flex-wrap">
              <button
                type="button"
                className="style-7 primary-container on-primary-container-text rounded anim-ripple"
                onClick={(e) => openTracer(selectedComponent.traceGlyph, e.currentTarget)}
              >
                Micro-trazado guiado (opcional)
              </button>
            </div>

            <div className="simple-container direction-column gap-8">
              <h3 className="title-small">
                Palabras del Módulo 1 que reutilizan «{selectedComponent.glyph}» ({derivedForComponent.length})
              </h3>
              {derivedForComponent.length === 0 ? (
                <p className="body-small on-surface-variant-text">
                  Este bloque aparecerá en el Módulo 2 y sirve como base de contraste visual desde hoy.
                </p>
              ) : (
                <div className="simple-container gap-8 flex-wrap">
                  {derivedForComponent.map((lex) => (
                    <button
                      key={lex.id}
                      type="button"
                      className="style-6 rounded"
                      onClick={() => {
                        setSelectedLexeme(lex);
                        setSubTab("lexemes");
                      }}
                    >
                      <span lang="zh-Hans">{lex.hanzi}</span> · {lex.meaningEs}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </article>
        </div>
      ) : (
        <div className="c-grid-2">
          {/* Lista de lexemas del Módulo 1 */}
          <div className="content-box border-hairline padding-16 gap-12">
            <h2 className="title-medium">Vocabulario núcleo ({MODULE1_LEXEMES.length})</h2>
            <p className="body-small on-surface-variant-text">
              Intersección HSK 3.0 Nivel 1 ∩ frecuencia oral. Cada ítem evoluciona automáticamente en su nivel de <em>fading</em>.
            </p>
            <div className="c-lexeme-grid">
              {MODULE1_LEXEMES.map((lex) => {
                const isSelected = lex.id === selectedLexeme.id;
                const lvl = getItemFadingLevel(lex.id, cards);
                return (
                  <button
                    key={lex.id}
                    type="button"
                    className={
                      isSelected
                        ? "c-lexeme-tile style-7 primary-container on-primary-container-text rounded"
                        : "c-lexeme-tile style-6 rounded"
                    }
                    onClick={() => setSelectedLexeme(lex)}
                  >
                    <span className="c-hanzi-md" lang="zh-Hans">
                      {lex.hanzi}
                    </span>
                    <span className="label-small" style={{ opacity: 0.85 }}>
                      {lex.meaningEs.split("/")[0]?.trim()} · N{lvl}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ficha de anatomía fono-semántica del lexema */}
          <article className="content-box border-hairline padding-24 gap-16">
            <div className="simple-container justify-between align-center flex-wrap gap-8">
              <span className="c-role-pill c-role-pill--semantic">
                {getFadingLabelEs(activeFadingLevel)}
                {previewFadingOverride === "auto" ? " (tu SRS)" : " (vista previa)"}
              </span>
              <div className="simple-container gap-4" role="group" aria-label="Simular nivel de desvanecimiento del pinyin">
                {(["auto", 0, 1, 2] as const).map((opt) => (
                  <button
                    key={String(opt)}
                    type="button"
                    className={
                      previewFadingOverride === opt
                        ? "style-2 rounded primary-container on-primary-container-text"
                        : "style-6 rounded"
                    }
                    style={{ padding: "4px 10px", fontSize: 12 }}
                    onClick={() => setPreviewFadingOverride(opt)}
                  >
                    {opt === "auto" ? "Auto" : `N${opt}`}
                  </button>
                ))}
              </div>
            </div>

            <div className="simple-container direction-column align-center gap-8" style={{ paddingBlock: 8 }}>
              <FadingSyllables syllables={selectedLexeme.syllables} fadingLevel={activeFadingLevel} size="hero" />
              <strong className="title-large">{selectedLexeme.meaningEs}</strong>
              <span className="body-small on-surface-variant-text">
                Estructura literal: {selectedLexeme.literalEs}
              </span>

              {hasActiveSandhi(resolvedLexeme) && (
                <span className="c-sandhi-tag">
                  Sandhi: {resolvedLexeme.map((r) => r.lexicalPinyin).join(" ")} →{" "}
                  {resolvedLexeme.map((r) => r.surfacePinyin).join(" ")}
                </span>
              )}

              <div className="simple-container gap-8 flex-wrap top-margin-8">
                <button
                  type="button"
                  className="style-7 primary-container on-primary-container-text rounded anim-ripple"
                  onClick={() =>
                    void audioPlayer.play({
                      text: selectedLexeme.hanzi,
                      audioKey: selectedLexeme.audioKey,
                      syllables: selectedLexeme.syllables,
                      rate: playbackRate,
                    })
                  }
                >
                  Escuchar palabra
                </button>
                {Array.from(new Set(Array.from(selectedLexeme.hanzi))).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    className="style-6 rounded"
                    onClick={(e) => openTracer(ch, e.currentTarget)}
                  >
                    Trazar <span lang="zh-Hans">{ch}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="simple-container direction-column gap-8">
              <h3 className="title-small">Descomposición fono-semántica</h3>
              {selectedLexeme.components.map((compRef, idx) => {
                const comp = COMPONENT_BY_ID.get(compRef.componentId);
                return (
                  <div
                    key={`${compRef.componentId}-${idx}`}
                    className="content-box surface-container padding-12 gap-4"
                  >
                    <div className="simple-container justify-between align-center gap-8">
                      <span className="title-small">
                        <span lang="zh-Hans" style={{ fontSize: 20, marginInlineEnd: 8 }}>
                          {comp?.glyph ?? compRef.charGlyph}
                        </span>
                        {comp?.nameEs ?? compRef.componentId}
                      </span>
                      <span className={`c-role-pill c-role-pill--${compRef.role}`}>
                        {compRef.role === "semantic"
                          ? "Semántico"
                          : compRef.role === "phonetic"
                            ? "Fonético"
                            : "Estructural"}
                      </span>
                    </div>
                    <p className="body-small on-surface-variant-text">{compRef.noteEs}</p>
                  </div>
                );
              })}
            </div>

            <div className="content-box surface-container padding-16 gap-8">
              <span className="label-small primary-text">CONTEXTO EN ORACIÓN</span>
              <p className="c-hanzi-md" lang="zh-Hans" style={{ margin: 0 }}>
                {selectedLexeme.exampleSentence.hanzi}
              </p>
              <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
                {selectedLexeme.exampleSentence.meaningEs}
              </p>
              <div>
                <button
                  type="button"
                  className="style-6 rounded"
                  onClick={() =>
                    void audioPlayer.play({
                      text: selectedLexeme.exampleSentence.hanzi,
                      audioKey: selectedLexeme.exampleSentence.audioKey,
                      syllables: selectedLexeme.exampleSentence.syllables,
                      rate: playbackRate,
                    })
                  }
                >
                  Escuchar oración
                </button>
              </div>
            </div>
          </article>
        </div>
      )}

      {/* Modal nativo <dialog> para micro-trazado guiado opcional */}
      <dialog
        ref={traceDialogRef}
        className="du-dialog du-dialog--stage"
        aria-labelledby="trace-modal-title"
        onClose={() => setTraceChar(null)}
        {...({ closedby: "any" } as Record<string, string>)}
      >
        <div className="c-modal-card simple-container direction-column gap-16">
          <div className="simple-container justify-between align-center">
            <h1 id="trace-modal-title" className="title-large">
              Micro-trazado guiado: <span lang="zh-Hans">{traceChar ?? ""}</span>
            </h1>
            <button type="button" className="style-6 rounded" onClick={closeTracer}>
              Cerrar
            </button>
          </div>
          <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
            Opcional y sin bloqueo: 1 o 2 trazos guiados activan la memoria sensoriomotora para distinguir caracteres parecidos.
          </p>
          {traceChar && <HanziTraceCanvas character={traceChar} />}
        </div>
      </dialog>
    </section>
  );
}

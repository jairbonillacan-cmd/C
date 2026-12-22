import { useEffect, useMemo, useRef, useState } from "react";
import { closeModal, openModal } from "devand-ui";
import {
  ALL_COMPONENTS,
  ALL_LEXEMES,
  COMPONENT_BY_ID,
  getLexemesUsingComponent,
} from "../../data/curriculumIndex";
import type { ComponentEntry, LexemeEntry, StudyModuleNumber } from "../../data/schemas";
import {
  getComponentModuleNumber,
  getLexemeModuleNumber,
} from "../../domain/curriculum/levelRoadmap";
import { getItemFadingLevel } from "../../domain/metrics/learningMetrics";
import {
  classifyComponentFormation,
  classifyLexemeFormation,
} from "../../domain/orthography/familiarity";
import { getFadingLabelEs, type FadingLevel } from "../../domain/orthography/pinyinFading";
import { hasActiveSandhi, resolveToneSandhi } from "../../domain/phonology/toneSandhi";
import type { SrsCardRecord } from "../../domain/srs/scheduler";
import { useAccessibleDialogRef } from "../../hooks/useDevandUI";
import { audioPlayer } from "../../services/audio/audioPlayer";
import { FadingSyllables } from "./FadingSyllables";
import { HanziTraceCanvas } from "./HanziTraceCanvas";
import { VisualConfusablesDrill } from "./VisualConfusablesDrill";

type LexemeFilterId =
  | "all"
  | "greetings"
  | "pronouns"
  | "people"
  | "family"
  | "verbs"
  | "food"
  | "city_weather"
  | "connectors"
  | "particles"
  | "sandhi";

const LEXEME_CLUSTER_FILTERS: Array<{ id: LexemeFilterId; label: string }> = [
  { id: "all", label: "Todos" },
  { id: "greetings", label: "Saludos y cortesía" },
  { id: "pronouns", label: "Pronombres" },
  { id: "people", label: "Personas" },
  { id: "family", label: "Familia" },
  { id: "verbs", label: "Verbos, rutina y ocio" },
  { id: "food", label: "Comida" },
  { id: "city_weather", label: "Ciudad y clima" },
  { id: "connectors", label: "Conectores" },
  { id: "particles", label: "Partículas y tiempo" },
  { id: "sandhi", label: "Con Sandhi" },
];

const MODULE_FILTER_OPTIONS: readonly ("all" | StudyModuleNumber)[] = ["all", 1, 2, 3, 4, 5];

function matchesLexemeCluster(lex: LexemeEntry, filter: LexemeFilterId): boolean {
  if (filter === "all") return true;
  if (filter === "sandhi") return hasActiveSandhi(resolveToneSandhi(lex.syllables));
  if (filter === "greetings") return lex.clusterTag === "greetings" || lex.clusterTag === "courtesy";
  if (filter === "family") return lex.clusterTag === "family";
  if (filter === "verbs") {
    return (
      lex.clusterTag === "verbs-core" ||
      lex.clusterTag === "communication" ||
      lex.clusterTag === "movement" ||
      lex.clusterTag === "study" ||
      lex.clusterTag === "routine" ||
      lex.clusterTag === "leisure"
    );
  }
  if (filter === "city_weather") {
    return (
      lex.clusterTag === "transport" ||
      lex.clusterTag === "places" ||
      lex.clusterTag === "weather" ||
      lex.clusterTag === "shopping"
    );
  }
  if (filter === "connectors") return lex.clusterTag === "connectors";
  if (filter === "particles") {
    return (
      lex.clusterTag === "particles" ||
      lex.clusterTag === "time" ||
      lex.clusterTag === "numbers"
    );
  }
  return lex.clusterTag === filter;
}

interface CharactersViewProps {
  cards: readonly SrsCardRecord[];
  playbackRate: 0.8 | 1 | 1.15;
  initialModuleFilter?: "all" | StudyModuleNumber;
}

export type HanziFontStyle = "sans" | "serif" | "kaiti";

const HANZI_FONT_OPTIONS: Array<{ id: HanziFontStyle; label: string }> = [
  { id: "sans", label: "Sans" },
  { id: "serif", label: "Serif (Libro)" },
  { id: "kaiti", label: "Caligrafía" },
];

function normalizeSearch(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function CharactersView({
  cards,
  playbackRate,
  initialModuleFilter = "all",
}: CharactersViewProps) {
  const [subTab, setSubTab] = useState<"components" | "lexemes" | "confusables">(
    initialModuleFilter === "all" ? "components" : "lexemes",
  );
  const [fontStyle, setFontStyle] = useState<HanziFontStyle>("sans");
  const [componentModuleFilter, setComponentModuleFilter] = useState<"all" | StudyModuleNumber>(
    initialModuleFilter,
  );
  const [selectedComponent, setSelectedComponent] = useState<ComponentEntry>(ALL_COMPONENTS[0]!);
  const [selectedLexeme, setSelectedLexeme] = useState<LexemeEntry>(ALL_LEXEMES[0]!);
  const [searchQuery, setSearchQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState<"all" | StudyModuleNumber>(initialModuleFilter);
  const [clusterFilter, setClusterFilter] = useState<LexemeFilterId>("all");
  const [fadingFilter, setFadingFilter] = useState<"all" | FadingLevel>("all");
  const [previewFadingOverride, setPreviewFadingOverride] = useState<FadingLevel | "auto">("auto");

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
    setComponentModuleFilter(initialModuleFilter);
    if (initialModuleFilter !== "all") {
      setSubTab("lexemes");
      const firstInMod = ALL_LEXEMES.find(
        (l) => getLexemeModuleNumber(l) === initialModuleFilter,
      );
      if (firstInMod) setSelectedLexeme(firstInMod);
    }
  }, [initialModuleFilter]);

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

  const filteredComponents = useMemo(() => {
    if (componentModuleFilter === "all") return ALL_COMPONENTS;
    return ALL_COMPONENTS.filter((c) => getComponentModuleNumber(c) === componentModuleFilter);
  }, [componentModuleFilter]);

  const filteredLexemes = useMemo(() => {
    const q = normalizeSearch(searchQuery);
    return ALL_LEXEMES.filter((lex) => {
      const mod = getLexemeModuleNumber(lex);
      if (moduleFilter !== "all" && mod !== moduleFilter) return false;
      if (!matchesLexemeCluster(lex, clusterFilter)) return false;
      if (fadingFilter !== "all" && getItemFadingLevel(lex.id, cards) !== fadingFilter) {
        return false;
      }
      if (q.length > 0) {
        const plainPinyin = lex.syllables.map((s) => s.basePinyin).join("");
        const spacedPinyin = lex.syllables.map((s) => s.basePinyin).join(" ");
        const haystack = `${lex.hanzi} ${normalizeSearch(lex.meaningEs)} ${plainPinyin} ${spacedPinyin}`;
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [cards, clusterFilter, fadingFilter, moduleFilter, searchQuery]);

  const realFadingLevel = getItemFadingLevel(selectedLexeme.id, cards);
  const activeFadingLevel: FadingLevel =
    previewFadingOverride === "auto" ? realFadingLevel : previewFadingOverride;

  const resolvedLexeme = useMemo(
    () => resolveToneSandhi(selectedLexeme.syllables),
    [selectedLexeme],
  );

  const fontClass = `c-font-${fontStyle}`;
  const compFormation = classifyComponentFormation(selectedComponent);
  const lexFormation = classifyLexemeFormation(selectedLexeme);

  return (
    <section className={`simple-container direction-column gap-24 ${fontClass}`}>
      <div className="simple-container justify-between align-center flex-wrap gap-12">
        <div>
          <span className="label-medium primary-text">BLOQUE 2 · CHUNKING ORTOGRÁFICO (VWFA)</span>
          <h1 className="headline-medium">Descomposición de Caracteres y Componentes</h1>
        </div>

        <div className="simple-container gap-8 flex-wrap align-center">
          <div className="simple-container gap-4 align-center" role="group" aria-label="Tipografía Hanzi (invarianza visual VWFA)">
            <span className="label-small on-surface-variant-text">Tipografía:</span>
            {HANZI_FONT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={
                  fontStyle === opt.id
                    ? "style-7 primary-container on-primary-container-text rounded"
                    : "style-6 rounded"
                }
                style={{ padding: "4px 10px", fontSize: 12 }}
                onClick={() => setFontStyle(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="simple-container gap-8 flex-wrap" role="tablist" aria-label="Vista de caracteres">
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
            {ALL_COMPONENTS.length} Componentes base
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
            {ALL_LEXEMES.length} Palabras derivadas
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "confusables"}
            className={
              subTab === "confusables"
                ? "style-7 primary-container on-primary-container-text rounded"
                : "style-6 rounded"
            }
            onClick={() => setSubTab("confusables")}
          >
            Confusables VWFA
          </button>
          </div>
        </div>
      </div>

      {subTab === "components" ? (
        <div className="c-grid-2">
          {/* Galería compacta de los 42 componentes productivos (M1–M5) */}
          <div className="content-box border-hairline padding-16 gap-12">
            <div className="simple-container justify-between align-center flex-wrap gap-8">
              <h2 className="title-medium">
                Bloques reutilizables ({filteredComponents.length}/{ALL_COMPONENTS.length})
              </h2>
              <div className="simple-container gap-4 flex-wrap" role="group" aria-label="Filtrar componentes por módulo">
                {MODULE_FILTER_OPTIONS.map((m) => (
                  <button
                    key={`cm-${String(m)}`}
                    type="button"
                    className={
                      componentModuleFilter === m
                        ? "style-7 primary-container on-primary-container-text rounded"
                        : "style-6 rounded"
                    }
                    style={{ padding: "3px 9px", fontSize: 12 }}
                    onClick={() => {
                      setComponentModuleFilter(m);
                      if (m !== "all") {
                        const first = ALL_COMPONENTS.find((c) => getComponentModuleNumber(c) === m);
                        if (first) setSelectedComponent(first);
                      }
                    }}
                  >
                    {m === "all" ? "Todos" : `M${m}`}
                  </button>
                ))}
              </div>
            </div>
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
              {filteredComponents.map((comp) => {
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
                    <span className="c-role-pill c-role-pill--phonetic">
                      {compFormation.labelEs}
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
                Palabras del curso (M1–M5) que reutilizan «{selectedComponent.glyph}» ({derivedForComponent.length})
              </h3>
              {derivedForComponent.length === 0 ? (
                <p className="body-small on-surface-variant-text">
                  Este bloque sirve como base de contraste visual y de composición ortográfica.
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
      ) : subTab === "confusables" ? (
        <VisualConfusablesDrill playbackRate={playbackRate} onOpenTracer={openTracer} />
      ) : (
        <div className="c-grid-2">
          {/* Lista de lexemas con búsqueda instantánea y filtros por módulo, familia y fading */}
          <div className="content-box border-hairline padding-16 gap-12">
            <div className="simple-container justify-between align-center flex-wrap gap-8">
              <h2 className="title-medium">
                Vocabulario núcleo ({filteredLexemes.length}/{ALL_LEXEMES.length})
              </h2>
              <div className="simple-container gap-4 flex-wrap" role="group" aria-label="Filtrar por módulo">
                {MODULE_FILTER_OPTIONS.map((m) => (
                  <button
                    key={`m-${String(m)}`}
                    type="button"
                    className={
                      moduleFilter === m
                        ? "style-7 primary-container on-primary-container-text rounded"
                        : "style-6 rounded"
                    }
                    style={{ padding: "3px 9px", fontSize: 12 }}
                    onClick={() => {
                      setModuleFilter(m);
                      if (m !== "all") {
                        const first = ALL_LEXEMES.find((l) => getLexemeModuleNumber(l) === m);
                        if (first) setSelectedLexeme(first);
                      }
                    }}
                  >
                    {m === "all" ? "Todos" : `M${m}`}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="search"
              className="c-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar hanzi, pinyin o español (ej. 茶, pingguo, ditie, familia)…"
              aria-label="Buscar palabra por hanzi, pinyin o español"
            />

            <div className="simple-container justify-between align-center flex-wrap gap-8">
              <div className="simple-container gap-6 flex-wrap" role="group" aria-label="Filtrar por familia semántica">
                {LEXEME_CLUSTER_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={
                      clusterFilter === f.id
                        ? "style-7 primary-container on-primary-container-text rounded"
                        : "style-6 rounded"
                    }
                    style={{ padding: "4px 10px", fontSize: 12 }}
                    onClick={() => setClusterFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="simple-container gap-4" role="group" aria-label="Filtrar por nivel de desvanecimiento">
                {(["all", 0, 1, 2] as const).map((lvl) => (
                  <button
                    key={`f-${String(lvl)}`}
                    type="button"
                    className={
                      fadingFilter === lvl
                        ? "style-7 primary-container on-primary-container-text rounded"
                        : "style-6 rounded"
                    }
                    style={{ padding: "3px 9px", fontSize: 12 }}
                    onClick={() => setFadingFilter(lvl)}
                  >
                    {lvl === "all" ? "Fading" : `N${lvl}`}
                  </button>
                ))}
              </div>
            </div>
            {filteredLexemes.length === 0 ? (
              <p className="body-small on-surface-variant-text">
                Ninguna palabra coincide con el filtro actual. Prueba cambiar el nivel de fading o la familia.
              </p>
            ) : (
              <div className="c-lexeme-grid">
                {filteredLexemes.map((lex) => {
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
            )}
          </div>

          {/* Ficha de anatomía fono-semántica del lexema */}
          <article className="content-box border-hairline padding-24 gap-16">
            <div className="simple-container justify-between align-center flex-wrap gap-8">
              <div className="simple-container gap-6 flex-wrap align-center">
                <span className="c-role-pill c-role-pill--semantic">
                  {getFadingLabelEs(activeFadingLevel)}
                  {previewFadingOverride === "auto" ? " (tu SRS)" : " (vista previa)"}
                </span>
                <span className="c-role-pill c-role-pill--phonetic">
                  {lexFormation.labelEs}
                </span>
              </div>
              <div className="simple-container gap-4" role="group" aria-label="Simular nivel de desvanecimiento del pinyin">
                {(["auto", 0, 1, 2] as const).map((opt) => (
                  <button
                    key={String(opt)}
                    type="button"
                    className={
                      previewFadingOverride === opt
                        ? "style-7 primary-container on-primary-container-text rounded"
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

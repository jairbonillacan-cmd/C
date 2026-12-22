import { useRef, useState } from "react";
import { openModal } from "devand-ui";
import type { ActiveModuleFocus, StudyModuleNumber } from "../../data/schemas";
import type {
  BasicLevelProgress,
  BasicLevelStatus,
  OverallBasicRoadmapSummary,
} from "../../domain/curriculum/levelRoadmap";
import type { AppRoute } from "../layout/TodayDashboard";
import { LevelCheckpointDialog } from "./LevelCheckpointDialog";

interface LevelsRoadmapViewProps {
  levelsProgress: readonly BasicLevelProgress[];
  roadmapSummary: OverallBasicRoadmapSummary;
  activeModuleFocus: ActiveModuleFocus;
  playbackRate: 0.8 | 1 | 1.15;
  onChangeModuleFocus: (focus: ActiveModuleFocus) => Promise<void>;
  onNavigate: (route: AppRoute) => void;
  onOpenModuleSrs: (modNum: StudyModuleNumber) => void;
  onOpenModuleCharacters: (modNum: StudyModuleNumber) => void;
  onOpenModuleDialogues: (modNum: StudyModuleNumber) => void;
}

const STATUS_META: Record<BasicLevelStatus, { labelEs: string; className: string }> = {
  mastered: { labelEs: "Consolidado", className: "c-status-pill c-status-pill--mastered" },
  in_progress: { labelEs: "En curso", className: "c-status-pill c-status-pill--in-progress" },
  ready: { labelEs: "Listo", className: "c-status-pill c-status-pill--ready" },
  upcoming: { labelEs: "Próximo", className: "c-status-pill c-status-pill--upcoming" },
};

const MODULE_FOCUS_OPTIONS: Array<{ id: ActiveModuleFocus; label: string }> = [
  { id: "all", label: "Progresivo (M1→M5)" },
  { id: 1, label: "Enfocar M1" },
  { id: 2, label: "Enfocar M2" },
  { id: 3, label: "Enfocar M3" },
  { id: 4, label: "Enfocar M4" },
  { id: 5, label: "Enfocar M5" },
];

export function LevelsRoadmapView({
  levelsProgress,
  roadmapSummary,
  activeModuleFocus,
  playbackRate,
  onChangeModuleFocus,
  onNavigate,
  onOpenModuleSrs,
  onOpenModuleCharacters,
  onOpenModuleDialogues,
}: LevelsRoadmapViewProps) {
  const checkpointDialogRef = useRef<HTMLDialogElement | null>(null);
  const [checkpointModule, setCheckpointModule] = useState<StudyModuleNumber | null>(null);

  const openCheckpoint = (modNum: StudyModuleNumber, originEl: HTMLElement | null) => {
    setCheckpointModule(modNum);
    const dialog = checkpointDialogRef.current;
    if (!dialog) return;
    if (typeof dialog.showModal === "function") {
      openModal(dialog, { originEl, variant: "radial-origin" });
    } else {
      dialog.setAttribute("open", "");
    }
  };

  return (
    <section className="simple-container direction-column gap-24">
      {/* Tarjeta resumen superior de Mandarín Básico (Nivel 0 -> A2) */}
      <div className="content-box border-hairline padding-24 gap-16">
        <div className="simple-container justify-between align-start flex-wrap gap-12">
          <div style={{ maxInlineSize: 680 }}>
            <span className="label-medium primary-text">
              RUTA DE NIVELES · NIVEL 0 → BÁSICO COMPLETO (A2 · HSK 3.0 N1–2)
            </span>
            <h1 className="headline-medium">Mapa progresivo de 6 módulos</h1>
            <p className="body-medium on-surface-variant-text" style={{ margin: "4px 0 0" }}>
              Secuencia diseñada para hispanohablantes: primero calibras tonos y sandhi (M0), luego
              construyes supervivencia real hasta conversación conectada A2 (M1–M5). Ningún módulo
              está bloqueado con candados artificiales.
            </p>
          </div>
          {roadmapSummary.recommendedLevel && (
            <div className="content-box surface-container padding-12 gap-4">
              <span className="label-small primary-text">RECOMENDADO AHORA</span>
              <strong className="title-small">
                {roadmapSummary.recommendedLevel.level.code} ·{" "}
                {roadmapSummary.recommendedLevel.level.titleEs}
              </strong>
              <span className="label-small on-surface-variant-text">
                {roadmapSummary.recommendedLevel.level.cefrTag} ·{" "}
                {roadmapSummary.recommendedLevel.overallPercent}%
              </span>
            </div>
          )}
        </div>

        <div className="simple-container direction-column gap-6">
          <div className="simple-container justify-between align-center flex-wrap gap-8 body-small tabular-nums">
            <span>
              <strong>Dominio general Básico:</strong> {roadmapSummary.masteredModulesCount}/
              {roadmapSummary.totalModules} módulos consolidados
              {roadmapSummary.inProgressModulesCount > 0
                ? ` · ${roadmapSummary.inProgressModulesCount} en curso`
                : ""}
            </span>
            <strong className="primary-text">{roadmapSummary.overallPercent}%</strong>
          </div>
          <progress
            className="c-progress c-progress--lg"
            max={100}
            value={roadmapSummary.overallPercent}
            aria-label={`Avance general de Mandarín Básico: ${roadmapSummary.overallPercent}%`}
          />
        </div>

        <div className="c-grid-4">
          <div className="content-box surface-container padding-12 gap-4">
            <span className="label-small on-surface-variant-text">COMPONENTES VWFA</span>
            <strong className="title-large tabular-nums">
              {roadmapSummary.activeComponents}/{roadmapSummary.totalComponents}
            </strong>
            <span className="body-small on-surface-variant-text">bloques productivos activos</span>
          </div>
          <div className="content-box surface-container padding-12 gap-4">
            <span className="label-small on-surface-variant-text">VOCABULARIO ESTABLE</span>
            <strong className="title-large tabular-nums">
              {roadmapSummary.stabilizedLexemes}/{roadmapSummary.totalLexemes}
            </strong>
            <span className="body-small on-surface-variant-text">
              {roadmapSummary.activeLexemes} palabras activas en SRS
            </span>
          </div>
          <div className="content-box surface-container padding-12 gap-4">
            <span className="label-small on-surface-variant-text">PATRONES DOMINADOS</span>
            <strong className="title-large tabular-nums">
              {roadmapSummary.masteredPatterns}/{roadmapSummary.totalPatterns}
            </strong>
            <span className="body-small on-surface-variant-text">ensamblaje sintáctico activo</span>
          </div>
          <div className="content-box surface-container padding-12 gap-4">
            <span className="label-small on-surface-variant-text">INPUT COMPRENSIBLE</span>
            <strong className="title-large tabular-nums">
              {roadmapSummary.totalDialogues} + {roadmapSummary.totalQuickReadings}
            </strong>
            <span className="body-small on-surface-variant-text">diálogos y lecturas i+1</span>
          </div>
        </div>

        {/* Selector de foco activo para la cola SRS */}
        <div className="content-box surface-container padding-16 gap-10">
          <div className="simple-container justify-between align-center flex-wrap gap-8">
            <div>
              <strong className="title-small">Foco activo de la cola SRS</strong>
              <p className="body-small on-surface-variant-text" style={{ margin: "2px 0 0" }}>
                En modo <strong>Progresivo (M1→M5)</strong> introduces primero supervivencia M1 y
                avanzas por orden; o enfoca un módulo concreto para reforzarlo hoy.
              </p>
            </div>
          </div>
          <div
            className="simple-container gap-8 flex-wrap"
            role="group"
            aria-label="Seleccionar foco de módulo para la cola SRS"
          >
            {MODULE_FOCUS_OPTIONS.map((opt) => {
              const isSelected = activeModuleFocus === opt.id;
              return (
                <button
                  key={String(opt.id)}
                  type="button"
                  aria-pressed={isSelected}
                  className={
                    isSelected
                      ? "style-7 primary-container on-primary-container-text rounded"
                      : "style-6 rounded"
                  }
                  onClick={() => void onChangeModuleFocus(opt.id)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Progresión vertical de Módulo 0 a Módulo 5 */}
      <ol className="c-roadmap-list" aria-label="Módulos de Mandarín Básico del 0 al 5">
        {levelsProgress.map((entry) => {
          const { level } = entry;
          const statusMeta = STATUS_META[entry.status];
          const isFocusedModule =
            level.id !== 0 && activeModuleFocus === (level.id as StudyModuleNumber);

          return (
            <li key={level.code} className="c-roadmap-item">
              <article
                className={`content-box border-hairline padding-24 gap-16 c-roadmap-card ${
                  entry.isRecommendedNext ? "c-roadmap-card--recommended" : ""
                }`}
              >
                <div className="simple-container justify-between align-start flex-wrap gap-12">
                  <div className="simple-container direction-column gap-4">
                    <div className="simple-container gap-8 flex-wrap align-center">
                      <span className="c-module-badge">{level.code}</span>
                      <span className="c-role-pill c-role-pill--semantic">{level.cefrTag}</span>
                      <span className="c-role-pill c-role-pill--phonetic">{level.hskTag}</span>
                      <span className="label-small on-surface-variant-text">
                        Ritmo estimado: {level.estimatedDaysRange} ({level.dailyPaceEs})
                      </span>
                    </div>
                    <h2 className="title-large" style={{ margin: "4px 0 0" }}>
                      {level.shortLabelEs}: {level.titleEs}
                    </h2>
                    <p className="body-medium on-surface-variant-text" style={{ margin: 0 }}>
                      {level.subtitleEs}
                    </p>
                  </div>

                  <div className="simple-container gap-6 flex-wrap align-center">
                    {entry.isRecommendedNext && (
                      <span className="c-role-pill c-role-pill--semantic">Siguiente sugerido</span>
                    )}
                    {isFocusedModule && (
                      <span className="c-role-pill c-role-pill--phonetic">Foco SRS activo</span>
                    )}
                    <span className={statusMeta.className}>{statusMeta.labelEs}</span>
                  </div>
                </div>

                {/* Progreso general del módulo */}
                <div className="simple-container direction-column gap-6">
                  <div className="simple-container justify-between align-center flex-wrap gap-8 body-small tabular-nums">
                    <span className="on-surface-variant-text">{entry.progressSummaryEs}</span>
                    <strong>{entry.overallPercent}%</strong>
                  </div>
                  <progress
                    className="c-progress"
                    max={100}
                    value={entry.overallPercent}
                    aria-label={`Avance de ${level.shortLabelEs}: ${entry.overallPercent}%`}
                  />
                </div>

                {/* Barras de métricas reales por dimensión */}
                {level.id === 0 ? (
                  <div className="c-roadmap-metrics-grid">
                    <div className="content-box surface-container padding-12 gap-6">
                      <div className="simple-container justify-between body-small tabular-nums">
                        <span>Pares tonales HVPT</span>
                        <strong>
                          {entry.tonePairsTested}/{entry.tonePairsTotal}
                        </strong>
                      </div>
                      <progress
                        className="c-progress"
                        max={Math.max(1, entry.tonePairsTotal)}
                        value={entry.tonePairsTested}
                        aria-label={`Pares tonales evaluados: ${entry.tonePairsTested} de ${entry.tonePairsTotal}`}
                      />
                    </div>

                    <div className="content-box surface-container padding-12 gap-6">
                      <div className="simple-container justify-between body-small tabular-nums">
                        <span>Precisión auditiva global</span>
                        <strong>
                          {entry.toneAccuracyPercent !== null
                            ? `${entry.toneAccuracyPercent}%`
                            : "Sin ensayos"}
                        </strong>
                      </div>
                      <progress
                        className="c-progress"
                        max={100}
                        value={entry.toneAccuracyPercent ?? 0}
                        aria-label={`Precisión auditiva global: ${entry.toneAccuracyPercent ?? 0}%`}
                      />
                    </div>

                    <div className="content-box surface-container padding-12 gap-6">
                      <div className="simple-container justify-between body-small tabular-nums">
                        <span>Ensayos Tone Sandhi</span>
                        <strong>{entry.sandhiTrialsCount}/6 meta</strong>
                      </div>
                      <progress
                        className="c-progress"
                        max={6}
                        value={Math.min(6, entry.sandhiTrialsCount)}
                        aria-label={`Ensayos Tone Sandhi: ${entry.sandhiTrialsCount} de 6`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="c-roadmap-metrics-grid">
                    <div className="content-box surface-container padding-12 gap-6">
                      <div className="simple-container justify-between body-small tabular-nums">
                        <span>Vocabulario estable</span>
                        <strong>
                          {entry.lexemesStabilized}/{entry.lexemesTotal} ({entry.lexemesActive} act.)
                        </strong>
                      </div>
                      <progress
                        className="c-progress"
                        max={Math.max(1, entry.lexemesTotal)}
                        value={entry.lexemesStabilized}
                        aria-label={`Vocabulario estable de ${level.code}: ${entry.lexemesStabilized} de ${entry.lexemesTotal}`}
                      />
                    </div>

                    <div className="content-box surface-container padding-12 gap-6">
                      <div className="simple-container justify-between body-small tabular-nums">
                        <span>Independencia del pinyin</span>
                        <strong>
                          {entry.pinyinIndependentPercent}% ({entry.pureHanziCount} puro)
                        </strong>
                      </div>
                      <progress
                        className="c-progress"
                        max={100}
                        value={entry.pinyinIndependentPercent}
                        aria-label={`Independencia del pinyin en ${level.code}: ${entry.pinyinIndependentPercent}%`}
                      />
                    </div>

                    <div className="content-box surface-container padding-12 gap-6">
                      <div className="simple-container justify-between body-small tabular-nums">
                        <span>Patrones gramaticales</span>
                        <strong>
                          {entry.patternsMastered}/{entry.patternsTotal}
                        </strong>
                      </div>
                      <progress
                        className="c-progress"
                        max={Math.max(1, entry.patternsTotal)}
                        value={entry.patternsMastered}
                        aria-label={`Patrones dominados en ${level.code}: ${entry.patternsMastered} de ${entry.patternsTotal}`}
                      />
                    </div>

                    <div className="content-box surface-container padding-12 gap-6">
                      <div className="simple-container justify-between body-small tabular-nums">
                        <span>Diálogos y lecturas</span>
                        <strong>
                          {entry.dialoguesTotal} dlg · {entry.quickReadingsTotal} lect.
                        </strong>
                      </div>
                      <span className="label-small on-surface-variant-text tabular-nums">
                        {entry.componentsTotal} componentes · {entry.extractedChunksCount} chunks
                        extraídos
                      </span>
                    </div>
                  </div>
                )}

                {/* Lo que dominarás */}
                <div className="simple-container direction-column gap-6">
                  <strong className="label-medium">Lo que dominarás en {level.shortLabelEs}:</strong>
                  <ul className="c-roadmap-outcomes body-small on-surface-variant-text">
                    {level.canDoOutcomesEs.map((outcome) => (
                      <li key={outcome}>{outcome}</li>
                    ))}
                  </ul>
                </div>

                {/* Accesos rápidos del módulo */}
                <div className="simple-container gap-8 flex-wrap align-center">
                  {level.id === 0 ? (
                    <>
                      <button
                        type="button"
                        className="style-7 primary-container on-primary-container-text rounded"
                        onClick={() => onNavigate("tones")}
                      >
                        Abrir Laboratorio de Tonos →
                      </button>
                      <button
                        type="button"
                        className="style-6 rounded"
                        onClick={() => onNavigate("characters")}
                      >
                        Explorar componentes base
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="style-7 primary-container on-primary-container-text rounded"
                        onClick={() => onOpenModuleSrs(level.id as StudyModuleNumber)}
                      >
                        Practicar SRS de este módulo
                      </button>
                      <button
                        type="button"
                        className="style-6 rounded"
                        onClick={() => onOpenModuleCharacters(level.id as StudyModuleNumber)}
                      >
                        Ver palabras ({entry.lexemesTotal})
                      </button>
                      <button
                        type="button"
                        className="style-6 rounded"
                        onClick={() => onOpenModuleDialogues(level.id as StudyModuleNumber)}
                      >
                        Diálogos y patrones
                      </button>
                      <button
                        type="button"
                        className="style-6 rounded"
                        onClick={(e) =>
                          openCheckpoint(level.id as StudyModuleNumber, e.currentTarget)
                        }
                      >
                        Chequeo de nivel (5 preguntas)
                      </button>
                    </>
                  )}
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      <LevelCheckpointDialog
        dialogRef={checkpointDialogRef}
        moduleNumber={checkpointModule}
        playbackRate={playbackRate}
        onClose={() => setCheckpointModule(null)}
        onFocusModuleSrs={onOpenModuleSrs}
      />
    </section>
  );
}

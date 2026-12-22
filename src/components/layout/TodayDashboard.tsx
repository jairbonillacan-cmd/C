import {
  ALL_COMPONENTS,
  ALL_DIALOGUES,
  ALL_GRAMMAR_PATTERNS,
  ALL_LEXEMES,
  ALL_QUICK_READINGS,
  TONE_PAIR_DRILLS,
} from "../../data/curriculumIndex";
import type { ActiveModuleFocus } from "../../data/schemas";
import type { OverallBasicRoadmapSummary } from "../../domain/curriculum/levelRoadmap";
import type {
  LearningMetricsSnapshot,
  TodaySessionProgress,
} from "../../domain/metrics/learningMetrics";
import type { WeeklyDayActivity } from "../../domain/metrics/skillRadar";

export type AppRoute =
  | "today"
  | "roadmap"
  | "tones"
  | "characters"
  | "srs"
  | "dialogues"
  | "night"
  | "metrics";

interface TodayDashboardProps {
  metrics: LearningMetricsSnapshot;
  todayProgress: TodaySessionProgress;
  weeklyActivity: readonly WeeklyDayActivity[];
  roadmapSummary?: OverallBasicRoadmapSummary;
  activeModuleFocus?: ActiveModuleFocus;
  dailyQueueCount: number;
  fragileCardsCount?: number;
  nightQueueCount: number;
  extractedChunksCount: number;
  onNavigate: (route: AppRoute) => void;
  onOpenFragileSrs?: () => void;
  onReplayOnboarding: () => void;
}

export function TodayDashboard({
  metrics,
  todayProgress,
  weeklyActivity,
  roadmapSummary,
  activeModuleFocus = "all",
  dailyQueueCount,
  fragileCardsCount = 0,
  nightQueueCount,
  extractedChunksCount,
  onNavigate,
  onOpenFragileSrs,
  onReplayOnboarding,
}: TodayDashboardProps) {
  const toneAcc = metrics.toneSummary.overallAccuracy;
  const sessionPct = Math.round(
    (todayProgress.completedBlocksCount / todayProgress.totalBlocksCount) * 100,
  );
  const activeLevel = roadmapSummary?.recommendedLevel;

  return (
    <section className="simple-container direction-column gap-24">
      <div className="content-box border-hairline padding-24 gap-12">
        <div className="simple-container justify-between align-start flex-wrap gap-12">
          <div>
            <div className="simple-container gap-8 flex-wrap align-center">
              <span className="label-medium primary-text">PROTOCOLO DIARIO · 30–40 MIN</span>
              {activeLevel && (
                <span className="c-role-pill c-role-pill--semantic">
                  {activeLevel.level.code} · {activeLevel.level.titleEs} ({activeLevel.overallPercent}%)
                </span>
              )}
              {activeModuleFocus !== "all" && (
                <span className="c-role-pill c-role-pill--phonetic">
                  Foco SRS: M{activeModuleFocus}
                </span>
              )}
            </div>
            <h1 className="headline-medium">Tu sesión estructurada de hoy</h1>
            <p className="body-medium on-surface-variant-text" style={{ margin: "4px 0 0" }}>
              Orden neurocognitivo recomendado: <strong>oído → forma → recuperación → comprensión</strong>.
              Sin rachas artificiales; avanza con foco sereno de Nivel 0 hasta Básico A2.
            </p>
          </div>
          <div className="simple-container gap-8 flex-wrap">
            <button
              type="button"
              className="style-7 primary-container on-primary-container-text rounded"
              onClick={() => onNavigate(todayProgress.recommendedRoute)}
            >
              {todayProgress.recommendedLabelEs} →
            </button>
            <button
              type="button"
              className="style-6 rounded"
              onClick={() => onNavigate("roadmap")}
            >
              Ver Ruta de Niveles (M0–M5)
            </button>
            <button
              type="button"
              className="style-6 rounded"
              onClick={() => (onOpenFragileSrs ? onOpenFragileSrs() : onNavigate("srs"))}
            >
              Reforzar frágiles{fragileCardsCount > 0 ? ` (${fragileCardsCount})` : ""}
            </button>
            <button type="button" className="style-6 rounded" onClick={onReplayOnboarding}>
              Repasar los 5 tonos base
            </button>
          </div>
        </div>

        {/* Barra de avance solo del protocolo de hoy (cero rachas multi-día) */}
        <div className="content-box surface-container padding-12 gap-8 top-margin-4">
          <div className="simple-container justify-between align-center flex-wrap gap-8 body-small tabular-nums">
            <span>
              <strong>Avance de hoy:</strong> {todayProgress.completedBlocksCount}/
              {todayProgress.totalBlocksCount} bloques · Tonos {todayProgress.toneTrialsToday}/
              {todayProgress.toneGoalToday} · SRS {todayProgress.srsReviewsToday} · Chunks{" "}
              {todayProgress.extractedChunksToday}
            </span>
            <span className="on-surface-variant-text">{sessionPct}% del protocolo de hoy</span>
          </div>
          <div
            className="c-stacked-bar"
            role="progressbar"
            aria-valuenow={todayProgress.completedBlocksCount}
            aria-valuemin={0}
            aria-valuemax={todayProgress.totalBlocksCount}
            aria-label="Progreso de los bloques de la sesión de hoy"
          >
            <div
              className="c-stacked-seg--l2"
              style={{ inlineSize: `${sessionPct}%`, transition: "inline-size 240ms var(--ease-out)" }}
            />
          </div>

          {weeklyActivity.length > 0 && (
            <div className="simple-container direction-column gap-4 top-margin-4">
              <span className="label-small on-surface-variant-text">
                Ritmo sereno de esta semana (sin contador de rachas):
              </span>
              <div className="c-week-strip" role="list" aria-label="Actividad de esta semana">
                {weeklyActivity.map((day) => (
                  <div
                    key={day.dateKey}
                    role="listitem"
                    className={`c-week-day ${day.isToday ? "c-week-day--today" : ""}`}
                    aria-label={`${day.labelEs} (${day.dateKey}): ${
                      day.active ? `${day.actionsCount} interacciones` : "sin actividad"
                    }`}
                  >
                    <span>{day.labelEs}</span>
                    <span
                      className={`c-week-dot ${day.active ? "c-week-dot--active" : ""}`}
                      aria-hidden="true"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="c-protocol-grid top-margin-8">
          <button
            type="button"
            className="content-box surface-container padding-16 gap-8 c-protocol-card"
            onClick={() => onNavigate("tones")}
          >
            <span className="label-small primary-text">
              PASO 1 · 8–10 MIN {todayProgress.toneCompleted ? "· ✓ LISTO HOY" : ""}
            </span>
            <strong className="title-medium">Laboratorio de Tonos</strong>
            <span className="body-small on-surface-variant-text">
              {TONE_PAIR_DRILLS.length} ejercicios HVPT en 20 pares + simulador de <em>sandhi</em> + tabla Pinyin.
            </span>
            <span className="label-small tabular-nums" style={{ marginTop: "auto" }}>
              {todayProgress.toneTrialsToday > 0
                ? `${todayProgress.toneTrialsToday}/${todayProgress.toneGoalToday} hoy${
                    toneAcc !== null ? ` · ${Math.round(toneAcc * 100)}% global` : ""
                  }`
                : "Empezar anclaje auditivo →"}
            </span>
          </button>

          <button
            type="button"
            className="content-box surface-container padding-16 gap-8 c-protocol-card"
            onClick={() => onNavigate("characters")}
          >
            <span className="label-small primary-text">PASO 2 · 8–10 MIN</span>
            <strong className="title-medium">Componentes y Hanzi</strong>
            <span className="body-small on-surface-variant-text">
              {ALL_COMPONENTS.length} bloques → {ALL_LEXEMES.length} palabras (M1–M5) + confusables VWFA.
            </span>
            <span className="label-small tabular-nums" style={{ marginTop: "auto" }}>
              Independencia pinyin: {metrics.pinyinIndependence.independentPercent}% →
            </span>
          </button>

          <button
            type="button"
            className="content-box surface-container padding-16 gap-8 c-protocol-card"
            onClick={() => onNavigate("srs")}
          >
            <span className="label-small primary-text">
              PASO 3 · 10–12 MIN {todayProgress.srsCompleted ? "· ✓ LISTO HOY" : ""}
            </span>
            <strong className="title-medium">SRS Multimodal (FSRS-6)</strong>
            <span className="body-small on-surface-variant-text">
              Tarjetas audio-first, <em>cloze</em> contextual y <em>progressive fading</em>{" "}
              {activeModuleFocus === "all" ? "(M1→M5)" : `(Foco M${activeModuleFocus})`}.
            </span>
            <span className="label-small tabular-nums" style={{ marginTop: "auto", color: "var(--c-tone-2)" }}>
              {dailyQueueCount > 0
                ? `${dailyQueueCount} tarjetas listas en cola →`
                : `Cola completada (${todayProgress.srsReviewsToday} hoy) →`}
            </span>
          </button>

          <button
            type="button"
            className="content-box surface-container padding-16 gap-8 c-protocol-card"
            onClick={() => onNavigate("dialogues")}
          >
            <span className="label-small primary-text">
              PASO 4 · 6–8 MIN {todayProgress.dialogueCompleted ? "· ✓ LISTO HOY" : ""}
            </span>
            <strong className="title-medium">Diálogos, Lectura i+1 y Patrones</strong>
            <span className="body-small on-surface-variant-text">
              {ALL_DIALOGUES.length} diálogos + {ALL_QUICK_READINGS.length} lecturas calibradas + {ALL_GRAMMAR_PATTERNS.length} patrones.
            </span>
            <span className="label-small tabular-nums" style={{ marginTop: "auto" }}>
              {extractedChunksCount} chunks extraídos →
            </span>
          </button>
        </div>
      </div>

      {/* Bloque 5: Modo Consolidación Nocturna */}
      <div className="content-box border-hairline padding-24 gap-12">
        <div className="simple-container justify-between align-center flex-wrap gap-16">
          <div className="simple-container direction-column gap-4" style={{ maxInlineSize: 640 }}>
            <span className="label-small primary-text">PASO 5 · 15–30 MIN ANTES DE DORMIR</span>
            <h2 className="title-large">Modo Consolidación Nocturna (5 min máx.)</h2>
            <p className="body-medium on-surface-variant-text" style={{ margin: 0 }}>
              Reactiva suavemente solo las trazas vistas hoy (cero ítems nuevos) en tema oscuro de
              bajo brillo para entregar el material fresco al sueño profundo SWS.
            </p>
          </div>
          <button
            type="button"
            className="style-7 primary-container on-primary-container-text rounded"
            onClick={() => onNavigate("night")}
          >
            Iniciar consolidación nocturna ({nightQueueCount})
          </button>
        </div>
      </div>

      {/* Resumen compacto de indicadores reales */}
      <div className="c-grid-4">
        <div className="content-box border-hairline padding-16 gap-4">
          <span className="label-small on-surface-variant-text">INDEPENDENCIA DEL PINYIN</span>
          <strong className="headline-small tabular-nums">
            {metrics.pinyinIndependence.independentPercent}%
          </strong>
          <span className="body-small on-surface-variant-text">
            {metrics.pinyinIndependence.level2PureHanziCount} en Hanzi puro ·{" "}
            {metrics.pinyinIndependence.level1ToneOnlyCount} solo tono
          </span>
        </div>

        <div className="content-box border-hairline padding-16 gap-4">
          <span className="label-small on-surface-variant-text">CONFUSIÓN T2 ↔ T3</span>
          <strong className="headline-small tabular-nums">
            {metrics.toneSummary.t2t3ConfusionRate !== null
              ? `${Math.round(metrics.toneSummary.t2t3ConfusionRate * 100)}%`
              : "—"}
          </strong>
          <span className="body-small on-surface-variant-text">
            Meta: bajar por debajo de 15%
          </span>
        </div>

        <div className="content-box border-hairline padding-16 gap-4">
          <span className="label-small on-surface-variant-text">RETENCIÓN REAL SRS</span>
          <strong className="headline-small tabular-nums">
            {metrics.srsRetention.observedRetentionRate !== null
              ? `${Math.round(metrics.srsRetention.observedRetentionRate * 100)}%`
              : "—"}
          </strong>
          <span className="body-small on-surface-variant-text">
            Meta FSRS-6: {Math.round(metrics.srsRetention.targetRetentionRate * 100)}%
          </span>
        </div>

        <button
          type="button"
          className="content-box border-hairline padding-16 gap-4 c-protocol-card"
          onClick={() => onNavigate("metrics")}
        >
          <span className="label-small primary-text">DIAGNÓSTICO COMPLETO</span>
          <strong className="title-medium">Ver métricas y copias JSON →</strong>
          <span className="body-small on-surface-variant-text">
            Mapa 4×5, calibración FSRS y temas devand-ui
          </span>
        </button>
      </div>
    </section>
  );
}

import type { LearningMetricsSnapshot } from "../../domain/metrics/learningMetrics";

export type AppRoute =
  | "today"
  | "tones"
  | "characters"
  | "srs"
  | "dialogues"
  | "night"
  | "metrics";

interface TodayDashboardProps {
  metrics: LearningMetricsSnapshot;
  dailyQueueCount: number;
  nightQueueCount: number;
  extractedChunksCount: number;
  onNavigate: (route: AppRoute) => void;
  onReplayOnboarding: () => void;
}

export function TodayDashboard({
  metrics,
  dailyQueueCount,
  nightQueueCount,
  extractedChunksCount,
  onNavigate,
  onReplayOnboarding,
}: TodayDashboardProps) {
  const toneTrialsToday = metrics.toneSummary.totalTrials;
  const toneAcc = metrics.toneSummary.overallAccuracy;

  return (
    <section className="simple-container direction-column gap-24">
      <div className="content-box border-hairline padding-24 gap-12">
        <div className="simple-container justify-between align-start flex-wrap gap-12">
          <div>
            <span className="label-medium primary-text">PROTOCOLO DIARIO · 30–40 MIN</span>
            <h1 className="headline-medium">Tu sesión estructurada de hoy</h1>
            <p className="body-medium on-surface-variant-text" style={{ margin: "4px 0 0" }}>
              Orden neurocognitivo recomendado: <strong>oído → forma → recuperación → comprensión</strong>.
              Sin rachas artificiales; avanza con foco sereno.
            </p>
          </div>
          <button type="button" className="style-6 rounded" onClick={onReplayOnboarding}>
            Repasar los 5 tonos base
          </button>
        </div>

        <div className="c-protocol-grid top-margin-8">
          <button
            type="button"
            className="content-box surface-container padding-16 gap-8 c-protocol-card"
            onClick={() => onNavigate("tones")}
          >
            <span className="label-small primary-text">PASO 1 · 8–10 MIN</span>
            <strong className="title-medium">Laboratorio de Tonos</strong>
            <span className="body-small on-surface-variant-text">
              HVPT multivoz en 20 pares + <em>tone sandhi</em> + contorno F0.
            </span>
            <span className="label-small tabular-nums" style={{ marginTop: "auto" }}>
              {toneTrialsToday > 0
                ? `${toneTrialsToday} ensayos · ${Math.round((toneAcc ?? 0) * 100)}% acierto`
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
              18 bloques reutilizables → 32 palabras + micro-trazado opcional.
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
            <span className="label-small primary-text">PASO 3 · 10–12 MIN</span>
            <strong className="title-medium">SRS Multimodal (FSRS-6)</strong>
            <span className="body-small on-surface-variant-text">
              Tarjetas audio-first, <em>cloze</em> contextual y <em>progressive fading</em>.
            </span>
            <span className="label-small tabular-nums" style={{ marginTop: "auto", color: "var(--c-tone-2)" }}>
              {dailyQueueCount} tarjetas listas en cola →
            </span>
          </button>

          <button
            type="button"
            className="content-box surface-container padding-16 gap-8 c-protocol-card"
            onClick={() => onNavigate("dialogues")}
          >
            <span className="label-small primary-text">PASO 4 · 6–8 MIN</span>
            <strong className="title-medium">Microdiálogos Nivel 0</strong>
            <span className="body-small on-surface-variant-text">
              5 conversaciones reales con extracción directa de <em>chunks</em> al SRS.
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
            className="style-7 primary-container on-primary-container-text rounded animation-spring-pop"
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

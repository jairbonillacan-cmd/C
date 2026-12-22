import { useRef, useState } from "react";
import { closeModal, openModal, type ColorScheme, type ThemeId } from "devand-ui";
import type { ActiveModuleFocus, UserSettings } from "../../data/schemas";
import type { LearningMetricsSnapshot } from "../../domain/metrics/learningMetrics";
import type { FsrsForecastDay, SkillRadarAxis } from "../../domain/metrics/skillRadar";
import { useAccessibleDialogRef } from "../../hooks/useDevandUI";
import { audioPlayer } from "../../services/audio/audioPlayer";
import { SkillRadarChart } from "./SkillRadarChart";

interface MetricsViewProps {
  metrics: LearningMetricsSnapshot;
  skillRadar: readonly SkillRadarAxis[];
  upcomingForecast: readonly FsrsForecastDay[];
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  onExportBackup: () => string;
  onImportBackup: (raw: string) => Promise<{ ok: true } | { ok: false; errorEs: string }>;
  onResetProgress: () => Promise<void>;
  onNotify: (msg: string, variant?: "success" | "error" | "info") => void;
}

const CURATED_THEMES: Array<{ id: ThemeId; label: string }> = [
  { id: "obsidian", label: "Obsidian" },
  { id: "slate", label: "Slate" },
  { id: "cobalt", label: "Cobalt" },
  { id: "emerald", label: "Emerald" },
  { id: "mocha", label: "Mocha" },
];

export function MetricsView({
  metrics,
  skillRadar,
  upcomingForecast,
  settings,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  onResetProgress,
  onNotify,
}: MetricsViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resetDialogRef = useRef<HTMLDialogElement | null>(null);
  useAccessibleDialogRef(resetDialogRef);
  const [importError, setImportError] = useState<string | null>(null);

  const handleDownloadBackup = () => {
    const json = onExportBackup();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `c-mandarin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify("Copia de seguridad JSON exportada localmente.", "success");
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setImportError(null);
    const text = await file.text();
    const res = await onImportBackup(text);
    if (!res.ok) {
      setImportError(res.errorEs);
      onNotify(res.errorEs, "error");
    } else {
      onNotify("Progreso restaurado y validado correctamente.", "success");
    }
  };

  const handleConfirmReset = async () => {
    await onResetProgress();
    if (resetDialogRef.current) {
      void closeModal(resetDialogRef.current);
    }
    onNotify("Progreso reiniciado al estado inicial Nivel 0.", "info");
  };

  const pi = metrics.pinyinIndependence;
  const srs = metrics.srsRetention;
  const tone = metrics.toneSummary;
  const night = metrics.nightEffectiveness;

  const pctL0 = pi.totalActiveItems > 0 ? (pi.level0FullCount / pi.totalActiveItems) * 100 : 100;
  const pctL1 = pi.totalActiveItems > 0 ? (pi.level1ToneOnlyCount / pi.totalActiveItems) * 100 : 0;
  const pctL2 = pi.totalActiveItems > 0 ? (pi.level2PureHanziCount / pi.totalActiveItems) * 100 : 0;
  const maxForecast = Math.max(1, ...upcomingForecast.map((d) => d.dueCount));
  const audioCaps = audioPlayer.getCapabilities();
  const currentMaxNew = settings.maxNewPerSession ?? 5;
  const currentModuleFocus: ActiveModuleFocus = settings.activeModuleFocus ?? "all";

  return (
    <section className="simple-container direction-column gap-24">
      <div>
        <span className="label-medium primary-text">EVALUACIÓN REAL · CERO MÉTRICAS DE VANIDAD</span>
        <h1 className="headline-medium">Métricas de Aprendizaje y Configuración</h1>
        <p className="body-medium on-surface-variant-text">
          Medimos discriminación tonal real, independencia del pinyin y estabilidad de memoria (DSR),
          nunca rachas artificiales ni puntos XP.
        </p>
      </div>

      {/* KPIs principales */}
      <div className="c-grid-4">
        <div className="content-box border-hairline padding-16 gap-4">
          <span className="label-small on-surface-variant-text">PRECISIÓN TONAL HVPT</span>
          <strong className="display-small tabular-nums">
            {tone.overallAccuracy !== null ? `${Math.round(tone.overallAccuracy * 100)}%` : "—"}
          </strong>
          <span className="body-small on-surface-variant-text">
            {tone.totalTrials} ensayos · Confusión T2↔T3:{" "}
            {tone.t2t3ConfusionRate !== null ? `${Math.round(tone.t2t3ConfusionRate * 100)}%` : "—"}
          </span>
        </div>

        <div className="content-box border-hairline padding-16 gap-4">
          <span className="label-small on-surface-variant-text">INDEPENDENCIA DEL PINYIN</span>
          <strong className="display-small tabular-nums">{pi.independentPercent}%</strong>
          <span className="body-small on-surface-variant-text">
            {pi.pureHanziPercent}% en Hanzi puro ({pi.level2PureHanziCount}/{pi.totalActiveItems})
          </span>
        </div>

        <div className="content-box border-hairline padding-16 gap-4">
          <span className="label-small on-surface-variant-text">RETENCIÓN REAL VS. OBJETIVO</span>
          <strong className="display-small tabular-nums">
            {srs.observedRetentionRate !== null
              ? `${Math.round(srs.observedRetentionRate * 100)}%`
              : "—"}
          </strong>
          <span className="body-small on-surface-variant-text">
            Meta FSRS-6: {Math.round(srs.targetRetentionRate * 100)}% · Estabilidad mediana:{" "}
            {srs.medianStabilityDays !== null ? `${srs.medianStabilityDays.toFixed(1)} d` : "—"}
          </span>
        </div>

        <div className="content-box border-hairline padding-16 gap-4">
          <span className="label-small on-surface-variant-text">CONSOLIDACIÓN NOCTURNA (D+1)</span>
          <strong className="display-small tabular-nums">
            {night.nextDayRecallWithNight !== null
              ? `${Math.round(night.nextDayRecallWithNight * 100)}%`
              : `${night.nightReviewsCount} rep.`}
          </strong>
          <span className="body-small on-surface-variant-text">
            Sin sesión nocturna:{" "}
            {night.nextDayRecallWithoutNight !== null
              ? `${Math.round(night.nextDayRecallWithoutNight * 100)}%`
              : "recopilando datos"}
          </span>
        </div>
      </div>

      {/* Perfil multidimensional de 6 habilidades + Pronóstico FSRS de 7 días */}
      <div className="c-grid-2">
        <article className="content-box border-hairline padding-24 gap-16">
          <div>
            <span className="label-small primary-text">MAPA MULTIDIMENSIONAL DE COMPETENCIA</span>
            <h2 className="title-large">Perfil de 6 habilidades neurocognitivas</h2>
            <p className="body-small on-surface-variant-text" style={{ margin: "4px 0 0" }}>
              Se recalibra automáticamente con cada ensayo tonal, tarjeta FSRS-6, chunk extraído y patrón gramatical.
            </p>
          </div>
          <SkillRadarChart axes={skillRadar} />
        </article>

        <article className="content-box border-hairline padding-24 gap-16">
          <div>
            <span className="label-small primary-text">CARGA COGNITIVA PROYECTADA</span>
            <h2 className="title-large">Pronóstico de repasos FSRS-6 (7 días)</h2>
            <p className="body-small on-surface-variant-text" style={{ margin: "4px 0 0" }}>
              Tarjetas activas programadas para vencer en los próximos 7 días (sin contar tarjetas nuevas).
            </p>
          </div>

          <div className="c-forecast-bars" role="img" aria-label="Pronóstico de repasos en los próximos 7 días">
            {upcomingForecast.map((day) => {
              const barPct = day.dueCount > 0 ? Math.max(14, Math.round((day.dueCount / maxForecast) * 100)) : 4;
              return (
                <div key={day.offsetDays} className="c-forecast-col">
                  <span className="label-small tabular-nums">{day.dueCount}</span>
                  <div
                    className={`c-forecast-bar ${day.offsetDays === 0 ? "c-forecast-bar--today" : ""}`}
                    style={{ blockSize: `${barPct}%` }}
                  />
                  <span className="label-small on-surface-variant-text">{day.labelEs}</span>
                </div>
              );
            })}
          </div>

          <div className="content-box surface-container padding-12 gap-4">
            <span className="label-small primary-text">MOTOR DE AUDIO LOCAL (3 NIVELES)</span>
            <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
              {audioCaps.zhVoiceCount > 0
                ? `${audioCaps.zhVoiceCount} voz(es) zh-CN detectadas en tu navegador + sintetizador F0 offline de respaldo.`
                : "Sin voces zh-CN del sistema detectadas: usando sintetizador acústico F0 (contorno Chao 1–5) 100% offline."}
            </p>
          </div>
        </article>
      </div>

      {/* Desglose de Independencia del Pinyin y Confusiones Tonales */}
      <div className="c-grid-2">
        <article className="content-box border-hairline padding-24 gap-16">
          <h2 className="title-large">Progreso de Progressive Fading</h2>
          <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
            Muestra cómo tu cerebro suelta la muleta alfabética conforme aumenta la estabilidad en FSRS-6.
          </p>

          <div
            className="c-stacked-bar"
            role="img"
            aria-label={`Nivel 0: ${pi.level0FullCount}, Nivel 1: ${pi.level1ToneOnlyCount}, Nivel 2 Hanzi puro: ${pi.level2PureHanziCount}`}
          >
            <div className="c-stacked-seg--l0" style={{ inlineSize: `${pctL0}%` }} />
            <div className="c-stacked-seg--l1" style={{ inlineSize: `${pctL1}%` }} />
            <div className="c-stacked-seg--l2" style={{ inlineSize: `${pctL2}%` }} />
          </div>

          <ul style={{ margin: 0, paddingInlineStart: 18 }} className="body-small simple-container direction-column gap-4">
            <li>
              <strong>Nivel 0 (Pinyin completo):</strong> {pi.level0FullCount} ítems
            </li>
            <li style={{ color: "var(--c-tone-3)" }}>
              <strong>Nivel 1 (Solo pista tonal, sin letras latinas):</strong> {pi.level1ToneOnlyCount} ítems
            </li>
            <li style={{ color: "var(--c-tone-2)" }}>
              <strong>Nivel 2 (Hanzi puro):</strong> {pi.level2PureHanziCount} ítems
            </li>
          </ul>

          <div className="body-small on-surface-variant-text">
            Chunks de diálogo estabilizados (S ≥ 7 d): <strong>{metrics.stabilizedChunksCount}</strong> ·
            Componentes consolidados: <strong>{metrics.consolidatedComponentsCount}</strong>
          </div>
        </article>

        <article className="content-box border-hairline padding-24 gap-16">
          <h2 className="title-large">Confusiones tonales más frecuentes</h2>
          {tone.topConfusions.length === 0 ? (
            <p className="body-medium on-surface-variant-text">
              Aún no se registran confusiones. Practica 10 ensayos en el Laboratorio de Tonos para
              detectar tus pares prioritarios.
            </p>
          ) : (
            <table className="c-heatmap-table">
              <caption className="visually-hidden">Pares tonales confundidos con mayor frecuencia</caption>
              <thead>
                <tr>
                  <th scope="col">Par real</th>
                  <th scope="col">Elegido</th>
                  <th scope="col">Veces</th>
                </tr>
              </thead>
              <tbody>
                {tone.topConfusions.map((c) => (
                  <tr key={`${c.expected}-${c.chosen}`}>
                    <td className="c-heat-cell">{c.expected}</td>
                    <td className="c-heat-cell c-heat-cell--weak">{c.chosen}</td>
                    <td className="c-heat-cell tabular-nums">{c.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>
      </div>

      {/* Configuración visual devand-ui, FSRS y Backup JSON */}
      <div className="c-grid-2">
        <article className="content-box border-hairline padding-24 gap-16">
          <h2 className="title-large">Apariencia (devand-ui) y FSRS-6</h2>

          <div className="simple-container direction-column gap-8">
            <span className="label-medium">Paleta de color</span>
            <div className="simple-container gap-8 flex-wrap">
              {CURATED_THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={
                    settings.themeId === t.id
                      ? "style-7 primary-container on-primary-container-text rounded"
                      : "style-6 rounded"
                  }
                  onClick={() => void onUpdateSettings({ themeId: t.id })}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="simple-container direction-column gap-8">
            <span className="label-medium">Esquema de luz</span>
            <div className="simple-container gap-8 flex-wrap">
              {(
                [
                  { id: "system", label: "Sistema" },
                  { id: "light", label: "Claro" },
                  { id: "dark", label: "Oscuro" },
                ] as Array<{ id: ColorScheme; label: string }>
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={
                    settings.colorScheme === s.id
                      ? "style-7 primary-container on-primary-container-text rounded"
                      : "style-6 rounded"
                  }
                  onClick={() => void onUpdateSettings({ colorScheme: s.id })}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="simple-container direction-column gap-8">
            <label htmlFor="desired-retention-range" className="label-medium">
              Retención objetivo FSRS-6:{" "}
              <strong className="tabular-nums">{Math.round(settings.desiredRetention * 100)}%</strong>
            </label>
            <input
              id="desired-retention-range"
              type="range"
              min={80}
              max={95}
              step={1}
              value={Math.round(settings.desiredRetention * 100)}
              onChange={(e) =>
                void onUpdateSettings({ desiredRetention: Number(e.target.value) / 100 })
              }
            />
            <span className="body-small on-surface-variant-text">
              90% ofrece el mejor equilibrio entre retención sólida y carga diaria baja.
            </span>
          </div>

          <div className="simple-container direction-column gap-8">
            <span className="label-medium">Tarjetas nuevas máximas por sesión SRS</span>
            <div className="simple-container gap-8 flex-wrap" role="group" aria-label="Tarjetas nuevas por sesión">
              {[3, 5, 8, 10].map((qty) => (
                <button
                  key={qty}
                  type="button"
                  className={
                    currentMaxNew === qty
                      ? "style-7 primary-container on-primary-container-text rounded"
                      : "style-6 rounded"
                  }
                  onClick={() => void onUpdateSettings({ maxNewPerSession: qty })}
                >
                  {qty} nuevas
                </button>
              ))}
            </div>
            <span className="body-small on-surface-variant-text">
              5 tarjetas/sesión mantiene la carga cognitiva óptima en las primeras semanas.
            </span>
          </div>

          <div className="simple-container direction-column gap-8">
            <span className="label-medium">Foco de módulo en la cola SRS</span>
            <div className="simple-container gap-8 flex-wrap" role="group" aria-label="Foco de módulo SRS">
              {(["all", 1, 2, 3, 4, 5] as const).map((focus) => (
                <button
                  key={String(focus)}
                  type="button"
                  className={
                    currentModuleFocus === focus
                      ? "style-7 primary-container on-primary-container-text rounded"
                      : "style-6 rounded"
                  }
                  onClick={() => void onUpdateSettings({ activeModuleFocus: focus })}
                >
                  {focus === "all" ? "Progresivo (M1→M5)" : `Módulo ${focus}`}
                </button>
              ))}
            </div>
            <span className="body-small on-surface-variant-text">
              En modo progresivo comienzas por supervivencia (M1) y desbloqueas de forma natural hasta A2 (M5).
            </span>
          </div>
        </article>

        <article className="content-box border-hairline padding-24 gap-16">
          <h2 className="title-large">Privacidad local y portabilidad de datos</h2>
          <p className="body-small on-surface-variant-text" style={{ margin: 0 }}>
            Todo tu progreso vive en tu dispositivo (IndexedDB). No usamos servidores ni cuentas en
            el MVP; puedes exportar o restaurar tu historial en cualquier momento con validación
            estricta de esquema.
          </p>

          <div className="simple-container gap-8 flex-wrap">
            <button
              type="button"
              className="style-7 primary-container on-primary-container-text rounded"
              onClick={handleDownloadBackup}
            >
              Exportar copia JSON
            </button>
            <button
              type="button"
              className="style-6 rounded"
              onClick={() => fileInputRef.current?.click()}
            >
              Importar copia JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="visually-hidden"
              aria-label="Seleccionar archivo JSON de copia de seguridad"
              onChange={(e) => void handleFileChange(e)}
            />
          </div>

          {importError && (
            <p className="body-small" role="alert" style={{ color: "var(--c-tone-4)", margin: 0 }}>
              {importError}
            </p>
          )}

          <div className="top-margin-8">
            <button
              type="button"
              className="style-6 rounded"
              style={{ color: "var(--c-tone-4)" }}
              onClick={(e) => {
                if (resetDialogRef.current) {
                  openModal(resetDialogRef.current, { originEl: e.currentTarget, variant: "danger-pop" });
                }
              }}
            >
              Reiniciar todo el progreso local…
            </button>
          </div>
        </article>
      </div>

      {/* Confirmación destructiva nativa con foco en la acción segura (Modern Web Guidance) */}
      <dialog
        ref={resetDialogRef}
        className="du-dialog du-dialog--stage"
        aria-labelledby="reset-dialog-title"
        {...({ closedby: "closerequest" } as Record<string, string>)}
      >
        <div className="c-modal-card simple-container direction-column gap-16">
          <h1 id="reset-dialog-title" className="title-large">
            ¿Reiniciar todo tu progreso local?
          </h1>
          <p className="body-medium on-surface-variant-text" style={{ margin: 0 }}>
            Se borrarán tus ensayos tonales, historial FSRS-6 y chunks extraídos de este navegador.
            Exporta primero una copia JSON si quieres conservarlos.
          </p>
          <div className="simple-container justify-right gap-8 flex-wrap">
            <button
              type="button"
              className="style-6 rounded"
              autoFocus
              onClick={() => resetDialogRef.current && void closeModal(resetDialogRef.current)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="style-7 error rounded"
              onClick={() => void handleConfirmReset()}
            >
              Sí, reiniciar progreso
            </button>
          </div>
        </div>
      </dialog>
    </section>
  );
}

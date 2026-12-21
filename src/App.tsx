import { useEffect, useState } from "react";
import type { ColorScheme, ThemeId } from "devand-ui";
import { CharactersView } from "./components/characters/CharactersView";
import { DialoguesView } from "./components/dialogues/DialoguesView";
import { TodayDashboard, type AppRoute } from "./components/layout/TodayDashboard";
import { MetricsView } from "./components/metrics/MetricsView";
import { NightConsolidationView } from "./components/night/NightConsolidationView";
import { OnboardingView } from "./components/onboarding/OnboardingView";
import { SrsSessionView } from "./components/srs/SrsSessionView";
import { ToneLabView } from "./components/tone-lab/ToneLabView";
import { useDevandTheme, useDevandToasts } from "./hooks/useDevandUI";
import { useLearningStore } from "./hooks/useLearningStore";
import { audioPlayer } from "./services/audio/audioPlayer";

const ROUTE_TITLES: Record<AppRoute, string> = {
  today: "Hoy · Protocolo Diario | C Mandarín",
  tones: "Laboratorio de Tonos HVPT | C Mandarín",
  characters: "Componentes y Hanzi | C Mandarín",
  srs: "SRS Multimodal (FSRS-6) | C Mandarín",
  dialogues: "Microdiálogos Comprensibles | C Mandarín",
  night: "Consolidación Nocturna (5 min) | C Mandarín",
  metrics: "Métricas Reales y Configuración | C Mandarín",
};

export function App() {
  const store = useLearningStore();
  const { notify } = useDevandToasts();
  const [route, setRoute] = useState<AppRoute>("today");
  const [forceOnboarding, setForceOnboarding] = useState(false);

  const isNightSession = route === "night";
  const themeId = (store.state?.userSettings.themeId ?? "obsidian") as ThemeId;
  const colorScheme = (store.state?.userSettings.colorScheme ?? "system") as ColorScheme;

  useDevandTheme(themeId, colorScheme, isNightSession && Boolean(store.state?.userSettings.nightModeAutoTheme ?? true));

  const showOnboarding =
    !store.loading &&
    store.state !== null &&
    (!store.state.userSettings.onboardingCompleted || forceOnboarding);

  // WCAG 2.4.2: Update SPA document title on route changes
  useEffect(() => {
    document.title = showOnboarding
      ? "Inicio Nivel 0 · C Mandarín"
      : ROUTE_TITLES[route];
  }, [route, showOnboarding]);

  const navigate = (next: AppRoute) => {
    audioPlayer.stop();
    setForceOnboarding(false);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  if (store.loading) {
    return (
      <div className="c-app-shell align-center justify-center padding-32">
        <p className="body-large on-surface-variant-text">Cargando base local de aprendizaje…</p>
      </div>
    );
  }

  if (store.errorEs || !store.state || !store.metrics) {
    return (
      <div className="c-app-shell align-center justify-center padding-32">
        <div className="content-box border-hairline padding-24 gap-12">
          <h1 className="title-large">Error al inicializar almacenamiento local</h1>
          <p className="body-medium on-surface-variant-text">
            {store.errorEs ?? "No se pudo leer IndexedDB."}
          </p>
        </div>
      </div>
    );
  }

  const { userSettings } = store.state;

  return (
    <div className="c-app-shell">
      <a href="#main-content" className="c-skip-link visually-hidden">
        Saltar al contenido principal
      </a>

      <header className="c-header">
        <div className="c-header-inner">
          <button
            type="button"
            className="c-brand"
            onClick={() => navigate("today")}
            aria-label="Ir a Hoy — Protocolo Diario"
          >
            <span className="c-brand-mark" aria-hidden="true">
              声
            </span>
            <span className="title-medium">C · Mandarín</span>
          </button>

          {!showOnboarding && (
            <nav aria-label="Navegación principal">
              <ul className="c-nav-list">
                <li>
                  <button
                    type="button"
                    className="c-nav-btn"
                    aria-current={route === "today" ? "page" : undefined}
                    onClick={() => navigate("today")}
                  >
                    Hoy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="c-nav-btn"
                    aria-current={route === "tones" ? "page" : undefined}
                    onClick={() => navigate("tones")}
                  >
                    Tonos
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="c-nav-btn"
                    aria-current={route === "characters" ? "page" : undefined}
                    onClick={() => navigate("characters")}
                  >
                    Caracteres
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="c-nav-btn"
                    aria-current={route === "srs" ? "page" : undefined}
                    onClick={() => navigate("srs")}
                  >
                    SRS
                    {store.dailyQueue.length > 0 && (
                      <span className="c-nav-badge">{store.dailyQueue.length}</span>
                    )}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="c-nav-btn"
                    aria-current={route === "dialogues" ? "page" : undefined}
                    onClick={() => navigate("dialogues")}
                  >
                    Diálogos
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="c-nav-btn"
                    aria-current={route === "night" ? "page" : undefined}
                    onClick={() => navigate("night")}
                  >
                    Noche
                    {store.nightQueue.length > 0 && (
                      <span className="c-nav-badge">{store.nightQueue.length}</span>
                    )}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="c-nav-btn"
                    aria-current={route === "metrics" ? "page" : undefined}
                    onClick={() => navigate("metrics")}
                  >
                    Métricas
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </div>
      </header>

      <main id="main-content" className="c-main" tabIndex={-1}>
        {showOnboarding ? (
          <OnboardingView
            onComplete={() => {
              setForceOnboarding(false);
              void store.updateSettings({ onboardingCompleted: true });
              setRoute("today");
              notify("Protocolo Nivel 0 listo. Empieza por el Laboratorio de Tonos.", "success");
            }}
          />
        ) : route === "today" ? (
          <TodayDashboard
            metrics={store.metrics}
            dailyQueueCount={store.dailyQueue.length}
            nightQueueCount={store.nightQueue.length}
            extractedChunksCount={store.state.extractedChunks.length}
            onNavigate={navigate}
            onReplayOnboarding={() => setForceOnboarding(true)}
          />
        ) : route === "tones" ? (
          <ToneLabView
            trials={store.state.toneTrials}
            playbackRate={userSettings.playbackRate}
            onRecordTrial={store.recordToneTrial}
            onChangeRate={(rate) => void store.updateSettings({ playbackRate: rate })}
          />
        ) : route === "characters" ? (
          <CharactersView
            cards={store.state.cards}
            playbackRate={userSettings.playbackRate}
          />
        ) : route === "srs" ? (
          <SrsSessionView
            queue={store.dailyQueue}
            extractedChunks={store.state.extractedChunks}
            desiredRetention={userSettings.desiredRetention}
            playbackRate={userSettings.playbackRate}
            onSubmitReview={async (card, rating) => {
              await store.submitSrsReview(card, rating, "daily");
            }}
            onGoToDialogues={() => navigate("dialogues")}
          />
        ) : route === "dialogues" ? (
          <DialoguesView
            cards={store.state.cards}
            extractedChunks={store.state.extractedChunks}
            playbackRate={userSettings.playbackRate}
            onChangeRate={(rate) => void store.updateSettings({ playbackRate: rate })}
            onExtractChunk={store.extractChunkToSrs}
            onNotify={notify}
          />
        ) : route === "night" ? (
          <NightConsolidationView
            nightQueue={store.nightQueue}
            extractedChunks={store.state.extractedChunks}
            onSubmitNightReview={async (card, rating) => {
              await store.submitSrsReview(card, rating, "night");
            }}
            onExitNightMode={() => navigate("today")}
            onGoToDailySrs={() => navigate("srs")}
          />
        ) : (
          <MetricsView
            metrics={store.metrics}
            settings={userSettings}
            onUpdateSettings={store.updateSettings}
            onExportBackup={store.exportBackupJson}
            onImportBackup={store.importBackupJson}
            onResetProgress={store.resetProgress}
            onNotify={notify}
          />
        )}
      </main>
    </div>
  );
}

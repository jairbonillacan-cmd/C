import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { closeModal, openModal, type ColorScheme, type ThemeId } from "devand-ui";
import { KeyboardShortcutsDialog } from "./components/layout/KeyboardShortcutsDialog";
import { TodayDashboard, type AppRoute } from "./components/layout/TodayDashboard";
import type { ActiveModuleFocus, StudyModuleNumber } from "./data/schemas";
import { useDevandTheme, useDevandToasts } from "./hooks/useDevandUI";
import { useLearningStore } from "./hooks/useLearningStore";
import { audioPlayer } from "./services/audio/audioPlayer";

const OnboardingView = lazy(() =>
  import("./components/onboarding/OnboardingView").then((m) => ({ default: m.OnboardingView })),
);
const LevelsRoadmapView = lazy(() =>
  import("./components/roadmap/LevelsRoadmapView").then((m) => ({ default: m.LevelsRoadmapView })),
);
const ToneLabView = lazy(() =>
  import("./components/tone-lab/ToneLabView").then((m) => ({ default: m.ToneLabView })),
);
const CharactersView = lazy(() =>
  import("./components/characters/CharactersView").then((m) => ({ default: m.CharactersView })),
);
const SrsSessionView = lazy(() =>
  import("./components/srs/SrsSessionView").then((m) => ({ default: m.SrsSessionView })),
);
const DialoguesView = lazy(() =>
  import("./components/dialogues/DialoguesView").then((m) => ({ default: m.DialoguesView })),
);
const NightConsolidationView = lazy(() =>
  import("./components/night/NightConsolidationView").then((m) => ({
    default: m.NightConsolidationView,
  })),
);
const MetricsView = lazy(() =>
  import("./components/metrics/MetricsView").then((m) => ({ default: m.MetricsView })),
);

const ROUTE_TITLES: Record<AppRoute, string> = {
  today: "Hoy · Protocolo Diario | C Mandarín",
  roadmap: "Ruta de Niveles (M0–M5 · A2) | C Mandarín",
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
  const [charactersInitialModule, setCharactersInitialModule] = useState<
    "all" | StudyModuleNumber
  >("all");
  const [dialoguesInitialModule, setDialoguesInitialModule] = useState<
    "all" | StudyModuleNumber
  >("all");
  const [srsInitialFragileMode, setSrsInitialFragileMode] = useState(false);
  const shortcutsDialogRef = useRef<HTMLDialogElement | null>(null);

  const isNightSession = route === "night";
  const themeId = (store.state?.userSettings.themeId ?? "obsidian") as ThemeId;
  const colorScheme = (store.state?.userSettings.colorScheme ?? "system") as ColorScheme;

  useDevandTheme(
    themeId,
    colorScheme,
    isNightSession && Boolean(store.state?.userSettings.nightModeAutoTheme ?? true),
  );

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

  // Global '?' shortcut to toggle the keyboard shortcuts modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "?") {
        const dialog = shortcutsDialogRef.current;
        if (!dialog) return;
        e.preventDefault();
        if (dialog.open) {
          void closeModal(dialog);
        } else {
          openModal(dialog);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigate = (next: AppRoute) => {
    audioPlayer.stop();
    setForceOnboarding(false);
    if (next !== "srs") {
      setSrsInitialFragileMode(false);
    }
    setRoute(next);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const handleChangeModuleFocus = async (focus: ActiveModuleFocus) => {
    await store.updateSettings({ activeModuleFocus: focus });
    notify(
      focus === "all"
        ? "Cola SRS en modo progresivo (M1→M5)."
        : `Cola SRS enfocada en Módulo ${focus}.`,
      "info",
    );
  };

  const handleOpenModuleSrs = (modNum: StudyModuleNumber) => {
    void store.updateSettings({ activeModuleFocus: modNum });
    setSrsInitialFragileMode(false);
    navigate("srs");
    notify(`Cola SRS enfocada en Módulo ${modNum}.`, "info");
  };

  const handleOpenModuleCharacters = (modNum: StudyModuleNumber) => {
    setCharactersInitialModule(modNum);
    navigate("characters");
  };

  const handleOpenModuleDialogues = (modNum: StudyModuleNumber) => {
    setDialoguesInitialModule(modNum);
    navigate("dialogues");
  };

  const handleOpenFragileSrs = () => {
    setSrsInitialFragileMode(true);
    navigate("srs");
  };

  if (store.loading) {
    return (
      <div className="c-app-shell align-center justify-center padding-32">
        <p className="body-large on-surface-variant-text">Cargando base local de aprendizaje…</p>
      </div>
    );
  }

  if (store.errorEs || !store.state || !store.metrics || !store.todayProgress) {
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

  const routeFallback = (
    <div className="c-study-stage content-box border-hairline padding-24">
      <p className="body-medium on-surface-variant-text" style={{ margin: 0 }}>
        Cargando módulo…
      </p>
    </div>
  );

  return (
    <div className="c-app-shell" data-study-mode={showOnboarding ? "today" : route}>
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
                    aria-current={route === "roadmap" ? "page" : undefined}
                    onClick={() => navigate("roadmap")}
                  >
                    Ruta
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
                    onClick={() => {
                      setSrsInitialFragileMode(false);
                      navigate("srs");
                    }}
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
                <li>
                  <button
                    type="button"
                    className="c-nav-btn"
                    aria-label="Ver atajos de teclado (?)"
                    title="Atajos de teclado (?)"
                    onClick={(e) =>
                      shortcutsDialogRef.current &&
                      openModal(shortcutsDialogRef.current, {
                        originEl: e.currentTarget,
                        variant: "radial-origin",
                      })
                    }
                  >
                    ?
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </div>
      </header>

      <main id="main-content" className="c-main" tabIndex={-1}>
        <Suspense fallback={routeFallback}>
          {showOnboarding ? (
            <OnboardingView
              onComplete={() => {
                void store.updateSettings({ onboardingCompleted: true });
                navigate("today");
                notify("Protocolo Nivel 0 listo. Empieza por el Laboratorio de Tonos.", "success");
              }}
            />
          ) : route === "today" ? (
            <TodayDashboard
              metrics={store.metrics}
              todayProgress={store.todayProgress}
              weeklyActivity={store.weeklyActivity}
              roadmapSummary={store.roadmapSummary}
              activeModuleFocus={store.activeModuleFocus}
              dailyQueueCount={store.dailyQueue.length}
              fragileCardsCount={store.fragileCardsCount}
              nightQueueCount={store.nightQueue.length}
              extractedChunksCount={store.state.extractedChunks.length}
              onNavigate={navigate}
              onOpenFragileSrs={handleOpenFragileSrs}
              onReplayOnboarding={() => setForceOnboarding(true)}
            />
          ) : route === "roadmap" ? (
            <LevelsRoadmapView
              levelsProgress={store.levelsProgress}
              roadmapSummary={store.roadmapSummary}
              activeModuleFocus={store.activeModuleFocus}
              playbackRate={userSettings.playbackRate}
              onChangeModuleFocus={handleChangeModuleFocus}
              onNavigate={navigate}
              onOpenModuleSrs={handleOpenModuleSrs}
              onOpenModuleCharacters={handleOpenModuleCharacters}
              onOpenModuleDialogues={handleOpenModuleDialogues}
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
              initialModuleFilter={charactersInitialModule}
            />
          ) : route === "srs" ? (
            <SrsSessionView
              queue={store.dailyQueue}
              fragileQueue={store.fragileQueue}
              fragileCardsCount={store.fragileCardsCount}
              activeModuleFocus={store.activeModuleFocus}
              initialFragileMode={srsInitialFragileMode}
              extractedChunks={store.state.extractedChunks}
              desiredRetention={userSettings.desiredRetention}
              playbackRate={userSettings.playbackRate}
              canUndo={store.canUndoDailyReview}
              onChangeModuleFocus={handleChangeModuleFocus}
              onSubmitReview={async (card, rating) => {
                await store.submitSrsReview(card, rating, "daily");
              }}
              onUndoLastReview={store.undoLastDailyReview}
              onNotify={notify}
              onGoToDialogues={() => navigate("dialogues")}
            />
          ) : route === "dialogues" ? (
            <DialoguesView
              cards={store.state.cards}
              extractedChunks={store.state.extractedChunks}
              patternMastery={store.patternMastery}
              playbackRate={userSettings.playbackRate}
              initialModuleFilter={dialoguesInitialModule}
              onChangeRate={(rate) => void store.updateSettings({ playbackRate: rate })}
              onRecordPatternAttempt={store.recordPatternAttempt}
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
              skillRadar={store.skillRadar}
              upcomingForecast={store.upcomingForecast}
              settings={userSettings}
              onUpdateSettings={store.updateSettings}
              onExportBackup={store.exportBackupJson}
              onImportBackup={store.importBackupJson}
              onResetProgress={store.resetProgress}
              onNotify={notify}
            />
          )}
        </Suspense>
      </main>

      <KeyboardShortcutsDialog dialogRef={shortcutsDialogRef} />
    </div>
  );
}

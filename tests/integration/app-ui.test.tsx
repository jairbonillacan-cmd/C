import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../../src/App";

describe("App End-to-End UI Flow (jsdom integration)", () => {
  it("completes onboarding, renders Ruta + Level Checkpoint, and filters M3–M5 across all core views", async () => {
    render(<App />);

    // 1. Onboarding Level 0 renders immediately without login (allow time for lazy chunk + IndexedDB seed)
    const startBtn = await screen.findByRole(
      "button",
      { name: /Empezar Protocolo Diario/i },
      { timeout: 5000 },
    );
    fireEvent.click(startBtn);

    // 2. Today Dashboard (Protocolo Diario) + Active Roadmap shortcuts
    expect(
      await screen.findByRole("heading", { name: /Tu sesión estructurada de hoy/i }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Ver Ruta de Niveles \(M0–M5\)/i })).toBeInTheDocument();

    // 2b. Structured Levels Roadmap (Ruta) + SRS focus switcher + Level Checkpoint dialog
    fireEvent.click(screen.getByRole("button", { name: /^Ruta$/i }));
    expect(
      await screen.findByRole("heading", { name: /Mapa progresivo de 6 módulos/i }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Módulo 0: Cimientos Auditivos y Pinyin/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Módulo 5: Experiencias, Pasado y Conversación A2/i })).toBeInTheDocument();

    // Focus M3 and return to progressive M1->M5
    const focusGroup = screen.getByRole("group", { name: /Seleccionar foco de módulo para la cola SRS/i });
    const focusM3Btn = within(focusGroup).getByRole("button", { name: /^Enfocar M3$/i });
    fireEvent.click(focusM3Btn);
    await waitFor(() => {
      expect(focusM3Btn).toHaveAttribute("aria-pressed", "true");
    });
    const focusProgBtn = within(focusGroup).getByRole("button", { name: /Progresivo \(M1→M5\)/i });
    fireEvent.click(focusProgBtn);
    await waitFor(() => {
      expect(focusProgBtn).toHaveAttribute("aria-pressed", "true");
    });

    // Open Level Checkpoint dialog for M3 (index 2 among M1..M5 checkpoint buttons)
    const checkpointButtons = screen.getAllByRole("button", { name: /Chequeo de nivel \(5 preguntas\)/i });
    expect(checkpointButtons).toHaveLength(5);
    fireEvent.click(checkpointButtons[2]!);

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: /Chequeo de nivel · Módulo 3/i })).toBeInTheDocument();

    // Complete all 5 multimodal checkpoint questions inside the dialog
    for (let step = 1; step <= 5; step += 1) {
      expect(within(dialog).getByText(new RegExp(`Pregunta ${step} de 5`, "i"))).toBeInTheDocument();
      const optionGroup = within(dialog).getByRole("group", { name: /Opciones de respuesta del chequeo/i });
      const options = within(optionGroup).getAllByRole("button");
      expect(options).toHaveLength(4);
      fireEvent.click(options[0]!);
      const nextLabel = step < 5 ? /Siguiente pregunta/i : /Ver diagnóstico por habilidad/i;
      fireEvent.click(within(dialog).getByRole("button", { name: nextLabel }));
    }

    expect(within(dialog).getByText(/DIAGNÓSTICO MULTIMODAL/i)).toBeInTheDocument();
    expect(within(dialog).getByText(/Desglose por habilidad cognitiva/i)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: /^Cerrar$/i }));

    // 3. Tone Lab HVPT (66 drills) + Sandhi Simulator + Spanish Minimal Pairs (10 contrasts)
    fireEvent.click(screen.getByRole("button", { name: /^Tonos$/i }));
    expect(
      await screen.findByRole("heading", { name: /Laboratorio de Tonos/i }, { timeout: 5000 }),
    ).toBeInTheDocument();

    const toneChoiceBtns = screen.getAllByRole("button", { name: /Tecla [1-4]/i });
    expect(toneChoiceBtns).toHaveLength(4);
    fireEvent.click(toneChoiceBtns[0]!);
    expect(await screen.findByRole("button", { name: /Siguiente par tonal/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Simulador Sandhi/i }));
    expect(await screen.findByRole("heading", { name: /Simulador de Tone Sandhi/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Guía Hispanohablantes/i }));
    expect(await screen.findByRole("heading", { name: /Contraste de Pares Mínimos/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Tabla Pinyin para Hispanohablantes/i })).toBeInTheDocument();

    // 4. Characters & Components (42 components, 135 lexemes) + M3–M5 Filters + Search + Confusables VWFA
    fireEvent.click(screen.getByRole("button", { name: /^Caracteres$/i }));
    expect(
      await screen.findByRole("heading", { name: /Descomposición de Caracteres/i }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Bloques reutilizables \(42\/42\)/i })).toBeInTheDocument();

    const compFilterGroup = screen.getByRole("group", { name: /Filtrar componentes por módulo/i });
    fireEvent.click(within(compFilterGroup).getByRole("button", { name: /^M5$/i }));
    expect(screen.getByRole("heading", { name: /Bloques reutilizables \(6\/42\)/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /135 Palabras derivadas/i }));
    const lexModGroup = screen.getByRole("group", { name: /^Filtrar por módulo$/i });
    fireEvent.click(within(lexModGroup).getByRole("button", { name: /^M3$/i }));
    expect(screen.getByText(/Vocabulario núcleo \(25\/135\)/i)).toBeInTheDocument();
    fireEvent.click(within(lexModGroup).getByRole("button", { name: /^M4$/i }));
    expect(screen.getByText(/Vocabulario núcleo \(25\/135\)/i)).toBeInTheDocument();
    fireEvent.click(within(lexModGroup).getByRole("button", { name: /^M5$/i }));
    expect(screen.getByText(/Vocabulario núcleo \(25\/135\)/i)).toBeInTheDocument();
    fireEvent.click(within(lexModGroup).getByRole("button", { name: /^Todos$/i }));
    expect(screen.getByText(/Vocabulario núcleo \(135\/135\)/i)).toBeInTheDocument();

    const searchInput = screen.getByRole("searchbox", { name: /Buscar palabra/i });
    fireEvent.change(searchInput, { target: { value: "pingguo" } });
    expect(screen.getByText(/Vocabulario núcleo \(1\/135\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Caligrafía/i }));
    fireEvent.click(screen.getByRole("tab", { name: /Confusables VWFA/i }));
    expect(await screen.findByRole("heading", { name: /Confusables visuales frecuentes/i })).toBeInTheDocument();

    // 5. SRS Multimodal (module focus + fragile toggle + scaffolding hint + reveal + rate + Undo + re-rate)
    fireEvent.click(screen.getByRole("button", { name: /^SRS/i }));
    expect(
      await screen.findByRole("heading", { name: /Recuperación activa intercalada/i }, { timeout: 5000 }),
    ).toBeInTheDocument();

    const srsFocusGroup = screen.getByRole("group", { name: /Foco de módulo en la cola SRS/i });
    fireEvent.click(within(srsFocusGroup).getByRole("button", { name: /^M4$/i }));
    await waitFor(() => {
      expect(within(srsFocusGroup).getByRole("button", { name: /^M4$/i })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    });
    fireEvent.click(within(srsFocusGroup).getByRole("button", { name: /^Progresivo$/i }));
    await waitFor(() => {
      expect(within(srsFocusGroup).getByRole("button", { name: /^Progresivo$/i })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    });

    fireEvent.click(await screen.findByRole("button", { name: /Pista suave/i }));
    expect(screen.getByText(/Pista de andamiaje/i)).toBeInTheDocument();
    const revealBtn = await screen.findByRole("button", { name: /Revelar respuesta/i });
    fireEvent.click(revealBtn);
    const goodBtn = await screen.findByRole("button", { name: /Bien \(3\)/i });
    fireEvent.click(goodBtn);

    // Undo button appears and restores the card atomically
    const undoBtn = await screen.findByRole("button", { name: /Deshacer/i });
    fireEvent.click(undoBtn);
    const revealAgain = await screen.findByRole("button", { name: /Revelar respuesta/i });
    fireEvent.click(revealAgain);
    fireEvent.click(await screen.findByRole("button", { name: /Bien \(3\)/i }));

    // 6. Microdialogues (13) + Calibrated Quick Practice (10) + Grammar Patterns (16) with M3–M5 filtering
    fireEvent.click(screen.getByRole("button", { name: /^Diálogos$/i }));
    expect(
      await screen.findByRole("heading", { name: /Microdiálogos de supervivencia/i }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Microdiálogos \(13\)/i })).toBeInTheDocument();

    const dlgModGroup = screen.getByRole("group", { name: /Filtrar microdiálogos por módulo/i });
    const dlgTablist = screen.getByRole("tablist", { name: /Elegir microdiálogo/i });
    fireEvent.click(within(dlgModGroup).getByRole("button", { name: /^M3$/i }));
    expect(within(dlgTablist).getAllByRole("tab")).toHaveLength(2);
    fireEvent.click(within(dlgModGroup).getByRole("button", { name: /^M4$/i }));
    expect(within(dlgTablist).getAllByRole("tab")).toHaveLength(2);
    fireEvent.click(within(dlgModGroup).getByRole("button", { name: /^M5$/i }));
    expect(within(dlgTablist).getAllByRole("tab")).toHaveLength(2);
    fireEvent.click(within(dlgModGroup).getByRole("button", { name: /Todos \(13\)/i }));
    expect(within(dlgTablist).getAllByRole("tab")).toHaveLength(13);

    fireEvent.click(screen.getByRole("tab", { name: /Lectura Rápida \(10\)/i }));
    expect(await screen.findByRole("button", { name: /Seguir con audio/i })).toBeInTheDocument();
    const qrModGroup = screen.getByRole("group", { name: /Filtrar lecturas rápidas por módulo/i });
    const qrTablist = screen.getByRole("tablist", { name: /Elegir microlectura calibrada/i });
    fireEvent.click(within(qrModGroup).getByRole("button", { name: /^M5$/i }));
    expect(within(qrTablist).getAllByRole("tab")).toHaveLength(2);

    fireEvent.click(screen.getByRole("tab", { name: /Patrones \(16\)/i }));
    expect(await screen.findByRole("heading", { name: /16 Patrones núcleo/i })).toBeInTheDocument();
    const patModGroup = screen.getByRole("group", { name: /Filtrar patrones por módulo/i });
    fireEvent.click(within(patModGroup).getByRole("button", { name: /^M3$/i }));
    expect(screen.getByText(/Negación con 没有/i)).toBeInTheDocument();
    fireEvent.click(within(patModGroup).getByRole("button", { name: /^M4$/i }));
    expect(screen.getByText(/Exclamación natural con 太…了/i)).toBeInTheDocument();
    fireEvent.click(within(patModGroup).getByRole("button", { name: /^M5$/i }));
    expect(screen.getByText(/Comparaciones con 比/i)).toBeInTheDocument();

    // 7. Night Consolidation Mode (now has 1 reviewed card from today!)
    fireEvent.click(screen.getByRole("button", { name: /^Noche/i }));
    expect(
      await screen.findByRole("heading", { name: /Modo Consolidación Nocturna/i }, { timeout: 5000 }),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/Solo reactivación tranquila de hoy/i)).toBeInTheDocument();
    });

    // 8. Real Learning Metrics + 6-Axis Skill Radar + 7-Day FSRS Forecast + Keyboard Shortcuts button
    fireEvent.click(screen.getByRole("button", { name: /^Métricas$/i }));
    expect(
      await screen.findByRole(
        "heading",
        { name: /Métricas de Aprendizaje y Configuración/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Perfil de 6 habilidades neurocognitivas/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Pronóstico de repasos FSRS-6/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Ver atajos de teclado/i })).toBeInTheDocument();
  }, 20_000);
});

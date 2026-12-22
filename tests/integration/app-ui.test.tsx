import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../../src/App";

describe("App End-to-End UI Flow (jsdom integration)", () => {
  it("completes onboarding and navigates across all 6 core protocol views", async () => {
    render(<App />);

    // 1. Onboarding Level 0 renders immediately without login
    const startBtn = await screen.findByRole("button", {
      name: /Empezar Protocolo Diario/i,
    });
    fireEvent.click(startBtn);

    // 2. Today Dashboard (Protocolo Diario)
    expect(await screen.findByRole("heading", { name: /Tu sesión estructurada de hoy/i })).toBeInTheDocument();

    // 3. Tone Lab HVPT + Sandhi Simulator + Spanish Minimal Pairs
    fireEvent.click(screen.getByRole("button", { name: /^Tonos$/i }));
    expect(await screen.findByRole("heading", { name: /Laboratorio de Tonos/i })).toBeInTheDocument();

    // Answer one HVPT tone trial via one of the 4 tone pair options
    const toneChoiceBtns = screen.getAllByRole("button", { name: /Tecla [1-4]/i });
    expect(toneChoiceBtns).toHaveLength(4);
    fireEvent.click(toneChoiceBtns[0]!);
    expect(await screen.findByRole("button", { name: /Siguiente par tonal/i })).toBeInTheDocument();

    // Check Sandhi Simulator tab
    fireEvent.click(screen.getByRole("tab", { name: /Simulador Sandhi/i }));
    expect(await screen.findByRole("heading", { name: /Simulador de Tone Sandhi/i })).toBeInTheDocument();

    // Check Spanish Minimal Pairs drill + Pinyin Soundboard inside Guía Hispanohablantes
    fireEvent.click(screen.getByRole("tab", { name: /Guía Hispanohablantes/i }));
    expect(await screen.findByRole("heading", { name: /Contraste de Pares Mínimos/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Tabla Pinyin para Hispanohablantes/i })).toBeInTheDocument();

    // 4. Characters & Components + Instant Search + Font invariance + Confusables VWFA
    fireEvent.click(screen.getByRole("button", { name: /^Caracteres$/i }));
    expect(
      await screen.findByRole("heading", { name: /Descomposición de Caracteres/i }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /60 Palabras derivadas/i }));
    const searchInput = screen.getByRole("searchbox", { name: /Buscar palabra/i });
    fireEvent.change(searchInput, { target: { value: "pingguo" } });
    expect(screen.getByText(/Vocabulario núcleo \(1\/60\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Caligrafía/i }));
    fireEvent.click(screen.getByRole("tab", { name: /Confusables VWFA/i }));
    expect(await screen.findByRole("heading", { name: /Confusables visuales frecuentes/i })).toBeInTheDocument();

    // 5. SRS Multimodal (scaffolding hint + reveal + anatomy + rate + Undo + re-rate)
    fireEvent.click(screen.getByRole("button", { name: /^SRS/i }));
    expect(await screen.findByRole("heading", { name: /Recuperación activa intercalada/i })).toBeInTheDocument();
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

    // 6. Microdialogues + Calibrated Quick Practice + Grammar Patterns
    fireEvent.click(screen.getByRole("button", { name: /^Diálogos$/i }));
    expect(await screen.findByRole("heading", { name: /Microdiálogos de supervivencia/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Lectura Rápida/i }));
    expect(await screen.findByRole("button", { name: /Seguir con audio/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Patrones/i }));
    expect(await screen.findByRole("heading", { name: /8 Patrones núcleo/i })).toBeInTheDocument();

    // 7. Night Consolidation Mode (now has 1 reviewed card from today!)
    fireEvent.click(screen.getByRole("button", { name: /^Noche/i }));
    expect(await screen.findByRole("heading", { name: /Modo Consolidación Nocturna/i })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText(/Solo reactivación tranquila de hoy/i)).toBeInTheDocument();
    });

    // 8. Real Learning Metrics + 6-Axis Skill Radar + 7-Day FSRS Forecast + Keyboard Shortcuts button
    fireEvent.click(screen.getByRole("button", { name: /^Métricas$/i }));
    expect(
      await screen.findByRole("heading", { name: /Métricas de Aprendizaje y Configuración/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Perfil de 6 habilidades neurocognitivas/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Pronóstico de repasos FSRS-6/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Ver atajos de teclado/i })).toBeInTheDocument();
  });
});

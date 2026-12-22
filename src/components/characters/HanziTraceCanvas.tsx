import { useEffect, useRef, useState } from "react";
import HanziWriter from "hanzi-writer";

interface HanziTraceCanvasProps {
  character: string;
  onComplete?: () => void;
}

/**
 * Optional guided micro-tracing widget powered by `hanzi-writer` reading 100% offline
 * local character JSONs from `/hanzi-data/<char>.json` (ADR-004).
 */
export function HanziTraceCanvas({ character, onComplete }: HanziTraceCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriter | null>(null);
  const [memoryMode, setMemoryMode] = useState(false);
  const [statusEs, setStatusEs] = useState("Pulsa «Animar» o traza con el ratón/dedo siguiendo el orden.");
  const [strokesDone, setStrokesDone] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.replaceChildren();
    setStrokesDone(0);
    setStatusEs(
      memoryMode
        ? "Modo memoria activa (sin silueta): recuerda el orden de trazos desde cero."
        : "Traza sobre la silueta guía (1–2 repeticiones son suficientes para anclar la forma).",
    );

    const isDark = document.documentElement.dataset.scheme === "dark";
    const strokeColor = isDark ? "#f4f4f8" : "#18181b";
    const outlineColor = isDark ? "#3f3f46" : "#d4d4d8";
    const radicalColor = "#34d399";

    const writer = HanziWriter.create(el, character, {
      width: 204,
      height: 204,
      padding: 12,
      showOutline: !memoryMode,
      showCharacter: false,
      strokeColor,
      outlineColor,
      radicalColor,
      drawingColor: "#38bdf8",
      drawingWidth: 16,
      showHintAfterMisses: memoryMode ? 1 : 2,
      highlightOnComplete: true,
      charDataLoader: async (char) => {
        const res = await fetch(`/hanzi-data/${encodeURIComponent(char)}.json`);
        if (!res.ok) {
          throw new Error(`No hay datos locales para ${char}`);
        }
        return res.json();
      },
    });

    writerRef.current = writer;

    writer.quiz({
      onCorrectStroke: (data) => {
        setStrokesDone(data.strokeNum + 1);
        setStatusEs(`Trazo ${data.strokeNum + 1} correcto (${data.strokesRemaining} restantes).`);
      },
      onMistake: () => {
        setStatusEs("Sigue la dirección destacada en azul.");
      },
      onComplete: () => {
        setStatusEs("¡Forma trazada! Tu corteza sensoriomotora ya reforzó el esquema espacial.");
        onComplete?.();
      },
    });

    return () => {
      writerRef.current = null;
      el.replaceChildren();
    };
  }, [character, memoryMode, onComplete]);

  const handleAnimate = () => {
    setStatusEs("Observa la secuencia de trazos...");
    writerRef.current?.animateCharacter({
      onComplete: () => {
        setStatusEs("Ahora inténtalo tú sobre la guía.");
        writerRef.current?.quiz();
      },
    });
  };

  const handleRestart = () => {
    setStrokesDone(0);
    setStatusEs("Guía reiniciada. Traza sobre el contorno.");
    writerRef.current?.quiz();
  };

  return (
    <div className="simple-container direction-column align-center gap-12">
      <div
        ref={containerRef}
        className="c-trace-box"
        aria-label={`Lienzo de trazado guiado para el carácter ${character}`}
      />
      <p className="body-small on-surface-variant-text" style={{ textAlign: "center", minBlockSize: 32 }}>
        {statusEs} {strokesDone > 0 ? `(${strokesDone} trazos)` : ""}
      </p>
      <div className="simple-container gap-8 flex-wrap justify-center">
        <button type="button" className="style-6 rounded" onClick={handleAnimate}>
          Ver animación
        </button>
        <button
          type="button"
          className={
            memoryMode
              ? "style-7 primary-container on-primary-container-text rounded"
              : "style-6 rounded"
          }
          onClick={() => setMemoryMode((m) => !m)}
        >
          {memoryMode ? "Silueta oculta (memoria)" : "Probar sin silueta"}
        </button>
        <button type="button" className="style-6 rounded" onClick={handleRestart}>
          Repetir trazo
        </button>
      </div>
    </div>
  );
}

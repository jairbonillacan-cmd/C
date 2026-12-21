import { useEffect, useRef } from "react";
import { samplePhraseContour } from "../../domain/phonology/toneContours";
import type { ResolvedSyllable } from "../../domain/phonology/toneSandhi";

interface ToneContourCanvasProps {
  syllables: readonly ResolvedSyllable[];
  /** Optional normalized Chao 1..5 pitch curve captured live from user's microphone */
  userChaoSeries?: ReadonlyArray<number | null>;
  labelEs?: string;
}

const TONE_HEX: Record<number, string> = {
  1: "#38bdf8",
  2: "#34d399",
  3: "#fbbf24",
  4: "#fb7185",
  0: "#94a3b8",
};

/**
 * High-DPI Canvas visualizer for canonical Chao 1..5 Mandarin tonal contours
 * (including real half-third [21] and tone sandhi) with optional live mic F0 overlay.
 * Draws outside React reconciliation for smooth 60fps mic tracking.
 */
export function ToneContourCanvas({
  syllables,
  userChaoSeries,
  labelEs = "Contorno tonal F0 (escala Chao 1 a 5)",
}: ToneContourCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || 520;
    const height = canvas.clientHeight || 150;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    const padX = 34;
    const padY = 18;
    const plotW = Math.max(40, width - padX * 2);
    const plotH = Math.max(40, height - padY * 2);

    const toX = (t: number) => padX + t * plotW;
    const toY = (chao: number) => padY + ((5 - chao) / 4) * plotH;

    // Reference Chao grid lines (1..5)
    ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = 1;
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
    for (let level = 1; level <= 5; level += 1) {
      const y = toY(level);
      ctx.beginPath();
      ctx.moveTo(padX, y);
      ctx.lineTo(width - padX, y);
      ctx.stroke();
      ctx.fillText(String(level), 10, y + 4);
    }

    // Reference canonical tone contours per syllable
    const samples = samplePhraseContour(syllables, 22);
    const bySyllable = new Map<number, typeof samples>();
    for (const s of samples) {
      const list = bySyllable.get(s.syllableIndex) ?? [];
      list.push(s);
      bySyllable.set(s.syllableIndex, list);
    }

    for (const [idx, seg] of bySyllable.entries()) {
      if (seg.length === 0) continue;
      const syl = syllables[idx];
      const color = TONE_HEX[syl?.surfaceTone ?? 0] ?? "#38bdf8";

      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      seg.forEach((pt, i) => {
        const x = toX(pt.t);
        const y = toY(pt.pitch);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // Syllable contour label underneath
      const mid = seg[Math.floor(seg.length / 2)]!;
      ctx.fillStyle = color;
      ctx.font = "600 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        syl ? `T${syl.surfaceTone === 0 ? "0" : syl.surfaceTone} [${syl.acousticContour === "neutral" ? "·" : syl.acousticContour}]` : "",
        toX(mid.t),
        height - 3,
      );
      ctx.textAlign = "left";
    }

    // Optional live microphone pitch overlay (normalized in semitones to Chao 1..5)
    if (userChaoSeries && userChaoSeries.length > 1) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 3]);
      let drawing = false;
      ctx.beginPath();
      userChaoSeries.forEach((val, idx) => {
        if (val === null) {
          drawing = false;
          return;
        }
        const x = toX(idx / (userChaoSeries.length - 1));
        const y = toY(val);
        if (!drawing) {
          ctx.moveTo(x, y);
          drawing = true;
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }, [syllables, userChaoSeries]);

  return (
    <figure className="c-contour-canvas-wrap" style={{ margin: 0 }}>
      <canvas
        ref={canvasRef}
        className="c-contour-canvas"
        role="img"
        aria-label={labelEs}
      />
      <figcaption className="label-small on-surface-variant-text" style={{ marginTop: 6 }}>
        Escala Chao 1 (grave) → 5 (agudo) · Las curvas muestran el tono real pronunciado (incluyendo medio T3 [21] y sandhi).
      </figcaption>
    </figure>
  );
}

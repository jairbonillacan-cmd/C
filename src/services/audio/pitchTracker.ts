import { PitchDetector } from "pitchy";
import {
  computeMedianHz,
  computeRms,
  gatePitchFrame,
  medianFilter,
  normalizeToChaoScale,
} from "../../domain/phonology/pitchDsp";

export interface LivePitchSnapshot {
  rawHzSeries: Array<number | null>;
  chaoSeries: Array<number | null>;
  currentHz: number | null;
  speakerMedianHz: number | null;
  rms: number;
}

export type PitchTrackerState = "idle" | "starting" | "listening" | "unsupported" | "denied" | "error";

/**
 * 100% client-side opt-in pitch (F0) tracker using AudioWorkletNode + Pitchy (McLeod Pitch Method).
 * Audio buffers remain exclusively in RAM and are never recorded or transmitted (NFR-04).
 */
export class LivePitchTracker {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private rawHistory: Array<number | null> = [];
  private readonly maxFrames = 96; // ~2.2 seconds at 50% overlap of 2048 @ 48kHz

  static isSupported(): boolean {
    return (
      typeof window !== "undefined" &&
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices?.getUserMedia) &&
      typeof AudioWorkletNode !== "undefined"
    );
  }

  clearHistory(): void {
    this.rawHistory = [];
  }

  async start(
    onUpdate: (snapshot: LivePitchSnapshot) => void,
    onStateChange?: (state: PitchTrackerState, messageEs?: string) => void,
  ): Promise<boolean> {
    this.stop();

    if (!LivePitchTracker.isSupported()) {
      onStateChange?.(
        "unsupported",
        "Tu navegador no soporta AudioWorklet/micrófono. Puedes usar el modo shadowing con el contorno de referencia.",
      );
      return false;
    }

    onStateChange?.("starting");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false,
        },
        video: false,
      });

      const AudioCtx = window.AudioContext;
      const ctx = new AudioCtx();
      await ctx.audioWorklet.addModule("/worklets/pitch-processor.js");

      const source = ctx.createMediaStreamSource(stream);
      const worklet = new AudioWorkletNode(ctx, "pitch-capture-processor");
      const detector = PitchDetector.forFloat32Array(2048);

      worklet.port.onmessage = (event: MessageEvent<Float32Array>) => {
        const samples = event.data;
        if (!(samples instanceof Float32Array) || samples.length !== 2048) return;

        const rms = computeRms(samples);
        const [frequency, clarity] = detector.findPitch(samples, ctx.sampleRate);
        const gated = gatePitchFrame({ frequency, clarity, rms });

        this.rawHistory.push(gated);
        if (this.rawHistory.length > this.maxFrames) {
          this.rawHistory.shift();
        }

        const smoothed = medianFilter(this.rawHistory, 5);
        const medianHz = computeMedianHz(smoothed);
        const chaoSeries = normalizeToChaoScale(smoothed, medianHz ?? undefined);

        onUpdate({
          rawHzSeries: smoothed,
          chaoSeries,
          currentHz: smoothed[smoothed.length - 1] ?? null,
          speakerMedianHz: medianHz,
          rms,
        });
      };

      // Connect through zero-gain sink so AudioWorklet stays active without audible mic feedback
      const silentGain = ctx.createGain();
      silentGain.gain.value = 0;
      source.connect(worklet);
      worklet.connect(silentGain);
      silentGain.connect(ctx.destination);

      this.stream = stream;
      this.ctx = ctx;
      this.sourceNode = source;
      this.workletNode = worklet;
      this.rawHistory = [];

      onStateChange?.("listening");
      return true;
    } catch (err) {
      this.stop();
      const name = err instanceof DOMException ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        onStateChange?.(
          "denied",
          "Permiso de micrófono denegado. Puedes practicar sin micrófono usando el contorno visual de referencia.",
        );
      } else {
        onStateChange?.(
          "error",
          "No se pudo activar el micrófono en este dispositivo. El laboratorio sigue funcionando normalmente.",
        );
      }
      return false;
    }
  }

  stop(): void {
    try {
      if (this.workletNode) {
        this.workletNode.port.onmessage = null;
        this.workletNode.disconnect();
      }
      this.sourceNode?.disconnect();
    } catch {
      // ignore disconnect errors
    }
    this.workletNode = null;
    this.sourceNode = null;

    if (this.stream) {
      for (const track of this.stream.getTracks()) {
        track.stop();
      }
      this.stream = null;
    }

    if (this.ctx && this.ctx.state !== "closed") {
      void this.ctx.close().catch(() => {});
    }
    this.ctx = null;
  }
}

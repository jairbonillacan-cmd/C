import {
  HVPT_SPEAKERS,
  SPEAKER_BY_ID,
  getStaticAudioUrl,
  type SpeakerProfile,
} from "../../data/audioManifest";
import { samplePhraseContour } from "../../domain/phonology/toneContours";
import { resolveToneSandhi, type SyllableInput } from "../../domain/phonology/toneSandhi";

export interface PlayUtteranceRequest {
  text: string;
  audioKey?: string;
  speakerId?: string;
  syllables?: readonly SyllableInput[];
  rate?: number;
  mode?: "speech" | "contour_hum";
}

export interface PlayResult {
  engine: "static" | "speechSynthesis" | "f0Synth";
  speaker: SpeakerProfile;
  durationMs: number;
}

/**
 * 3-Tier Resilient Mandarin Audio Engine (ADR-003):
 *  Tier 1: Pre-generated multi-speaker neural clips (AudioBuffer cache, <50ms)
 *  Tier 2: Multi-voice browser speechSynthesis (zh-CN voices mapped across speaker profiles)
 *  Tier 3: Web Audio API F0 tonal contour synthesizer (formant-warm pitch glide matching exact
 *          Chao 1..5 contour + tone sandhi + half-third [21], also usable directly as "hum" mode)
 */
export interface AudioCapabilitiesInfo {
  hasSpeechSynthesis: boolean;
  zhVoiceCount: number;
  zhVoiceNames: string[];
}

class MandarinAudioPlayer {
  private ctx: AudioContext | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private activeSource: AudioBufferSourceNode | null = null;
  private activeOscs: OscillatorNode[] = [];
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private voicesBound = false;

  constructor() {
    this.initVoiceCache();
  }

  private initVoiceCache(): void {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || this.voicesBound) {
      return;
    }
    this.voicesBound = true;
    const refresh = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list.length > 0) this.cachedVoices = list;
      } catch {
        // Ignore unavailable speech synthesis
      }
    };
    refresh();
    try {
      window.speechSynthesis.addEventListener?.("voiceschanged", refresh);
    } catch {
      // Older Safari fallback
    }
  }

  private getZhVoices(): SpeechSynthesisVoice[] {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
    const live = window.speechSynthesis.getVoices();
    const list = live.length > 0 ? live : this.cachedVoices;
    if (live.length > 0) this.cachedVoices = live;
    return list.filter((v) => {
      const lang = v.lang.toLowerCase();
      return (
        lang.startsWith("zh-cn") ||
        lang.startsWith("zh_cn") ||
        lang === "zh" ||
        lang.startsWith("cmn")
      );
    });
  }

  getCapabilities(): AudioCapabilitiesInfo {
    const hasSpeechSynthesis = typeof window !== "undefined" && "speechSynthesis" in window;
    const zhVoices = this.getZhVoices();
    return {
      hasSpeechSynthesis,
      zhVoiceCount: zhVoices.length,
      zhVoiceNames: zhVoices.slice(0, 6).map((v) => `${v.name} (${v.lang})`),
    };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx || this.ctx.state === "closed") {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  stop(): void {
    try {
      this.activeSource?.stop();
    } catch {
      // already stopped
    }
    this.activeSource = null;

    for (const osc of this.activeOscs) {
      try {
        osc.stop();
      } catch {
        // already stopped
      }
    }
    this.activeOscs = [];

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  async play(req: PlayUtteranceRequest): Promise<PlayResult> {
    this.stop();

    const speaker =
      (req.speakerId ? SPEAKER_BY_ID.get(req.speakerId) : undefined) ?? HVPT_SPEAKERS[0]!;
    const rate = req.rate ?? 1;

    if (req.mode === "contour_hum") {
      const durationMs = this.playContourSynth(speaker, req.syllables, rate);
      return { engine: "f0Synth", speaker, durationMs };
    }

    // Tier 1: Static pre-generated neural clip
    if (req.audioKey) {
      const url = getStaticAudioUrl(req.audioKey, speaker.id);
      if (url) {
        const durationMs = await this.tryPlayStaticClip(url, rate);
        if (durationMs !== null) {
          return { engine: "static", speaker, durationMs };
        }
      }
    }

    // Tier 2: Browser speechSynthesis with zh-CN voice routing across speakers
    const synthResult = await this.tryPlaySpeechSynthesis(req.text, speaker, rate);
    if (synthResult !== null) {
      return { engine: "speechSynthesis", speaker, durationMs: synthResult };
    }

    // Tier 3: Guaranteed F0 acoustic contour synthesizer
    const durationMs = this.playContourSynth(speaker, req.syllables, rate);
    return { engine: "f0Synth", speaker, durationMs };
  }

  private async tryPlayStaticClip(url: string, rate: number): Promise<number | null> {
    const ctx = this.ensureContext();
    if (!ctx) return null;

    try {
      let buffer = this.bufferCache.get(url);
      if (!buffer) {
        const res = await fetch(url);
        if (!res.ok) return null;
        const arr = await res.arrayBuffer();
        buffer = await ctx.decodeAudioData(arr);
        this.bufferCache.set(url, buffer);
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.playbackRate.value = rate;
      source.connect(ctx.destination);
      source.start();
      this.activeSource = source;

      return Math.round((buffer.duration / rate) * 1000);
    } catch {
      return null;
    }
  }

  private tryPlaySpeechSynthesis(
    text: string,
    speaker: SpeakerProfile,
    rate: number,
  ): Promise<number | null> {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return Promise.resolve(null);
    }

    const synth = window.speechSynthesis;
    const zhVoices = this.getZhVoices();

    if (zhVoices.length === 0) {
      return Promise.resolve(null);
    }

    // Pick speaker-matched zh-CN voice for multi-talker HVPT variability
    let chosenVoice = zhVoices.find((v) =>
      speaker.preferredVoiceHints.some((hint) => v.name.toLowerCase().includes(hint)),
    );
    if (!chosenVoice) {
      const speakerIndex = HVPT_SPEAKERS.findIndex((s) => s.id === speaker.id);
      chosenVoice = zhVoices[Math.max(0, speakerIndex) % zhVoices.length]!;
    }

    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "zh-CN";
      utterance.voice = chosenVoice;
      utterance.rate = Math.max(0.6, Math.min(1.4, rate + speaker.synthRateOffset));
      utterance.pitch = speaker.synthPitch;

      const estimatedMs = Math.max(450, Math.round((text.length * 360) / rate));
      let settled = false;

      utterance.onstart = () => {
        if (!settled) {
          settled = true;
          resolve(estimatedMs);
        }
      };
      utterance.onerror = () => {
        if (!settled) {
          settled = true;
          resolve(null);
        }
      };

      // Safety fallback if browser does not fire onstart quickly (e.g. muted/headless)
      window.setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve(synth.speaking ? estimatedMs : null);
        }
      }, 280);

      synth.speak(utterance);
    });
  }

  /**
   * Synthesizes a smooth vocal-like formant-filtered pitch contour following Chao 1..5 levels
   * in the speaker's F0 register (used both for pure-contour F0 training and offline fallback).
   */
  private playContourSynth(
    speaker: SpeakerProfile,
    syllables: readonly SyllableInput[] | undefined,
    rate: number,
  ): number {
    const ctx = this.ensureContext();
    const resolved =
      syllables && syllables.length > 0
        ? resolveToneSandhi(syllables)
        : resolveToneSandhi([{ hanzi: "妈", basePinyin: "ma", lexicalTone: 1 }]);

    const syllableDurationSec = 0.34 / Math.max(0.6, rate);
    const gapSec = 0.055 / Math.max(0.6, rate);
    const totalSec = resolved.length * syllableDurationSec + Math.max(0, resolved.length - 1) * gapSec;

    if (!ctx) {
      return Math.round(totalSec * 1000);
    }

    const startTime = ctx.currentTime + 0.02;
    const samples = samplePhraseContour(resolved, 16);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = "triangle";
    osc2.type = "sine";

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = speaker.gender === "female" ? 880 : 620;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    const chaoToHz = (chao: number) => {
      const semitones = ((chao - 3) / 2) * 5.5;
      return speaker.baseHz * Math.pow(2, semitones / 12);
    };

    // Schedule envelope and F0 trajectory per syllable
    resolved.forEach((syl, idx) => {
      const segStart = startTime + idx * (syllableDurationSec + gapSec);
      const segDur = syl.surfaceTone === 0 ? syllableDurationSec * 0.58 : syllableDurationSec;
      const segEnd = segStart + segDur;

      gain.gain.setValueAtTime(0.0001, segStart);
      gain.gain.linearRampToValueAtTime(syl.surfaceTone === 0 ? 0.14 : 0.24, segStart + 0.03);
      gain.gain.setValueAtTime(syl.surfaceTone === 0 ? 0.12 : 0.22, Math.max(segStart + 0.04, segEnd - 0.04));
      gain.gain.exponentialRampToValueAtTime(0.0001, segEnd);

      const segSamples = samples.filter((s) => s.syllableIndex === idx);
      segSamples.forEach((pt, pIdx) => {
        const localRatio = segSamples.length > 1 ? pIdx / (segSamples.length - 1) : 0;
        const when = segStart + localRatio * segDur;
        const hz = chaoToHz(pt.pitch);
        if (pIdx === 0) {
          osc1.frequency.setValueAtTime(hz, when);
          osc2.frequency.setValueAtTime(hz * 2, when);
        } else {
          osc1.frequency.linearRampToValueAtTime(hz, when);
          osc2.frequency.linearRampToValueAtTime(hz * 2, when);
        }
      });
    });

    osc1.start(startTime);
    osc2.start(startTime);
    const stopAt = startTime + totalSec + 0.05;
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    this.activeOscs = [osc1, osc2];

    return Math.round(totalSec * 1000);
  }
}

export const audioPlayer = new MandarinAudioPlayer();

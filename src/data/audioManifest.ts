export interface SpeakerProfile {
  id: string;
  labelEs: string;
  gender: "female" | "male";
  /** Typical conversational median F0 in Hz (used by acoustic contour fallback & speaker metadata) */
  baseHz: number;
  /** Subtle speechSynthesis rate/pitch hints when system voices are limited */
  synthPitch: number;
  synthRateOffset: number;
  /** Preferred system voice name substrings (case-insensitive) */
  preferredVoiceHints: readonly string[];
}

export const HVPT_SPEAKERS: readonly SpeakerProfile[] = [
  {
    id: "zf_xiaobei",
    labelEs: "Voz F1 · Xiaobei (Mujer, aguda)",
    gender: "female",
    baseHz: 240,
    synthPitch: 1.08,
    synthRateOffset: 0,
    preferredVoiceHints: ["xiaoxiao", "xiaoyi", "tingting", "huihui", "female"],
  },
  {
    id: "zf_xiaoxiao",
    labelEs: "Voz F2 · Xiaoxiao (Mujer, media)",
    gender: "female",
    baseHz: 210,
    synthPitch: 0.98,
    synthRateOffset: -0.04,
    preferredVoiceHints: ["xiaoyi", "meijia", "yaoyao", "google 普通话"],
  },
  {
    id: "zm_yunxi",
    labelEs: "Voz M1 · Yunxi (Hombre, medio)",
    gender: "male",
    baseHz: 142,
    synthPitch: 0.88,
    synthRateOffset: 0.02,
    preferredVoiceHints: ["yunxi", "yunjian", "kangkang", "male"],
  },
  {
    id: "zm_yunjian",
    labelEs: "Voz M2 · Yunjian (Hombre, grave)",
    gender: "male",
    baseHz: 118,
    synthPitch: 0.78,
    synthRateOffset: -0.03,
    preferredVoiceHints: ["yunjian", "yunyang", "kangkang", "sinji"],
  },
];

export const SPEAKER_BY_ID = new Map<string, SpeakerProfile>(
  HVPT_SPEAKERS.map((s) => [s.id, s]),
);

/**
 * Optional static audio clip map populated by `scripts/audio/generate-audio.py`
 * (Kokoro-82M Apache 2.0 multi-speaker clips in `public/audio/<speakerId>/<audioKey>.mp3`).
 * When empty or a clip is unavailable, AudioPlayer transparently falls back to
 * multi-voice Web Speech API (`zh-CN`) and Web Audio F0 contour synthesis.
 */
export const PRE_GENERATED_AUDIO_KEYS: ReadonlySet<string> = new Set<string>([]);

export function getStaticAudioUrl(audioKey: string, speakerId: string): string | null {
  if (!PRE_GENERATED_AUDIO_KEYS.has(`${speakerId}/${audioKey}`)) {
    return null;
  }
  return `/audio/${encodeURIComponent(speakerId)}/${encodeURIComponent(audioKey)}.mp3`;
}

export function pickNextHvptSpeaker(
  lastSpeakerId?: string,
  rng: () => number = Math.random,
): SpeakerProfile {
  const pool =
    lastSpeakerId && HVPT_SPEAKERS.length > 1
      ? HVPT_SPEAKERS.filter((s) => s.id !== lastSpeakerId)
      : HVPT_SPEAKERS;
  return pool[Math.floor(rng() * pool.length)]!;
}

import { useMemo, useState } from "react";
import {
  hasActiveSandhi,
  resolveToneSandhi,
  type SyllableInput,
} from "../../domain/phonology/toneSandhi";
import { audioPlayer } from "../../services/audio/audioPlayer";
import { ToneContourCanvas } from "./ToneContourCanvas";

interface SandhiPreset {
  id: string;
  family: "bu" | "yi" | "t3";
  labelEs: string;
  hanzi: string;
  meaningEs: string;
  syllables: readonly SyllableInput[];
  noteEs: string;
}

const SANDHI_PRESETS: readonly SandhiPreset[] = [
  // Familia 不 (bù)
  {
    id: "sim-bu-t1",
    family: "bu",
    labelEs: "不 + T1 (sin cambio)",
    hanzi: "不吃",
    meaningEs: "no comer",
    syllables: [
      { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
      { hanzi: "吃", basePinyin: "chi", lexicalTone: 1 },
    ],
    noteEs: "Ante Tono 1, 不 conserva su tono léxico descendente (bù).",
  },
  {
    id: "sim-bu-t2",
    family: "bu",
    labelEs: "不 + T2 (sin cambio)",
    hanzi: "不喝茶",
    meaningEs: "no beber té",
    syllables: [
      { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
      { hanzi: "喝", basePinyin: "he", lexicalTone: 1 },
      { hanzi: "茶", basePinyin: "cha", lexicalTone: 2 },
    ],
    noteEs: "Solo cambia ante Tono 4; ante T1/T2/T3 sigue siendo bù.",
  },
  {
    id: "sim-bu-t3",
    family: "bu",
    labelEs: "不 + T3 (sin cambio)",
    hanzi: "不好",
    meaningEs: "no está bien",
    syllables: [
      { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
      { hanzi: "好", basePinyin: "hao", lexicalTone: 3 },
    ],
    noteEs: "Ante Tono 3, 不 permanece en T4 (bù hǎo).",
  },
  {
    id: "sim-bu-t4-shi",
    family: "bu",
    labelEs: "不 + T4 → bú (SANDHI)",
    hanzi: "不是",
    meaningEs: "no ser / no es",
    syllables: [
      { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
      { hanzi: "是", basePinyin: "shi", lexicalTone: 4 },
    ],
    noteEs: "Regla obligatoria: dos caídas fuertes seguidas se suavizan convirtiendo 不 en T2 ascendente (bú shì).",
  },
  {
    id: "sim-bu-t4-keqi",
    family: "bu",
    labelEs: "不 + T4 → bú kèqi (SANDHI)",
    hanzi: "不客气",
    meaningEs: "de nada",
    syllables: [
      { hanzi: "不", basePinyin: "bu", lexicalTone: 4 },
      { hanzi: "客", basePinyin: "ke", lexicalTone: 4 },
      { hanzi: "气", basePinyin: "qi", lexicalTone: 0 },
    ],
    noteEs: "Como 客 es T4, 不 sube a T2: bú kèqi.",
  },
  // Familia 一 (yī)
  {
    id: "sim-yi-ord",
    family: "yi",
    labelEs: "Ordinal 第一 (sin cambio)",
    hanzi: "第一",
    meaningEs: "primero (1.º)",
    syllables: [
      { hanzi: "第", basePinyin: "di", lexicalTone: 4 },
      { hanzi: "一", basePinyin: "yi", lexicalTone: 1, yiContext: "ordinal" },
    ],
    noteEs: "Al contar o en ordinales (第一), 一 mantiene su Tono 1 alto y plano (yī).",
  },
  {
    id: "sim-yi-t1",
    family: "yi",
    labelEs: "一 + T1 → yì (SANDHI)",
    hanzi: "一天",
    meaningEs: "un día",
    syllables: [
      { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
      { hanzi: "天", basePinyin: "tian", lexicalTone: 1 },
    ],
    noteEs: "Ante T1, T2 o T3, 一 desciende a Tono 4 (yì tiān).",
  },
  {
    id: "sim-yi-t3",
    family: "yi",
    labelEs: "一 + T3 → yì (SANDHI)",
    hanzi: "一起",
    meaningEs: "juntos",
    syllables: [
      { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
      { hanzi: "起", basePinyin: "qi", lexicalTone: 3 },
    ],
    noteEs: "Ante T3, 一 cambia a T4 (yì qǐ) para contrastar con la voz grave de 起.",
  },
  {
    id: "sim-yi-t4",
    family: "yi",
    labelEs: "一 + T4 → yí (SANDHI)",
    hanzi: "一个",
    meaningEs: "un / una",
    syllables: [
      { hanzi: "一", basePinyin: "yi", lexicalTone: 1 },
      { hanzi: "个", basePinyin: "ge", lexicalTone: 4 },
    ],
    noteEs: "Ante T4 (个 gè), 一 sube a Tono 2 (yí gè), igual que 不.",
  },
  // Familia T3 + T3
  {
    id: "sim-t3-nihao",
    family: "t3",
    labelEs: "T3 + T3 → T2 + T3",
    hanzi: "你好",
    meaningEs: "hola",
    syllables: [
      { hanzi: "你", basePinyin: "ni", lexicalTone: 3, prosodicGroup: 0 },
      { hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 0 },
    ],
    noteEs: "Dos tonos 3 consecutivos nunca se dicen bajos juntos: el primero sube a T2 (ní hǎo).",
  },
  {
    id: "sim-t3-wohenhao",
    family: "t3",
    labelEs: "[我][很好] · 3 tonos 3",
    hanzi: "我很好",
    meaningEs: "estoy muy bien",
    syllables: [
      { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 },
      { hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 1 },
      { hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 1 },
    ],
    noteEs: "Por agrupación prosódica [我] + [很好], solo cambia 很 → hén; 我 se pronuncia como medio tono 3 grave [21].",
  },
  {
    id: "sim-t3-woyehenhao",
    family: "t3",
    labelEs: "[我也][很好] · 4 tonos 3",
    hanzi: "我也很好",
    meaningEs: "yo también estoy muy bien",
    syllables: [
      { hanzi: "我", basePinyin: "wo", lexicalTone: 3, prosodicGroup: 0 },
      { hanzi: "也", basePinyin: "ye", lexicalTone: 3, prosodicGroup: 0 },
      { hanzi: "很", basePinyin: "hen", lexicalTone: 3, prosodicGroup: 1 },
      { hanzi: "好", basePinyin: "hao", lexicalTone: 3, prosodicGroup: 1 },
    ],
    noteEs: "Se segmenta en dos pies binarios [我也] + [很好]: wó yě hén hǎo.",
  },
];

interface SandhiSimulatorProps {
  speakerId: string;
  playbackRate: 0.8 | 1 | 1.15;
}

export function SandhiSimulator({ speakerId, playbackRate }: SandhiSimulatorProps) {
  const [family, setFamily] = useState<"bu" | "yi" | "t3">("bu");
  const [selectedId, setSelectedId] = useState<string>("sim-bu-t4-shi");

  const familyPresets = useMemo(
    () => SANDHI_PRESETS.filter((p) => p.family === family),
    [family],
  );

  const preset = useMemo(
    () => SANDHI_PRESETS.find((p) => p.id === selectedId) ?? familyPresets[0]!,
    [familyPresets, selectedId],
  );

  const resolved = useMemo(() => resolveToneSandhi(preset.syllables), [preset]);
  const changed = hasActiveSandhi(resolved);

  const playPreset = (mode: "speech" | "contour_hum") => {
    void audioPlayer.play({
      text: preset.hanzi,
      speakerId,
      syllables: preset.syllables,
      rate: playbackRate,
      mode,
    });
  };

  return (
    <div className="c-study-stage simple-container direction-column gap-16">
      <div className="content-box border-hairline padding-24 gap-16">
        <div>
          <span className="label-small primary-text">EXPLORADOR INTERACTIVO DE REGLAS</span>
          <h2 className="title-large">Simulador de Tone Sandhi en vivo</h2>
          <p className="body-small on-surface-variant-text" style={{ margin: "4px 0 0" }}>
            En mandarín real los tonos cambian según la sílaba vecina. Selecciona una regla y
            compara cómo se escribe en el diccionario frente a cómo suena al hablar.
          </p>
        </div>

        {/* Selector de familia */}
        <div className="simple-container gap-8 flex-wrap" role="group" aria-label="Familia de Tone Sandhi">
          {(
            [
              { id: "bu", label: "Regla de 不 (bù)" },
              { id: "yi", label: "Regla de 一 (yī)" },
              { id: "t3", label: "Cadena de Tono 3 (T3+T3)" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={
                family === tab.id
                  ? "style-7 primary-container on-primary-container-text rounded"
                  : "style-6 rounded"
              }
              onClick={() => {
                setFamily(tab.id);
                const first = SANDHI_PRESETS.find((p) => p.family === tab.id);
                if (first) setSelectedId(first.id);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Combinaciones dentro de la familia */}
        <div className="simple-container gap-8 flex-wrap" role="group" aria-label="Combinaciones de ejemplo">
          {familyPresets.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                preset.id === item.id
                  ? "style-7 primary-container on-primary-container-text rounded"
                  : "style-6 rounded"
              }
              onClick={() => setSelectedId(item.id)}
            >
              <span lang="zh-Hans" style={{ marginInlineEnd: 6 }}>
                {item.hanzi}
              </span>
              · {item.labelEs}
            </button>
          ))}
        </div>

        {/* Visualización léxico -> superficie */}
        <div className="content-box surface-container padding-20 gap-16">
          <div className="simple-container justify-between align-center flex-wrap gap-12">
            <div className="simple-container direction-column gap-4">
              <span className="c-hanzi-xl" lang="zh-Hans">
                {preset.hanzi}
              </span>
              <strong className="title-medium">{preset.meaningEs}</strong>
            </div>

            <div className="simple-container gap-8 flex-wrap">
              <button
                type="button"
                className="style-7 primary-container on-primary-container-text rounded animation-spring-pop"
                onClick={() => playPreset("speech")}
              >
                Escuchar habla natural
              </button>
              <button
                type="button"
                className="style-6 rounded"
                onClick={() => playPreset("contour_hum")}
              >
                Oír contorno F0
              </button>
            </div>
          </div>

          <div className="c-grid-2">
            <div className="content-box border-hairline padding-12 gap-4">
              <span className="label-small on-surface-variant-text">TONO DE DICCIONARIO (LÉXICO)</span>
              <div className="title-large">
                {resolved.map((s, idx) => (
                  <span
                    key={`lex-${idx}`}
                    className={`c-tone-${s.lexicalTone}`}
                    style={{ marginInlineEnd: 8 }}
                  >
                    {s.lexicalPinyin}
                  </span>
                ))}
              </div>
            </div>

            <div className="content-box border-hairline padding-12 gap-4">
              <span className="label-small primary-text">
                {changed ? "HABLA REAL (SANDHI ACTIVO)" : "HABLA REAL (SIN CAMBIO)"}
              </span>
              <div className="title-large">
                {resolved.map((s, idx) => (
                  <span
                    key={`surf-${idx}`}
                    className={`c-tone-${s.surfaceTone}`}
                    style={{
                      marginInlineEnd: 8,
                      textDecoration: s.lexicalTone !== s.surfaceTone ? "underline" : undefined,
                      textUnderlineOffset: 4,
                    }}
                  >
                    {s.surfacePinyin}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <p className="body-medium on-surface-variant-text" style={{ margin: 0 }}>
            {preset.noteEs}
          </p>

          <ToneContourCanvas
            syllables={resolved}
            labelEs={`Contorno tonal real para ${preset.hanzi}`}
          />
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { applyPinyinToneMark, type ToneNumber } from "../../domain/phonology/toneSandhi";
import { audioPlayer } from "../../services/audio/audioPlayer";

interface PinyinCell {
  pinyin: string;
  ipa: string;
  spanishCue: string;
  samples: Record<1 | 2 | 3 | 4, string>;
}

interface PinyinGroup {
  id: string;
  titleEs: string;
  subtitleEs: string;
  cells: readonly PinyinCell[];
}

const PINYIN_SOUNDBOARD_GROUPS: readonly PinyinGroup[] = [
  {
    id: "vot",
    titleEs: "Pares de aspiración (VOT)",
    subtitleEs: "b/d/g sin aire · p/t/k con soplo fuerte de aire",
    cells: [
      { pinyin: "ba", ipa: "[p]", spanishCue: "p suave sin aire", samples: { 1: "八", 2: "拔", 3: "把", 4: "爸" } },
      { pinyin: "pa", ipa: "[pʰ]", spanishCue: "p con soplo", samples: { 1: "趴", 2: "爬", 3: "帕", 4: "怕" } },
      { pinyin: "da", ipa: "[t]", spanishCue: "t suave sin aire", samples: { 1: "搭", 2: "答", 3: "打", 4: "大" } },
      { pinyin: "ta", ipa: "[tʰ]", spanishCue: "t con soplo", samples: { 1: "他", 2: "塔", 3: "塔", 4: "踏" } },
      { pinyin: "ge", ipa: "[kɤ]", spanishCue: "k sin aire + e cerrada", samples: { 1: "哥", 2: "格", 3: "葛", 4: "个" } },
      { pinyin: "ke", ipa: "[kʰɤ]", spanishCue: "k con soplo + e cerrada", samples: { 1: "科", 2: "咳", 3: "可", 4: "客" } },
    ],
  },
  {
    id: "retroflex-palatal",
    titleEs: "Retroflejas vs. Palatales (trampa «ch»)",
    subtitleEs: "zh/ch/sh/r lengua atrás · j/q/x lengua plana + i/ü",
    cells: [
      { pinyin: "zhi", ipa: "[tʂʅ]", spanishCue: "lengua atrás, sin aire", samples: { 1: "知", 2: "直", 3: "纸", 4: "至" } },
      { pinyin: "chi", ipa: "[tʂʰʅ]", spanishCue: "lengua atrás, con aire", samples: { 1: "吃", 2: "迟", 3: "尺", 4: "赤" } },
      { pinyin: "shi", ipa: "[ʂʅ]", spanishCue: "sh hueca atrás", samples: { 1: "师", 2: "十", 3: "始", 4: "是" } },
      { pinyin: "ji", ipa: "[tɕi]", spanishCue: "plana delante, sin aire", samples: { 1: "机", 2: "级", 3: "几", 4: "记" } },
      { pinyin: "qi", ipa: "[tɕʰi]", spanishCue: "plana delante, con aire", samples: { 1: "七", 2: "奇", 3: "起", 4: "气" } },
      { pinyin: "xi", ipa: "[ɕi]", spanishCue: "s/sh aguda con sonrisa", samples: { 1: "西", 2: "习", 3: "洗", 4: "细" } },
    ],
  },
  {
    id: "sibilants-vowels",
    titleEs: "Sibilantes y vocales engañosas",
    subtitleEs: "z/c/s dentales · ü oculta tras j/q/x/y · e [ɤ] · ian [jɛn]",
    cells: [
      { pinyin: "za", ipa: "[ts]", spanishCue: "ts juntas sin aire", samples: { 1: "扎", 2: "杂", 3: "咋", 4: "砸" } },
      { pinyin: "ca", ipa: "[tsʰ]", spanishCue: "ts con soplo de aire", samples: { 1: "擦", 2: "察", 3: "踩", 4: "菜" } },
      { pinyin: "nv", ipa: "[ny]", spanishCue: "labios «u» + lengua «i»", samples: { 1: "女", 2: "女", 3: "女", 4: "女" } },
      { pinyin: "qu", ipa: "[tɕʰy]", spanishCue: "q + ü (sin puntitos)", samples: { 1: "区", 2: "渠", 3: "取", 4: "去" } },
      { pinyin: "tian", ipa: "[tʰjɛn]", spanishCue: "suena «tién», no «tián»", samples: { 1: "天", 2: "田", 3: "舔", 4: "甜" } },
      { pinyin: "hui", ipa: "[xwei]", spanishCue: "«ui» suena «uéi» (como «huéi»)", samples: { 1: "灰", 2: "回", 3: "毁", 4: "会" } },
    ],
  },
];

interface PinyinSoundboardProps {
  speakerId: string;
  playbackRate: number;
}

/**
 * Interactive Pinyin Soundboard targeting Spanish-L1 spelling & articulation traps
 * with live Tone 1–4 selector and instant multi-speaker audio playback.
 */
export function PinyinSoundboard({ speakerId, playbackRate }: PinyinSoundboardProps) {
  const [selectedTone, setSelectedTone] = useState<1 | 2 | 3 | 4>(1);
  const [activeCell, setActiveCell] = useState<PinyinCell | null>(null);

  const playCell = (cell: PinyinCell, tone: 1 | 2 | 3 | 4) => {
    setActiveCell(cell);
    const hanzi = cell.samples[tone];
    void audioPlayer.play({
      text: hanzi,
      speakerId,
      syllables: [{ hanzi, basePinyin: cell.pinyin, lexicalTone: tone as ToneNumber }],
      rate: playbackRate,
    });
  };

  return (
    <div className="content-box border-hairline padding-24 gap-16">
      <div className="simple-container justify-between align-center flex-wrap gap-12">
        <div>
          <span className="label-small primary-text">TABLA INTERACTIVA DE SONIDOS</span>
          <h2 className="title-large">Tabla Pinyin para Hispanohablantes</h2>
          <p className="body-small on-surface-variant-text" style={{ margin: "4px 0 0" }}>
            Elige un tono (T1–T4) y toca cualquier sílaba para escuchar cómo suena sin caer en
            falsos amigos ortográficos del español.
          </p>
        </div>

        <div className="simple-container gap-6 flex-wrap" role="group" aria-label="Seleccionar tono de escucha">
          {([1, 2, 3, 4] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={
                selectedTone === t
                  ? "style-7 primary-container on-primary-container-text rounded"
                  : "style-6 rounded"
              }
              style={{ padding: "5px 12px", fontSize: 13 }}
              onClick={() => setSelectedTone(t)}
            >
              Tono {t}
            </button>
          ))}
        </div>
      </div>

      {activeCell && (
        <div className="content-box surface-container padding-12 gap-4" aria-live="polite">
          <div className="simple-container justify-between align-center flex-wrap gap-8">
            <strong className="title-small">
              <span className={`c-tone-${selectedTone}`} style={{ marginInlineEnd: 8 }}>
                {applyPinyinToneMark(activeCell.pinyin, selectedTone)}
              </span>
              <span lang="zh-Hans" style={{ marginInlineEnd: 8 }}>
                {activeCell.samples[selectedTone]}
              </span>
              <span className="label-small on-surface-variant-text">{activeCell.ipa}</span>
            </strong>
            <span className="body-small on-surface-variant-text">{activeCell.spanishCue}</span>
          </div>
        </div>
      )}

      <div className="simple-container direction-column gap-16">
        {PINYIN_SOUNDBOARD_GROUPS.map((group) => (
          <div key={group.id} className="simple-container direction-column gap-8">
            <div>
              <strong className="title-small">{group.titleEs}</strong>{" "}
              <span className="body-small on-surface-variant-text">— {group.subtitleEs}</span>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(118px, 1fr))",
                gap: 8,
              }}
            >
              {group.cells.map((cell) => {
                const marked = applyPinyinToneMark(cell.pinyin, selectedTone);
                const isActive = activeCell?.pinyin === cell.pinyin;
                return (
                  <button
                    key={cell.pinyin}
                    type="button"
                    className={
                      isActive
                        ? "c-lexeme-tile style-7 primary-container on-primary-container-text rounded"
                        : "c-lexeme-tile style-6 rounded"
                    }
                    onClick={() => playCell(cell, selectedTone)}
                  >
                    <strong className="title-medium">{marked}</strong>
                    <span className="label-small" style={{ opacity: 0.85 }}>
                      {cell.ipa} · <span lang="zh-Hans">{cell.samples[selectedTone]}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

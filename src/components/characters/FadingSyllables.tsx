import { renderSyllableCue, type FadingLevel } from "../../domain/orthography/pinyinFading";
import { resolveToneSandhi, type SyllableInput } from "../../domain/phonology/toneSandhi";

interface FadingSyllablesProps {
  syllables: readonly SyllableInput[];
  fadingLevel: FadingLevel;
  size?: "hero" | "xl" | "md";
  /** Show surface sandhi pinyin or pure lexical */
  showSurfaceSandhi?: boolean;
}

/**
 * Renders Chinese Hanzi coupled with its strict Progressive Fading level (0, 1, or 2):
 * - Level 0: Full diacritic pinyin + accessible tone color
 * - Level 1: Tone contour symbol ONLY (zero Latin characters!)
 * - Level 2: Pure Hanzi (no visual crutch)
 */
export function FadingSyllables({
  syllables,
  fadingLevel,
  size = "hero",
  showSurfaceSandhi = true,
}: FadingSyllablesProps) {
  const resolved = resolveToneSandhi(syllables);
  const hanziClass =
    size === "hero" ? "c-hanzi-hero" : size === "xl" ? "c-hanzi-xl" : "c-hanzi-md";

  return (
    <div className="c-syllable-row" lang="zh-Hans">
      {resolved.map((syl, idx) => {
        const cue = renderSyllableCue(syl, fadingLevel, showSurfaceSandhi);
        const toneClass = `c-tone-${cue.surfaceTone}`;

        return (
          <span key={`${syl.hanzi}-${idx}`} className="c-syllable-unit">
            {fadingLevel < 2 && (
              <span
                className={`c-pinyin-cue ${toneClass} ${fadingLevel === 1 ? "c-pinyin-cue--tone-only" : ""}`}
                aria-label={
                  fadingLevel === 1
                    ? `Tono ${cue.surfaceTone === 0 ? "neutro" : cue.surfaceTone}`
                    : cue.displayText
                }
              >
                {cue.displayText}
              </span>
            )}
            <span className={hanziClass}>{syl.hanzi}</span>
          </span>
        );
      })}
    </div>
  );
}

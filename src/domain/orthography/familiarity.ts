import type { ComponentEntry, LexemeEntry } from "../../data/schemas";
import type { SrsCardRecord } from "../srs/scheduler";

export type FamiliarityTier = "unseen" | "learning" | "shaky" | "solid";

/**
 * Classifies an item's live familiarity directly from FSRS-6 card traces.
 * Drives Lemma-inspired subtle familiarity underlines inside Dialogues & Quick Practice.
 */
export function getItemFamiliarity(
  itemId: string | undefined,
  cards: readonly SrsCardRecord[],
): FamiliarityTier {
  if (!itemId) return "unseen";
  const matching = cards.filter((c) => c.itemId === itemId);
  if (matching.length === 0) return "unseen";

  const studied = matching.filter((c) => c.reps > 0);
  if (studied.length === 0) return "unseen";

  const hasRecentLapse = studied.some(
    (c) => c.lastRating === 1 || (c.lapses > 0 && c.stability < 2),
  );
  if (hasRecentLapse) return "shaky";

  const maxStability = Math.max(...studied.map((c) => c.stability));
  const maxFading = Math.max(...studied.map((c) => c.fadingLevel));
  if (maxStability >= 5 || maxFading >= 2) return "solid";

  return "learning";
}

export function getFamiliarityLabelEs(tier: FamiliarityTier): string {
  switch (tier) {
    case "unseen":
      return "Nuevo";
    case "shaky":
      return "Frágil (reforzar)";
    case "learning":
      return "En aprendizaje";
    case "solid":
      return "Consolidado";
  }
}

export type HanziFormationType =
  | "pictogram"
  | "ideogram"
  | "associative"
  | "phonosemantic";

const IDEOGRAM_COMPONENT_IDS = new Set(["comp-shi-ten", "comp-xiao", "comp-da"]);

/**
 * Traditional Chinese character formation classification (Six Writings / 六书 subset)
 * highlighted in Lemma's open Hanzi course, mapped deterministically to our curriculum.
 */
export function classifyComponentFormation(comp: ComponentEntry): {
  type: HanziFormationType;
  labelEs: string;
} {
  if (IDEOGRAM_COMPONENT_IDS.has(comp.id)) {
    return { type: "ideogram", labelEs: "Ideograma base" };
  }
  return { type: "pictogram", labelEs: "Pictograma base" };
}

export function classifyLexemeFormation(lex: LexemeEntry): {
  type: HanziFormationType;
  labelEs: string;
} {
  if (lex.components.some((c) => c.role === "phonetic")) {
    return { type: "phonosemantic", labelEs: "Compuesto fono-semántico" };
  }
  if (lex.components.length >= 2) {
    return { type: "associative", labelEs: "Compuesto asociativo" };
  }
  if (lex.hanzi.length === 1 && lex.literalEs.toLowerCase().includes("base")) {
    return { type: "pictogram", labelEs: "Carácter pictográfico" };
  }
  return { type: "associative", labelEs: "Estructura compuesta" };
}

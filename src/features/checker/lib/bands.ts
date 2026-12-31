import { type Band, type Sentence } from "./types";

/**
 * Cut-offs on the model's probability. On our own check (docs/detection.md),
 * 0.75 flagged 4% of human texts and caught 68% of AI texts.
 */
const AI_FROM = 0.75;
const HUMAN_BELOW = 0.25;

export function bandOf(score: number): Band {
  if (score >= AI_FROM) return "ai";
  if (score < HUMAN_BELOW) return "human";
  return "unclear";
}

export const bandLabels: Record<Band, string> = {
  ai: "Likely AI",
  unclear: "Can't tell",
  human: "Likely human",
};

/** Whole percentages of the text in each band, by length. They sum to 100. */
export function bandShares(sentences: Sentence[]): Record<Band, number> {
  const totals: Record<Band, number> = { ai: 0, unclear: 0, human: 0 };
  for (const { band, start, end } of sentences) totals[band] += end - start;
  const all = totals.ai + totals.unclear + totals.human;
  if (all === 0) return { ai: 0, unclear: 0, human: 0 };

  const ai = Math.round((totals.ai / all) * 100);
  const unclear = Math.min(100 - ai, Math.round((totals.unclear / all) * 100));
  return { ai, unclear, human: 100 - ai - unclear };
}

/** Rounds to a whole percentage, but never up into the next band. */
export function toPercent(score: number): number {
  const percent = Math.round(score * 100);
  for (const limit of [HUMAN_BELOW, AI_FROM]) {
    if (score < limit && percent >= limit * 100) return limit * 100 - 1;
  }
  return percent;
}

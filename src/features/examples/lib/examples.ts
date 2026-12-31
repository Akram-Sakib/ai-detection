import { samples } from "@features/checker/lib/samples";
import { textTypeIds } from "@features/checker/lib/text-types";
import { type TextType } from "@features/checker/lib/types";

export type Example = {
  type: TextType;
  title: string;
  source: string;
  href?: string;
  licence?: string;
  /** What the current model gives this text (0-1). */
  score: number;
  text: string;
};

const aiScores: Record<TextType, { plain: number; edited: number }> = {
  email: { plain: 0.927, edited: 0.064 },
  "cover-letter": { plain: 0.927, edited: 0.038 },
  "research-paper": { plain: 0.923, edited: 0.031 },
  article: { plain: 0.923, edited: 0.031 },
};

export const aiTexts: Example[] = textTypeIds.flatMap((type) => [
  {
    type,
    title: "Ordinary AI draft",
    source: "Written by AI for this site",
    score: aiScores[type].plain,
    text: samples[type].plain,
  },
  {
    type,
    title: "AI draft that followed writing rules",
    source: "Written by AI for this site, with the skill from the guide",
    score: aiScores[type].edited,
    text: samples[type].edited,
  },
]);

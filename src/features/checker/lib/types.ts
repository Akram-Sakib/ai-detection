export type TextType = "email" | "cover-letter" | "research-paper" | "article";

export type Band = "ai" | "unclear" | "human";

/** A half-open range of characters in the checked text. */
export type Range = { start: number; end: number };

export type Sentence = Range & {
  /** Model probability (0-1) for the passage this sentence sits in. */
  score: number;
  band: Band;
};

export type SignalId =
  | "stock-phrases"
  | "even-sentences"
  | "em-dashes"
  | "triads"
  | "contrast-frames"
  | "repeated-openers"
  | "placeholders"
  | "vague-sources"
  | "generic-claims";

export type Signal = {
  id: SignalId;
  title: string;
  detail: string;
  tip: string;
  matches: Range[];
};

export type Report = {
  /** Model probability (0-1) for the whole text. */
  score: number;
  band: Band;
  words: number;
  sentences: Sentence[];
  signals: Signal[];
};

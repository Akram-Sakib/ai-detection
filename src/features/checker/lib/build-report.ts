import { bandOf } from "./bands";
import { countWords, type PassagePlan } from "./segment";
import { findSignals } from "./signals";
import { type Range, type Report, type TextType } from "./types";

type Scores = {
  /** One probability per chunk of the whole text. */
  chunks: number[];
  /** One probability per passage. */
  passages: number[];
};

export function buildReport(
  text: string,
  type: TextType,
  sentences: Range[],
  chunks: Range[],
  { passageOf }: PassagePlan,
  scores: Scores,
): Report {
  let weighted = 0;
  let total = 0;
  chunks.forEach(({ start, end }, i) => {
    const words = countWords(text.slice(start, end));
    weighted += (scores.chunks[i] ?? 0) * words;
    total += words;
  });
  const score = total === 0 ? 0 : weighted / total;

  return {
    score,
    band: bandOf(score),
    words: countWords(text),
    sentences: sentences.map((sentence, i) => {
      const value = scores.passages[passageOf[i] ?? 0] ?? 0;
      return { ...sentence, score: value, band: bandOf(value) };
    }),
    signals: findSignals(text, type),
  };
}

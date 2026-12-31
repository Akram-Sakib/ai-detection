import { type Range } from "./types";

const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });

/** Full stops that do not end a sentence. */
const ABBREVIATION =
  /(?:^|[\s(])(?:Mr|Mrs|Ms|Dr|Prof|St|vs|etc|al|e\.g|i\.e|Fig|No|pp?)\.\s*$/;

export function countWords(text: string): number {
  return text.match(/[\p{L}\p{N}]+(?:['’.-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

/** A line this long that stops mid-sentence was broken to fit a page width. */
const WRAPPED_LINE = 60;

/** Whether the text up to `end` stops at a line break inside a sentence. */
function isWrapped(text: string, end: number): boolean {
  if (text[end - 1] !== "\n") return false;
  const line = text.slice(text.lastIndexOf("\n", end - 2) + 1, end).trimEnd();
  if (line === "" || /[.!?:;…]["'”’)\]]*$/.test(line)) return false;
  const next = text.slice(end, end + 1);
  return (
    /\p{Ll}/u.test(next) ||
    (line.length >= WRAPPED_LINE && /[\p{L}\p{N}("“]/u.test(next))
  );
}

/** Sentences as trimmed ranges, so the text can be rebuilt around them. */
export function splitSentences(text: string): Range[] {
  const ranges: Range[] = [];
  let openStart: number | null = null;

  for (const { segment, index } of segmenter.segment(text)) {
    const start: number = openStart ?? index;
    const end = index + segment.length;
    const joined = text.slice(start, end);
    if (
      isWrapped(text, end) ||
      (ABBREVIATION.test(joined) && !/\n\s*$/.test(joined))
    ) {
      openStart = start;
      continue;
    }
    openStart = null;
    pushTrimmed(ranges, text, start, end);
  }
  if (openStart !== null) pushTrimmed(ranges, text, openStart, text.length);
  return ranges;
}

function pushTrimmed(
  ranges: Range[],
  text: string,
  start: number,
  end: number,
) {
  const raw = text.slice(start, end);
  const body = raw.trim();
  if (countWords(body) === 0) return;
  const from = start + raw.indexOf(body);
  ranges.push({ start: from, end: from + body.length });
}

/** The model reads 512 tokens at a time; about 330 English words fit safely. */
const CHUNK_WORDS = 330;

/** Splits a text into even chunks on sentence borders. */
export function planChunks(text: string, sentences: Range[]): Range[] {
  const counts = sentences.map((s) => countWords(text.slice(s.start, s.end)));
  const total = counts.reduce((sum, count) => sum + count, 0);
  const target = total / Math.max(1, Math.ceil(total / CHUNK_WORDS));

  const chunks: Range[] = [];
  let words = 0;
  let current: Range | null = null;
  sentences.forEach((sentence, i) => {
    current = { start: current?.start ?? sentence.start, end: sentence.end };
    words += counts[i] ?? 0;
    if (words >= target * (chunks.length + 1) - 0.5) {
      chunks.push(current);
      current = null;
    }
  });
  if (current) chunks.push(current);
  return chunks;
}

const PASSAGE_SENTENCES = 3;
const PASSAGE_WORDS = 40;
/** Past this many sentences neighbours share a passage, to keep checks quick. */
const SLIDING_LIMIT = 45;

export type PassagePlan = {
  passages: Range[];
  /** For each sentence, the index of the passage that scores it. */
  passageOf: number[];
};

/**
 * One sentence is too little for the model to judge, so each one is scored
 * together with its neighbours.
 */
export function planPassages(text: string, sentences: Range[]): PassagePlan {
  const step = sentences.length > SLIDING_LIMIT ? PASSAGE_SENTENCES : 1;
  const passages: Range[] = [];
  const passageOf: number[] = [];

  for (let i = 0; i < sentences.length; i += step) {
    let first = i;
    let last = Math.min(i + step, sentences.length) - 1;
    const range = () => ({
      start: sentences[first]!.start,
      end: sentences[last]!.end,
    });
    const tooShort = () => {
      const { start, end } = range();
      return (
        last - first + 1 < PASSAGE_SENTENCES ||
        countWords(text.slice(start, end)) < PASSAGE_WORDS
      );
    };
    while (tooShort() && (first > 0 || last < sentences.length - 1)) {
      if (first > 0) first -= 1;
      if (last < sentences.length - 1) last += 1;
    }
    for (let j = i; j < Math.min(i + step, sentences.length); j += 1) {
      passageOf[j] = passages.length;
    }
    passages.push(range());
  }
  return { passages, passageOf };
}

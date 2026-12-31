import { countWords, splitSentences } from "./segment";
import { type Range, type Signal, type TextType } from "./types";

/**
 * Writing habits that are common in AI drafts. They explain what a reader may
 * notice; they never change the model's score, because people use them too.
 */
const STOCK_PHRASES = [
  "delve",
  "delves",
  "delving",
  "tapestry",
  "testament to",
  "pivotal",
  "crucial",
  "seamless",
  "seamlessly",
  "leverage",
  "leveraging",
  "foster",
  "fosters",
  "fostering",
  "underscore",
  "underscores",
  "robust",
  "moreover",
  "furthermore",
  "additionally",
  "landscape",
  "game-changer",
  "unlock the full potential",
  "pave the way",
  "paves the way",
  "in conclusion",
  "it is important to note",
  "it's important to note",
  "it is worth noting",
  "plays a crucial role",
  "plays a vital role",
  "in the realm of",
  "ever-evolving",
  "fast-paced",
  "cutting-edge",
  "when it comes to",
  "a wide range of",
  "navigate the complexities",
  "increasingly",
];

const PHRASES_BY_TYPE: Record<TextType, string[]> = {
  email: [
    "i hope this email finds you well",
    "i hope this message finds you well",
    "please do not hesitate to",
    "i am writing to kindly",
    "greatly appreciate your understanding",
    "any inconvenience this may cause",
    "at your earliest convenience",
  ],
  "cover-letter": [
    "i am excited to apply",
    "i am writing to express my interest",
    "genuine passion for",
    "valuable addition to",
    "dynamic team",
    "proven track record",
    "keen attention to detail",
    "align with your",
    "aligns perfectly",
    "unwavering commitment",
    "i would welcome the opportunity",
  ],
  "research-paper": [
    "this study aims to",
    "address this gap",
    "valuable insights",
    "remains a subject of",
    "significant challenges",
    "rapid advancement of",
    "ongoing discourse",
    "should be interpreted with caution",
  ],
  article: [
    "in today's",
    "in this article",
    "more than just a",
    "one of the most significant",
    "whether it's",
    "transforming the way",
    "has emerged as",
    "let's dive in",
    "at the end of the day",
  ],
};

const GENERIC_CLAIMS =
  /\b(?:strong background in|excellent communication skills|passionate about|team player|fast learner|hard[- ]working|results[- ]driven|detail[- ]oriented|problem[- ]solving (?:abilities|skills)|exceptional service)\b/gi;

const VAGUE_SOURCES =
  /\b(?:studies (?:show|have shown|suggest)|research (?:shows|suggests|has shown)|experts (?:say|agree|believe)|it is (?:widely|generally) (?:known|accepted|believed)|many (?:people|researchers|experts) (?:say|believe|argue))\b/gi;

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function phrasePattern(phrases: string[]): RegExp {
  const body = [...phrases]
    .sort((a, b) => b.length - a.length)
    .map((phrase) =>
      escape(phrase).replaceAll("'", "['’]").replaceAll(" ", "\\s+"),
    )
    .join("|");
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${body})(?![\\p{L}\\p{N}])`, "giu");
}

function find(text: string, pattern: RegExp): Range[] {
  return Array.from(text.matchAll(pattern), (match) => ({
    start: match.index,
    end: match.index + match[0].length,
  }));
}

const times = (count: number) =>
  count === 1 ? "once" : count === 2 ? "twice" : `${count} times`;

export function findSignals(text: string, type: TextType): Signal[] {
  const words = countWords(text);
  const sentences = splitSentences(text);
  const per200 = (count: number) => (count / Math.max(words, 200)) * 200;
  const signals: Signal[] = [];

  const phrases = find(
    text,
    phrasePattern([...STOCK_PHRASES, ...PHRASES_BY_TYPE[type]]),
  );
  if (per200(phrases.length) >= 2) {
    signals.push({
      id: "stock-phrases",
      title: "Stock phrases",
      detail: `${phrases.length} phrases that AI drafts lean on.`,
      tip: "Cut them, or say the specific thing they stand in for.",
      matches: phrases,
    });
  }

  const placeholders = find(
    text,
    /\[(?:your|insert|company|name|date|position|recipient|hiring)[^\]\n]{0,40}\]/gi,
  );
  if (placeholders.length > 0) {
    signals.push({
      id: "placeholders",
      title: "Unfilled placeholders",
      detail: `A template slot is still there ${times(placeholders.length)}.`,
      tip: "Fill in the real name, date or company.",
      matches: placeholders,
    });
  }

  const spread = sentenceSpread(text, sentences);
  if (spread !== null && spread < 0.38) {
    signals.push({
      id: "even-sentences",
      title: "Even sentence length",
      detail: "Most sentences are close to the same length.",
      tip: "Let short points be short. Split or join where the meaning asks for it.",
      matches: [],
    });
  }

  const triads = find(
    text,
    /[\p{L}'’-]+(?:\s[\p{L}'’-]+){0,3},\s[\p{L}'’-]+(?:\s[\p{L}'’-]+){0,3},\sand\s[\p{L}'’-]+/gu,
  );
  if (triads.length >= 2 && per200(triads.length) >= 1.5) {
    signals.push({
      id: "triads",
      title: "Lists of three",
      detail: `Things come in threes ${times(triads.length)}.`,
      tip: "Keep the items that matter, even if that leaves one or two.",
      matches: triads,
    });
  }

  const contrasts = find(
    text,
    /\b(?:is|are|was|were)?\s?not (?:just|only|merely|simply) [^.!?\n]{2,70}?(?:,| but| —)|\bmore than just\b/gi,
  );
  if (contrasts.length > 0) {
    signals.push({
      id: "contrast-frames",
      title: "“Not just X, but Y”",
      detail: `This contrast frame appears ${times(contrasts.length)}.`,
      tip: "State the second half on its own.",
      matches: contrasts,
    });
  }

  const dashes = find(text, /—/g);
  if (dashes.length >= 2 && per200(dashes.length) >= 1.5) {
    signals.push({
      id: "em-dashes",
      title: "Many em dashes",
      detail: `${dashes.length} em dashes in ${words} words.`,
      tip: "Use a full stop, comma or brackets for most of them.",
      matches: dashes,
    });
  }

  const openers = repeatedOpeners(text, sentences);
  if (openers) signals.push(openers);

  if (type === "cover-letter") {
    const claims = find(text, GENERIC_CLAIMS);
    if (claims.length > 0) {
      signals.push({
        id: "generic-claims",
        title: "Claims without evidence",
        detail: `${claims.length === 1 ? "One claim" : `${claims.length} claims`} any applicant could make.`,
        tip: "Swap each one for something you did and what came of it.",
        matches: claims,
      });
    }
  }

  if (type === "research-paper" || type === "article") {
    const vague = find(text, VAGUE_SOURCES);
    if (vague.length > 0) {
      signals.push({
        id: "vague-sources",
        title: "Unnamed sources",
        detail: `“Studies show” or similar appears ${times(vague.length)}.`,
        tip: "Name the study and link or cite it.",
        matches: vague,
      });
    }
  }

  return signals;
}

/** Standard deviation of sentence length over its mean; null if too short. */
function sentenceSpread(text: string, sentences: Range[]): number | null {
  const lengths = sentences
    .map(({ start, end }) => countWords(text.slice(start, end)))
    // Greetings, sign-offs and headings say nothing about rhythm.
    .filter((length) => length >= 5);
  if (lengths.length < 6) return null;
  const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  const variance =
    lengths.reduce((sum, length) => sum + (length - mean) ** 2, 0) /
    lengths.length;
  return Math.sqrt(variance) / mean;
}

function repeatedOpeners(text: string, sentences: Range[]): Signal | null {
  if (sentences.length < 6) return null;
  const byWord = new Map<string, Range[]>();
  for (const { start, end } of sentences) {
    const word = /^[\p{L}'’]+/u.exec(text.slice(start, end))?.[0];
    if (!word) continue;
    const key = word.toLowerCase();
    byWord.set(key, [
      ...(byWord.get(key) ?? []),
      { start, end: start + word.length },
    ]);
  }
  const [word, matches] = [...byWord].sort(
    (a, b) => b[1].length - a[1].length,
  )[0] ?? ["", []];
  if (matches.length < 4 || matches.length / sentences.length < 0.35) {
    return null;
  }
  return {
    id: "repeated-openers",
    title: "Same sentence opening",
    detail: `${matches.length} of ${sentences.length} sentences start with “${word === "i" ? "I" : word}”.`,
    tip: "Open some of them with the time, the place or the object instead.",
    matches,
  };
}

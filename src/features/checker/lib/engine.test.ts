import { describe, expect, it } from "vitest";

import { bandOf, bandShares } from "./bands";
import { buildReport } from "./build-report";
import { samples } from "./samples";
import {
  countWords,
  planChunks,
  planPassages,
  splitSentences,
} from "./segment";
import { findSignals } from "./signals";
import { textTypeIds } from "./text-types";
import { whyNotCheckable } from "./validate";

const slices = (text: string) =>
  splitSentences(text).map(({ start, end }) => text.slice(start, end));

describe("splitSentences", () => {
  it("keeps abbreviations inside their sentence", () => {
    expect(slices("Ask Dr. Khan first. Liang et al. (2023) agree.")).toEqual([
      "Ask Dr. Khan first.",
      "Liang et al. (2023) agree.",
    ]);
  });

  it("treats lines as separate and drops empty ones", () => {
    expect(slices("Hi Sam,\n\nIs it done?\n---\nThanks")).toEqual([
      "Hi Sam,",
      "Is it done?",
      "Thanks",
    ]);
  });

  it("keeps a text that ends on an abbreviation", () => {
    expect(slices("Bring pens, paper, etc.")).toEqual([
      "Bring pens, paper, etc.",
    ]);
  });
});

describe("planChunks", () => {
  it("covers a long text with chunks the model can read", () => {
    const text = "This is a sentence of exactly eight words. ".repeat(150);
    const sentences = splitSentences(text);
    const chunks = planChunks(text, sentences);
    expect(chunks).toHaveLength(4);
    expect(chunks[0]!.start).toBe(sentences[0]!.start);
    expect(chunks.at(-1)!.end).toBe(sentences.at(-1)!.end);
    for (const { start, end } of chunks) {
      expect(countWords(text.slice(start, end))).toBeLessThanOrEqual(340);
    }
  });

  it("keeps a short text whole", () => {
    const text = samples.email.plain;
    expect(planChunks(text, splitSentences(text))).toHaveLength(1);
  });
});

describe("planPassages", () => {
  it.each([10, 47, 100])("gives each of %i sentences a passage", (count) => {
    const text = "We met on Monday and agreed the plan. ".repeat(count);
    const sentences = splitSentences(text);
    const { passages, passageOf } = planPassages(text, sentences);
    expect(passageOf).toHaveLength(count);
    sentences.forEach((sentence, i) => {
      const passage = passages[passageOf[i]!]!;
      expect(passage.start).toBeLessThanOrEqual(sentence.start);
      expect(passage.end).toBeGreaterThanOrEqual(sentence.end);
      expect(
        countWords(text.slice(passage.start, passage.end)),
      ).toBeGreaterThanOrEqual(40);
    });
  });
});

describe("findSignals", () => {
  it.each(textTypeIds)("finds more in the plain AI %s sample", (type) => {
    const plain = findSignals(samples[type].plain, type);
    const edited = findSignals(samples[type].edited, type);
    expect(plain.length).toBeGreaterThan(edited.length);
    expect(plain.map((signal) => signal.id)).toContain("stock-phrases");
  });

  it("points at the exact words", () => {
    const text = samples["cover-letter"].plain;
    const claims = findSignals(text, "cover-letter").find(
      (signal) => signal.id === "generic-claims",
    );
    const words = claims?.matches.map((m) => text.slice(m.start, m.end));
    expect(words).toContain("excellent communication skills");
  });

  it("does not match inside longer words", () => {
    const found = findSignals("Fosterling robustness. ".repeat(30), "article");
    expect(found.map((signal) => signal.id)).not.toContain("stock-phrases");
  });
});

describe("buildReport", () => {
  it("weights the score by length and bands every sentence", () => {
    const text = `${"One two three four. ".repeat(3)}Five six seven.`;
    const sentences = splitSentences(text);
    const report = buildReport(
      text,
      "article",
      sentences,
      [
        { start: 0, end: sentences[2]!.end },
        { start: sentences[3]!.start, end: text.length },
      ],
      { passages: [], passageOf: [0, 0, 1, 1] },
      { chunks: [1, 0], passages: [0.9, 0.1] },
    );
    expect(report.score).toBeCloseTo(12 / 15);
    expect(report.sentences.map((s) => s.band)).toEqual([
      "ai",
      "ai",
      "human",
      "human",
    ]);
    const shares = bandShares(report.sentences);
    expect(shares.ai + shares.unclear + shares.human).toBe(100);
  });

  it("puts the cut-offs in the right band", () => {
    expect([0.24, 0.25, 0.74, 0.75].map(bandOf)).toEqual([
      "human",
      "unclear",
      "unclear",
      "ai",
    ]);
  });
});

describe("whyNotCheckable", () => {
  it("accepts every sample", () => {
    for (const type of textTypeIds) {
      expect(whyNotCheckable(samples[type].plain)).toBeNull();
      expect(whyNotCheckable(samples[type].edited)).toBeNull();
    }
  });

  it("refuses text that is empty, short, long or not English", () => {
    expect(whyNotCheckable(" ")).toMatch(/Paste/);
    expect(whyNotCheckable("Too short.")).toMatch(/38 more words/);
    expect(whyNotCheckable("the cat sat ".repeat(2000))).toMatch(/6,000/);
    expect(whyNotCheckable("আমি আজকে অফিসে যাব না ".repeat(20))).toMatch(
      /English/,
    );
  });
});

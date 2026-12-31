import { describe, expect, it } from "vitest";

import { bandLabels, bandOf, bandShares, toPercent } from "./bands";
import { buildReport } from "./build-report";
import { readTextFile } from "./read-file";
import { samples } from "./samples";
import {
  countWords,
  planChunks,
  planPassages,
  splitSentences,
} from "./segment";
import { findSignals } from "./signals";
import { textTypeIds } from "./text-types";
import { tokenWindows } from "./token-windows";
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

  it("joins lines that were broken to fit a page width", () => {
    const text =
      "I wanted to say that the meeting we planned for this coming\nweek has moved. The new room belongs to our colleague from\nthe Dhaka office.\n\nThanks,\nBob";
    expect(slices(text)).toEqual([
      "I wanted to say that the meeting we planned for this coming\nweek has moved.",
      "The new room belongs to our colleague from\nthe Dhaka office.",
      "Thanks,",
      "Bob",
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

describe("tokenWindows", () => {
  it("reads every token of a long passage", () => {
    const body = Array.from({ length: 1300 }, (_, i) => i + 10);
    const windows = tokenWindows([1, ...body, 2]);
    expect(windows).toHaveLength(3);
    expect(windows.flatMap((ids) => ids.slice(1, -1))).toEqual(body);
    for (const ids of windows) {
      expect(ids.length).toBeLessThanOrEqual(512);
      expect([ids[0], ids.at(-1)]).toEqual([1, 2]);
    }
  });

  it("leaves a short passage alone", () => {
    expect(tokenWindows([1, 5, 2])).toEqual([[1, 5, 2]]);
  });
});

describe("toPercent", () => {
  it("never shows a number from another band", () => {
    expect([0.2499, 0.25, 0.7499, 0.75, 0.927].map(toPercent)).toEqual([
      24, 25, 74, 75, 93,
    ]);
    expect(bandLabels[bandOf(0.7499)]).toBe("Can't tell");
  });
});

describe("findSignals on wrapped lines", () => {
  it("finds a phrase that a line break splits", () => {
    const text = `I hope this email\nfinds you well. This is crucial. ${"We met. ".repeat(20)}`;
    const found = findSignals(text, "email").find(
      ({ id }) => id === "stock-phrases",
    );
    expect(found?.matches).toHaveLength(2);
  });
});

describe("readTextFile", () => {
  const read = (bytes: number[]) =>
    readTextFile(new File([new Uint8Array(bytes)], "a.txt"));

  it("reads the encodings Windows apps save", async () => {
    expect(await read([0x49, 0x74, 0x92, 0x73])).toBe("It’s");
    expect(await read([0xff, 0xfe, 0x48, 0, 0x69, 0])).toBe("Hi");
    expect(await read([0xef, 0xbb, 0xbf, 0x48, 0x69])).toBe("Hi");
    expect(await read([0x61, 0x0d, 0x0a, 0x62])).toBe("a\nb");
  });
});

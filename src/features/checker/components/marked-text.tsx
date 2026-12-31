"use client";

import { cn } from "cn";
import { type ReactNode } from "react";

import { bandLabels, toPercent } from "../lib/bands";
import { type Range, type Sentence } from "../lib/types";
import { bandMark } from "./band-styles";

/** The checked text with its passages highlighted and, if asked, some words ringed. */
export function MarkedText({
  text,
  sentences,
  matches,
  selected,
  onSelect,
}: {
  text: string;
  sentences: Sentence[];
  matches: Range[];
  selected: number | null;
  onSelect: (index: number | null) => void;
}) {
  const nodes: ReactNode[] = [];
  let cursor = 0;

  sentences.forEach((sentence, index) => {
    if (sentence.start > cursor) {
      nodes.push(text.slice(cursor, sentence.start));
    }
    const toggle = () => onSelect(selected === index ? null : index);
    nodes.push(
      <span
        key={sentence.start}
        role="button"
        tabIndex={0}
        aria-pressed={selected === index}
        title={`${bandLabels[sentence.band]}, ${toPercent(sentence.score)}%`}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          toggle();
        }}
        className={cn(
          "rounded-[3px] box-decoration-clone py-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring",
          bandMark[sentence.band],
          selected === index && "ring-2 ring-foreground/70",
        )}
      >
        {withMatches(text, sentence, matches)}
      </span>,
    );
    cursor = sentence.end;
  });
  nodes.push(text.slice(cursor));

  return (
    <div className="font-serif text-lg leading-loose wrap-break-word whitespace-pre-wrap">
      {nodes}
    </div>
  );
}

function withMatches(text: string, range: Range, matches: Range[]) {
  const parts: ReactNode[] = [];
  let cursor = range.start;
  for (const match of matches) {
    const start = Math.max(match.start, cursor);
    const end = Math.min(match.end, range.end);
    if (start >= end) continue;
    parts.push(
      text.slice(cursor, start),
      <mark
        key={start}
        className="scroll-my-48 rounded-sm bg-foreground px-0.5 text-background no-underline print:bg-transparent print:font-bold print:text-foreground print:outline print:outline-foreground"
      >
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  }
  parts.push(text.slice(cursor, range.end));
  return parts;
}

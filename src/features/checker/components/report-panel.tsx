"use client";

import { CopyButton } from "@shared/components/copy-button";
import { Button } from "@shared/components/ui/button";
import { cn } from "cn";
import { Printer } from "lucide-react";

import { bandLabels, bandShares, toPercent } from "../lib/bands";
import { summarise } from "../lib/summary";
import {
  type Band,
  type Report,
  type SignalId,
  type TextType,
} from "../lib/types";
import { STEADY_WORDS } from "../lib/validate";
import { bandFill, bandText } from "./band-styles";
import { TextStrip } from "./text-strip";

const verdicts: Record<Band, string> = {
  ai: "The model has seen a lot of AI text that reads like this.",
  unclear: "The model leans neither way. Don't draw a conclusion from this.",
  human:
    "The model found little that looks like AI. Well-edited AI text can score this low too.",
};

const bands: Band[] = ["ai", "unclear", "human"];

export function ReportPanel({
  report,
  type,
  activeSignal,
  onSignal,
}: {
  report: Report;
  type: TextType;
  activeSignal: SignalId | null;
  onSignal: (id: SignalId | null) => void;
}) {
  const shares = bandShares(report.sentences);
  return (
    <div className="divide-y">
      <section className="p-4 sm:p-6">
        <h2 className="text-sm font-medium text-muted-foreground">
          AI likelihood
        </h2>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
          <span className="text-6xl font-semibold tracking-tight tabular-nums">
            {toPercent(report.score)}%
          </span>
          <span className={cn("text-lg font-semibold", bandText[report.band])}>
            {bandLabels[report.band]}
          </span>
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {verdicts[report.band]}
        </p>
        {report.words < STEADY_WORDS && (
          <p className="mt-3 rounded-md bg-muted px-3 py-2 text-sm">
            Only {report.words} words. Scores jump around below {STEADY_WORDS}.
          </p>
        )}
      </section>

      <section className="p-4 sm:p-6">
        <h2 className="font-semibold">Passage by passage</h2>
        <TextStrip sentences={report.sentences} className="mt-3 h-6" />
        <dl className="mt-3 space-y-1.5 text-sm">
          {bands.map((band) => (
            <div key={band} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn("size-3 rounded-sm", bandFill[band])}
              />
              <dt>{bandLabels[band]}</dt>
              <dd className="ml-auto font-medium tabular-nums">
                {shares[band]}%
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-sm text-muted-foreground">
          Passages are scored apart from the whole text, so these can disagree
          with the number above.
        </p>
      </section>

      <section className="p-4 sm:p-6">
        <h2 className="font-semibold">Writing patterns</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {report.signals.length > 0
            ? "Habits a reader may notice. They don't change the score."
            : "None of the usual AI writing habits turned up."}
        </p>
        <ul className="mt-3 space-y-4">
          {report.signals.map((signal) => {
            const active = activeSignal === signal.id;
            return (
              <li key={signal.id} className="text-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{signal.title}</p>
                    <p className="text-muted-foreground">{signal.detail}</p>
                  </div>
                  {signal.matches.length > 0 && (
                    <Button
                      variant={active ? "default" : "outline"}
                      size="sm"
                      aria-pressed={active}
                      aria-label={`Show ${signal.title} in the text`}
                      onClick={() => onSignal(active ? null : signal.id)}
                      className="print:hidden"
                    >
                      {active ? "Hide" : "Show"}
                    </Button>
                  )}
                </div>
                <p className="mt-1">{signal.tip}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="flex flex-wrap gap-2 p-4 sm:p-6 print:hidden">
        <CopyButton text={summarise(report, type)} label="Copy report" />
        <Button variant="outline" size="sm" onClick={() => window.print()}>
          <Printer /> Print or save PDF
        </Button>
      </section>
    </div>
  );
}

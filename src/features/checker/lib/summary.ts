import { bandLabels, bandShares, toPercent } from "./bands";
import { textTypes } from "./text-types";
import { type Report, type TextType } from "./types";

/** The report as plain text, for pasting into an email or a doc. */
export function summarise(report: Report, type: TextType): string {
  const shares = bandShares(report.sentences);
  const lines = [
    `AI likelihood: ${toPercent(report.score)}% (${bandLabels[report.band]})`,
    `Text: ${textTypes[type].label}, ${report.words} words`,
    `Passages: ${shares.ai}% likely AI, ${shares.unclear}% can't tell, ${shares.human}% likely human`,
  ];
  if (report.signals.length > 0) {
    lines.push("", "Writing patterns:");
    for (const signal of report.signals) {
      lines.push(`- ${signal.title}: ${signal.detail}`);
    }
  }
  lines.push(
    "",
    "Checked with Tellmark. This is an estimate and does not prove who wrote the text.",
  );
  return lines.join("\n");
}

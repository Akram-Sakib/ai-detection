"use client";

import { bandText } from "@features/checker/components/band-styles";
import { bandLabels, bandOf, toPercent } from "@features/checker/lib/bands";
import { useCheckerStore } from "@features/checker/store/checker-store";
import { CopyButton } from "@shared/components/copy-button";
import { Button } from "@shared/components/ui/button";
import { cn } from "cn";
import { useRouter } from "next/navigation";

import { type Example } from "../lib/examples";

export function ExampleCard({
  example,
  author,
}: {
  example: Example;
  author: "human" | "ai";
}) {
  const { type, title, source, href, licence, score, text } = example;
  const setType = useCheckerStore((state) => state.setType);
  const setText = useCheckerStore((state) => state.setText);
  const router = useRouter();
  const band = bandOf(score);

  const openInChecker = () => {
    setType(type);
    setText(text);
    router.push("/");
  };

  return (
    <li className="rounded-xl border bg-card p-4 sm:p-5">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-0.5 text-sm text-muted-foreground">
        {href ? (
          <a
            href={href}
            className="underline underline-offset-4 hover:text-foreground"
          >
            {source}
          </a>
        ) : (
          source
        )}
        {licence && `, ${licence}`}
      </p>
      <div
        tabIndex={0}
        role="region"
        aria-label={`Text: ${title}`}
        className="mt-4 max-h-56 overflow-y-auto rounded-md bg-muted/60 px-4 py-3 font-serif leading-relaxed whitespace-pre-wrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50 print:max-h-none"
      >
        {text}
      </div>
      <p className="mt-3 text-sm">
        Our checker says{" "}
        <span className={cn("font-semibold", bandText[band])}>
          {toPercent(score)}%, {bandLabels[band]}
        </span>
        {band !== author && band !== "unclear" && ". It gets this one wrong"}.
      </p>
      <div className="mt-4 flex flex-wrap gap-2 print:hidden">
        <CopyButton text={text} label="Copy text" />
        <Button size="sm" onClick={openInChecker}>
          Open in checker
        </Button>
      </div>
    </li>
  );
}

"use client";

import { Button } from "@shared/components/ui/button";

import { type Progress } from "../lib/protocol";

/** Used until the server says how big the model file is. */
const MODEL_BYTES = 77_300_000;

const megabytes = (bytes: number) => Math.round(bytes / 1e6);

function describe(progress: Progress | null) {
  if (progress?.stage === "download") {
    // A compressed response reports a smaller total than the bytes we read.
    const total = Math.max(progress.total, MODEL_BYTES);
    return {
      title: "Downloading the model",
      detail: `${megabytes(progress.loaded)} of ${megabytes(total)} MB. This happens once.`,
      share: Math.min(1, progress.loaded / total),
    };
  }
  if (progress?.stage === "score") {
    return {
      title: "Reading your text",
      detail: `Passage ${progress.done + 1} of ${progress.total}`,
      share: progress.done / progress.total,
    };
  }
  return { title: "Starting the model", detail: "A few seconds.", share: null };
}

export function CheckProgress({
  progress,
  onCancel,
}: {
  progress: Progress | null;
  onCancel: () => void;
}) {
  const { title, detail, share } = describe(progress);
  return (
    <div className="p-4 sm:p-6">
      <p className="font-semibold" role="status">
        {title}
      </p>
      <p className="mt-1 text-sm text-muted-foreground tabular-nums">
        {detail}
      </p>
      <div
        role="progressbar"
        aria-label={title}
        aria-valuenow={share === null ? undefined : Math.round(share * 100)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-4 h-2 overflow-hidden rounded-sm bg-muted"
      >
        <div
          className={
            share === null
              ? "h-full w-full animate-pulse bg-primary/40"
              : "h-full origin-left bg-primary transition-transform duration-200"
          }
          style={share === null ? undefined : { transform: `scaleX(${share})` }}
        />
      </div>
      <Button variant="outline" size="sm" className="mt-6" onClick={onCancel}>
        Cancel
      </Button>
    </div>
  );
}

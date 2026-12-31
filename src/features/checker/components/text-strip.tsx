import { cn } from "cn";

import { type Sentence } from "../lib/types";
import { bandFill } from "./band-styles";

/** The whole text as one bar: a segment per sentence, coloured by its band. */
export function TextStrip({
  sentences,
  className,
}: {
  sentences: Sentence[];
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex h-3 gap-px overflow-hidden rounded-sm", className)}
    >
      {sentences.map(({ start, end, band }) => (
        <span
          key={start}
          style={{ flexGrow: end - start }}
          className={cn("basis-0", bandFill[band])}
        />
      ))}
    </div>
  );
}

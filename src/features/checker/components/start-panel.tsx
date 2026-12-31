import { Button } from "@shared/components/ui/button";

import { samples } from "../lib/samples";
import { textTypes } from "../lib/text-types";
import { type TextType } from "../lib/types";

export function StartPanel({
  type,
  onSample,
}: {
  type: TextType;
  onSample: (text: string) => void;
}) {
  return (
    <div className="space-y-6 p-4 sm:p-6">
      <section>
        <h2 className="font-semibold">Try a sample</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          AI wrote both. The second one followed our writing rules, and it often
          gets past detectors.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSample(samples[type].plain)}
          >
            Plain AI {textTypes[type].label.toLowerCase()}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onSample(samples[type].edited)}
          >
            Harder one
          </Button>
        </div>
      </section>
      <section className="border-t pt-6">
        <h2 className="font-semibold">Your text stays here</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The check runs in this browser. Nothing you paste is uploaded. The
          first check downloads the model, about 95 MB, and keeps it for next
          time.
        </p>
      </section>
    </div>
  );
}

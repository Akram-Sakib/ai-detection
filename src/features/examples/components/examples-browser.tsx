"use client";

import { TypePicker } from "@features/checker/components/type-picker";
import { type TextType } from "@features/checker/lib/types";
import { useState } from "react";

import { aiTexts, type Example } from "../lib/examples";
import { humanTexts } from "../lib/human-texts";
import { ExampleCard } from "./example-card";

export function ExamplesBrowser() {
  const [type, setType] = useState<TextType>("email");
  const ofType = (example: Example) => example.type === type;
  const human = humanTexts.filter(ofType);

  return (
    <>
      <TypePicker value={type} disabled={false} onChange={setType} />
      <div className="mt-6 grid items-start gap-x-6 gap-y-10 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-semibold tracking-tight">
            Written by people
          </h2>
          {type === "cover-letter" && (
            <p className="mt-2 text-sm text-muted-foreground">
              Real cover letters are private, so these come from letter-writing
              books. The language is a century old.
            </p>
          )}
          <ul className="mt-4 space-y-4">
            {human.map((example) => (
              <ExampleCard
                key={example.title}
                example={example}
                author="human"
              />
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold tracking-tight">
            Written by AI
          </h2>
          <ul className="mt-4 space-y-4">
            {aiTexts.filter(ofType).map((example) => (
              <ExampleCard key={example.title} example={example} author="ai" />
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

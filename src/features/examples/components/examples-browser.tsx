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
          {human.length > 0 ? (
            <ul className="mt-4 space-y-4">
              {human.map((example) => (
                <ExampleCard
                  key={example.title}
                  example={example}
                  author="human"
                />
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-xl border bg-card p-5 text-muted-foreground">
              We found no human cover letter that is both free to share and
              surely from before ChatGPT. Try one you wrote before November
              2022.
            </p>
          )}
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

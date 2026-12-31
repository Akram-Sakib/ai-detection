import { whyNotCheckable } from "@features/checker/lib/validate";
import { describe, expect, it } from "vitest";

import { aiTexts } from "./examples";
import { humanTexts } from "./human-texts";

describe("examples", () => {
  it("can all be checked", () => {
    for (const { title, text } of [...humanTexts, ...aiTexts]) {
      expect(whyNotCheckable(text), title).toBeNull();
    }
  });

  it("names a source for every human text", () => {
    expect(humanTexts.every(({ href }) => href?.startsWith("https://"))).toBe(
      true,
    );
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";

import { buildPrompt, promptToCopy, writingTypeIds } from "./prompt";
import { tidy, waitFor, writeDraft } from "./write";

const answer = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status });
const draft = (content: string) =>
  answer(200, { choices: [{ message: { content } }] });

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("buildPrompt", () => {
  it("keeps the person's notes apart from the instructions", () => {
    for (const type of writingTypeIds) {
      const { system, user } = buildPrompt(type, "  Tell Sam I'm late. ");
      expect(user.startsWith("Tell Sam I'm late.\n")).toBe(true);
      expect(system).not.toContain("Sam I'm late");
      expect(promptToCopy(type, user)).toContain("Tell Sam I'm late.");
    }
  });
});

describe("tidy", () => {
  it("removes markdown and em dashes", () => {
    expect(tidy("# Title\n\n\n**Bold** text — here, 9–11.")).toBe(
      "Title\n\nBold text, here, 9-11.",
    );
  });
});

describe("waitFor", () => {
  it("waits only when the service is full", () => {
    expect(waitFor(402, "Retry after 45s, or pay")).toBe(46);
    expect(waitFor(503)).toBe(11);
    expect(waitFor(400, "Bad request")).toBeNull();
  });
});

describe("writeDraft", () => {
  it("tries again after the service was full", async () => {
    vi.useFakeTimers();
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        answer(503, { error: { message: "Retry after 10s" } }),
      )
      .mockResolvedValueOnce(draft("Hi Sam"));
    vi.stubGlobal("fetch", fetch);
    const onWait = vi.fn();
    const result = writeDraft("email", "notes", {
      signal: new AbortController().signal,
      onWait,
    });
    await vi.runAllTimersAsync();
    expect(await result).toBe("Hi Sam");
    expect(onWait.mock.calls.flat()).toEqual([false, true, false]);
  });

  it("says so at once when the day's free drafts are used up", async () => {
    const message = "Free limit reached: 30 replies a day per network.";
    const fetch = vi
      .fn()
      .mockImplementation(async () => answer(402, { error: { message } }));
    vi.stubGlobal("fetch", fetch);
    const result = writeDraft("email", "notes", {
      signal: new AbortController().signal,
      onWait: () => {},
    });
    await expect(result).rejects.toThrow("30 free drafts");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("stops while it waits", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async () => answer(503, {})),
    );
    const controller = new AbortController();
    const result = writeDraft("email", "notes", {
      signal: controller.signal,
      onWait: (waiting) => waiting && setTimeout(() => controller.abort()),
    });
    await expect(result).rejects.toThrow("Cancelled");
  });
});

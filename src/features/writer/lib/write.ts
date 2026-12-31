import { buildPrompt, type WritingType } from "./prompt";

/** Free and without a key: one reply every 45 seconds and 30 a day per network. */
const ENDPOINT = "https://text.pollinations.ai/openai";
const MAX_TRIES = 12;
const MAX_WAIT = 60;

type Reply = {
  choices?: { message?: { content?: string } }[];
  error?: { message?: string };
};

/** True once this network has used all its free replies for the day. */
export function isDailyLimit(message = ""): boolean {
  return /\ba day\b|\bdaily\b/i.test(message);
}

/** Seconds to wait when the service is full, or null for any other answer. */
export function waitFor(status: number, message = ""): number | null {
  if (![402, 429, 502, 503, 504].includes(status)) return null;
  const seconds = Number(/after (\d+)\s?s/i.exec(message)?.[1] ?? 10);
  return Math.min(seconds + 1, MAX_WAIT);
}

/** Removes the marks a model adds although it was told not to. */
export function tidy(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/^#+\s+/gm, "")
    .replace(/(\d)\s?[–—]\s?(\d)/g, "$1-$2")
    .replace(/\s*—\s*/g, ", ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function sleep(seconds: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      reject(new DOMException("Cancelled", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop);
      resolve();
    }, seconds * 1000);
    signal.addEventListener("abort", stop, { once: true });
  });
}

/** Writes a draft, waiting its turn while the free service is full. */
export async function writeDraft(
  type: WritingType,
  request: string,
  { signal, onWait }: { signal: AbortSignal; onWait: (busy: boolean) => void },
): Promise<string> {
  const { system, user } = buildPrompt(type, request);

  for (let tries = 0; tries < MAX_TRIES; tries += 1) {
    signal.throwIfAborted();
    onWait(false);
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai",
        // The service repeats its last answer to the same question and seed.
        seed: Math.floor(Math.random() * 1e9),
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
      signal,
    }).catch((error: unknown) => {
      if (signal.aborted) throw error;
      throw new Error("The writing service can't be reached. Are you online?");
    });
    const reply = (await response.json().catch(() => ({}))) as Reply;
    const draft = tidy(reply.choices?.[0]?.message?.content ?? "");
    if (response.ok && draft) return draft;

    if (isDailyLimit(reply.error?.message)) {
      throw new Error(
        "Your network has used today's 30 free drafts. Copy the prompt into ChatGPT, Claude or Gemini, or come back tomorrow.",
      );
    }
    const seconds = response.ok
      ? 5
      : waitFor(response.status, reply.error?.message);
    if (seconds === null) break;
    onWait(true);
    await sleep(seconds, signal);
  }
  throw new Error(
    "The free writing service isn't answering. Try again later, or copy the prompt into another chatbot.",
  );
}

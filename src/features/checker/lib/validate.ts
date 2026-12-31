import { countWords } from "./segment";

export const MIN_WORDS = 40;
export const STEADY_WORDS = 100;
export const MAX_WORDS = 5000;

const COMMON_ENGLISH = new Set(
  "the of and to a in is it you that was for on are with as i his they be at this have from or had by not but what all were we when your can there an which their if will".split(
    " ",
  ),
);

/** Why a text cannot be checked, or null when it can. */
export function whyNotCheckable(text: string): string | null {
  const words = countWords(text);
  if (words === 0) return "Paste or type a text first.";
  if (words < MIN_WORDS) {
    return `Add ${MIN_WORDS - words} more ${MIN_WORDS - words === 1 ? "word" : "words"}. Under ${MIN_WORDS} words a score means nothing.`;
  }
  if (words > MAX_WORDS) {
    return `This is ${words.toLocaleString("en")} words. Check up to ${MAX_WORDS.toLocaleString("en")} at a time.`;
  }
  const tokens = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const common = tokens.filter((token) => COMMON_ENGLISH.has(token)).length;
  if (common / Math.max(tokens.length, 1) < 0.12) {
    return "This doesn't look like English. The model only learned English text.";
  }
  return null;
}

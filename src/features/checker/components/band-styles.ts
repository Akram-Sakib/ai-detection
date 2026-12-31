import { type Band } from "../lib/types";

export const bandFill: Record<Band, string> = {
  ai: "bg-ai",
  unclear: "bg-unclear",
  human: "bg-human",
};

export const bandText: Record<Band, string> = {
  ai: "text-ai-text",
  unclear: "text-unclear-text",
  human: "text-human-text",
};

/** Marks in the text differ by underline too, not only by colour. */
export const bandMark: Record<Band, string> = {
  ai: "bg-ai-soft underline decoration-ai decoration-2 underline-offset-4",
  unclear:
    "bg-unclear-soft underline decoration-unclear decoration-dotted decoration-2 underline-offset-4",
  human: "",
};

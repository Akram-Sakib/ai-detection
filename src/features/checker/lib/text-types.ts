import { type TextType } from "./types";

export const textTypes: Record<
  TextType,
  { label: string; placeholder: string }
> = {
  email: {
    label: "Email",
    placeholder: "Paste an email, with its greeting and sign-off if you like.",
  },
  "cover-letter": {
    label: "Cover letter",
    placeholder: "Paste a cover letter.",
  },
  "research-paper": {
    label: "Research paper",
    placeholder:
      "Paste an abstract or a section. Leave out the reference list and tables.",
  },
  article: {
    label: "Article",
    placeholder: "Paste a blog post, an essay or a few paragraphs.",
  },
};

export const textTypeIds = Object.keys(textTypes) as TextType[];

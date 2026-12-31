import { samples } from "@features/checker/lib/samples";

export type WritingType = "email" | "cover-letter" | "article";

export const writingTypes: Record<
  WritingType,
  { label: string; piece: string; shape: string; placeholder: string }
> = {
  email: {
    label: "Email",
    piece: "an email",
    shape:
      "Aim for 100 to 160 words in full, unhurried sentences. A subject line, a greeting, the request in the first two sentences, then the details and why they matter, and a plain sign-off.",
    placeholder:
      "To my teacher, Mr. Rahman. I will miss Monday's chemistry lab because my sister is getting married in Sylhet. We leave Saturday night and I'm back on Wednesday. Can I do it with the Thursday group? I've finished the pre-lab sheet, but I'm not sure about question 4. If Thursday is full, I can come on Sunday. From Akram.",
  },
  "cover-letter": {
    label: "Cover letter",
    piece: "a cover letter",
    shape:
      "Aim for 160 to 240 words. Name the job, then spend most of the letter on one or two things the person did and what came of them. Say openly what experience is missing. End with when they can start, if the notes say so.",
    placeholder:
      "Junior web developer at BrightByte, a small agency in Dhaka. Final-year CSE student. I built a bus schedule site with React and TypeScript that about 400 students use. At first the times were wrong after every holiday, so I made a page where the transport office can edit them. No company experience yet. I can start in February. From Akram.",
  },
  article: {
    label: "Essay",
    piece: "an essay",
    shape:
      "Aim for 280 to 380 words, with a short plain title on the first line. Take one side, argue it from everyday situations without claiming they happened to you, and give the best point against it a fair hearing.",
    placeholder:
      "Should schools ban phones in class? I think yes, but students need them for emergencies and to check the bus.",
  },
};

export const writingTypeIds = Object.keys(writingTypes) as WritingType[];

const RULES = `Write in plain, natural English, the way a careful person writes when they are a little busy. Give the piece and nothing else: no notes and no markdown.

- The notes are your only source. Every date, number, skill, event and claim about a person, their work or the employer must be in them. Before you finish, delete any sentence that states a fact the notes do not give. A shorter piece is better than an invented detail.
- Use every fact in the notes, and say how the facts connect.
- Start with the point. No scene-setting and no "I hope this email finds you well".
- Mix very short sentences with long, loose ones. Let paragraphs differ in length. Contractions are fine.
- Prefer a concrete detail to an adjective. Say why something matters to this person.
- Admit a doubt, a drawback or a preference where there is one.
- No em dashes, no semicolons, no lists of three by habit, no "not just X, but Y".
- Never use these words: delve, crucial, pivotal, landscape, leverage, seamless, foster, robust, moreover, furthermore, additionally, passionate, excited, thrilled, valuable, opportunity, ensure.
- Do not close by summing up.`;

/** What the writing model is told. The sample shows it the voice to aim for. */
export function buildPrompt(type: WritingType, request: string) {
  const { piece, shape } = writingTypes[type];
  return {
    system: `${RULES}

Write ${piece}. ${shape}

Here is ${piece} on another subject. Match how plainly it talks and how its sentences run. Do not reuse its facts or phrases.

"""
${samples[type].edited}
"""`,
    user: request.trim(),
  };
}

/** The same instructions as one message, for any other chatbot. */
export function promptToCopy(type: WritingType, request: string): string {
  const { system, user } = buildPrompt(type, request);
  return `${system}\n\nWrite it from these notes:\n\n${user}`;
}

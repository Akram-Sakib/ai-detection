import { samples } from "@features/checker/lib/samples";

export type WritingType = "email" | "cover-letter" | "article";

export const writingTypes: Record<
  WritingType,
  { label: string; piece: string; shape: string; placeholder: string }
> = {
  email: {
    label: "Email",
    piece: "an email",
    shape: `Write 90 to 120 words. Say each fact once and never repeat the request.
- A plain subject line and a greeting.
- Paragraph 1: what the writer will miss, need or want, and why, in two sentences.
- Paragraph 2: the rest of the notes, in three or four sentences.
- Paragraph 3: the question itself, and which answer the writer would prefer, in one or two sentences.
- The name on its own line. No thanks in advance and no "please let me know".`,
    placeholder:
      "To my teacher, Mr. Rahman. I will miss Monday's chemistry lab because my sister is getting married in Sylhet. We leave Saturday night and I'm back on Wednesday. Can I do it with the Thursday group? I've finished the pre-lab sheet, but I'm not sure about question 4. If Thursday is full, I can come on Sunday. From Akram.",
  },
  "cover-letter": {
    label: "Cover letter",
    piece: "a cover letter",
    shape: `Write 180 to 240 words. Open with "Dear Hiring Manager," unless the notes give a name.
- Paragraph 1: name the job, then go straight to what the person did, with its numbers and names. No sentence about what draws them to the job or what they enjoy.
- Paragraph 2, the longest, five or six sentences: what the person did, the problem they met, what they changed, and what they took from it.
- Paragraph 3: what experience is missing, said openly, and how what they did still helps here.
- Paragraph 4: when they can start, only if the notes say so. Do not say when they are free to talk.
- "Yours sincerely," and the name.`,
    placeholder:
      "Junior web developer at BrightByte, a small agency in Dhaka. Final-year CSE student. I built a bus schedule site with React and TypeScript that about 400 students use. At first the times were wrong after every holiday, so I made a page where the transport office can edit them. No company experience yet. I can start in February. From Akram.",
  },
  article: {
    label: "Essay",
    piece: "an essay",
    shape: `Write 280 to 380 words, with a short plain title on the first line.
- Hold the opinion in the notes from start to finish.
- Five paragraphs of different lengths. Paragraph 1 states the opinion straight away.
- Argue from everyday situations anyone would know. Never write "I have seen" or tell a personal story, and quote no studies.
- Give the best point against the opinion its own paragraph, then answer it.
- End on a concrete detail or a practical rule.`,
    placeholder:
      "Should schools ban phones in class? I think yes, but students need them for emergencies and to check the bus.",
  },
};

export const writingTypeIds = Object.keys(writingTypes) as WritingType[];

const RULES = `Write in plain, natural English, the way a careful person writes when they are a little busy. Give the piece and nothing else: no notes and no markdown.

- The notes are your only source. Every date, number, skill, event and claim about a person, their work or the employer must be in them.
- Use every fact in the notes. Reach the length by explaining them: how they connect, why they matter to the reader, what you would prefer and what you are unsure about. Do not just join the notes together.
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

Here is ${piece} on another subject. Match how plainly it talks and how its sentences run. Do not reuse its facts or phrases.

"""
${samples[type].edited}
"""`,
    user: `${request.trim()}

---
Those were the notes. Now write ${piece} from them. ${shape}`,
  };
}

/** The same instructions as one message, for any other chatbot. */
export function promptToCopy(type: WritingType, request: string): string {
  const { system, user } = buildPrompt(type, request);
  return `${system}\n\nThe notes:\n\n${user}`;
}

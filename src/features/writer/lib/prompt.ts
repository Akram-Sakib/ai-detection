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
- First line: "Subject:" and a plain subject. Then a greeting with the reader's name.
- Paragraph 1: what the writer will miss, need or want, and why, in two sentences.
- Paragraph 2: the rest of the notes, in three or four sentences.
- Paragraph 3: the question itself, and which answer the writer would prefer, in one or two sentences.
- The name on its own line. No thanks in advance and no "please let me know".`,
    placeholder:
      "To my teacher, Mr. Rahman. I will miss Monday's chemistry lab because my sister is getting married in Sylhet. We leave Saturday night and I'm back on Wednesday. Can I do it with the Thursday group? I've finished the pre-lab sheet, but I'm not sure about question 4. If Thursday is full, I can come on Sunday, but Sunday I have a maths test at 11 so it has to be after that. Rafi said he can share his Monday readings if I need them for the report. From Akram.",
  },
  "cover-letter": {
    label: "Cover letter",
    piece: "a cover letter",
    shape: `Write 120 to 190 words. Open with "Dear Hiring Manager," unless the notes give a name.
- Paragraph 1: the job, and straight to the work in the notes that fits it, with its numbers and names. Say nothing about the job ad unless the notes do.
- Paragraph 2, the longest: what went wrong, what the writer did about it and what happened then, in the order it happened.
- Paragraph 3: what experience is missing, said once and plainly, and when they can start.
- The name on its own line.`,
    placeholder:
      "Junior web developer at BrightByte. Final-year CSE student, no company job yet. Made a bus schedule site for my campus in React and TypeScript, about 400 students use it. The PDF from the transport office was always out of date and I missed the 5:10 bus twice, that's why I started. After Eid all the times were wrong and people messaged me at night. So I made a small page where Mr. Kabir from transport changes the times himself. He called me the first week because he deleted Route 3 by mistake, so I added an undo button. Can start in February. Akram.",
  },
  article: {
    label: "Essay",
    piece: "an essay",
    shape: `Write 220 to 330 words, with a short plain title on the first line.
- Hold the opinion in the notes from start to finish, and state it straight away.
- Give each point in the notes its own paragraph, with its example. Paragraphs differ in length.
- Give the point against the opinion its own paragraph, then the answer from the notes.
- End on the last practical detail in the notes. No studies, and no stories the notes do not tell.`,
    placeholder:
      "Should schools ban phones in class? Yes, in class but not in school. In my college we had 60 students in one room and if one phone buzzed in the back row, ten people turned around. Sir stopped teaching to look for it, five minutes gone. Against: my friend Nadia's bus is often late and her mother gets worried, she needs the phone at 2 pm. But the class ends at 1:50, so she can call then. For an emergency the office has a phone. Taking phones for a week is too harsh, some teachers do it and parents get angry. Better: a box by the door, take it back when the bell rings. The box needs numbers on it or there's a crowd at the end.",
  },
};

export const writingTypeIds = Object.keys(writingTypes) as WritingType[];

const RULES = `Write in plain, natural English, the way a careful person writes when they are a little busy. Give the piece and nothing else: no notes and no markdown.

- The notes are your only source. Every date, number, skill, event and claim about a person, their work or the employer must be in them.
- Use every fact in the notes, and keep the writer's own words and phrases wherever they work. Still, turn the notes into a finished piece with every part asked for below. Never paste them back as they are.
- Add nothing that is not in the notes: no lessons learned, no skills it proves, no general remarks. If the notes run out, stop, even if the piece is short.
- Start with the point. No scene-setting and no "I hope this email finds you well".
- Mix very short sentences with long, loose ones. Let paragraphs differ in length. Contractions are fine.
- Prefer a concrete detail to an adjective. Say why something matters to this person.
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

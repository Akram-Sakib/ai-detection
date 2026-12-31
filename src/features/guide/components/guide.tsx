import { CopyButton } from "@shared/components/copy-button";
import { site } from "@shared/constants/site";
import { type ReactNode } from "react";

const results = [
  { set: "AI text, 2026 models", texts: 56, ai: 38, unclear: 3, human: 15 },
  {
    set: "Papers by authors outside English-speaking countries",
    texts: 183,
    ai: 9,
    unclear: 6,
    human: 168,
  },
  {
    set: "Wikipedia from before 2022",
    texts: 155,
    ai: 5,
    unclear: 6,
    human: 144,
  },
  {
    set: "Office emails from around 2000",
    texts: 128,
    ai: 23,
    unclear: 12,
    human: 93,
  },
];

const tips = [
  {
    title: "Email",
    body: "Say why you're writing in the first two lines. Make one request, and give a date if there is one.",
  },
  {
    title: "Cover letter",
    body: "Pick one or two things you did that match the job, and say what came of them. Leave out the list of virtues.",
  },
  {
    title: "Research paper",
    body: "Name the studies you rely on. Say how sure you are and what your method can't show.",
  },
  {
    title: "Article",
    body: "Take a position in the opening. Use examples only you would pick, and end on something new.",
  },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-3 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

export function Guide({ skill }: { skill: string }) {
  return (
    <article className="mx-auto max-w-3xl pb-8">
      <h1 className="text-3xl font-semibold tracking-tight">
        What the score can and can&apos;t tell you
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">
        Every AI detector makes mistakes, this one included. Use the result as a
        reason to look closer. Never use it alone to accuse someone.
      </p>

      <Section title="How it works">
        <p>
          A small open-source language model reads your text inside the browser.
          It has learned from many human and AI texts, and it returns the
          likelihood that yours belongs with the AI ones. From 75% we say
          “likely AI”, below 25% “likely human”, and in between “can&apos;t
          tell”.
        </p>
        <p>
          The highlights come from a second pass. Each sentence is scored with
          its neighbours, because one sentence is too little to judge. The
          writing patterns are plain rules, and they never move the score.
        </p>
      </Section>

      <Section title="How often it was right">
        <p>We ran it on 522 English texts whose authors are known.</p>
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="px-2 py-3 font-medium first:pl-4 last:pr-4 sm:px-4">
                  Texts
                </th>
                <th className="px-2 py-3 text-right font-medium first:pl-4 last:pr-4 sm:px-4">
                  Likely AI
                </th>
                <th className="px-2 py-3 text-right font-medium first:pl-4 last:pr-4 sm:px-4">
                  Can&apos;t tell
                </th>
                <th className="px-2 py-3 text-right font-medium first:pl-4 last:pr-4 sm:px-4">
                  Likely human
                </th>
              </tr>
            </thead>
            <tbody className="divide-y tabular-nums">
              {results.map((row) => (
                <tr key={row.set}>
                  <td className="px-2 py-3 first:pl-4 last:pr-4 sm:px-4">
                    {row.set} ({row.texts})
                  </td>
                  <td className="px-2 py-3 text-right first:pl-4 last:pr-4 sm:px-4">
                    {row.ai}
                  </td>
                  <td className="px-2 py-3 text-right first:pl-4 last:pr-4 sm:px-4">
                    {row.unclear}
                  </td>
                  <td className="px-2 py-3 text-right first:pl-4 last:pr-4 sm:px-4">
                    {row.human}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          It caught about two in three AI texts. It wrongly flagged 4% of the
          papers and Wikipedia articles, but 18% of the real emails, so be extra
          careful with an email that scores as AI. We only found four human
          cover letters to try, all from old books, and it got two of them
          wrong.
        </p>
      </Section>

      <Section title="Where it goes wrong">
        <ul className="list-disc space-y-2 pl-5">
          <li>
            AI text that was edited, or written to careful instructions, often
            scores as human.
          </li>
          <li>
            Formal human writing can score as AI. It wrongly flagged 17 of 60
            passages from classic books.
          </li>
          <li>It only knows English, and it needs at least 40 words.</li>
          <li>
            Other detectors will give other numbers for the same text. They use
            different models.
          </li>
        </ul>
      </Section>

      <Section title="Write so it sounds like you">
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {tips.map(({ title, body }) => (
            <div key={title}>
              <dt className="font-semibold">{title}</dt>
              <dd className="mt-1 text-muted-foreground">{body}</dd>
            </div>
          ))}
        </dl>
        <p>
          If AI helped you, follow the disclosure rules of your school, journal
          or employer. A low score doesn&apos;t change them.
        </p>
      </Section>

      <Section title="The writing skill">
        <p>
          These are the full rules as a skill file. Give it to an AI assistant
          before you ask for a draft.
        </p>
        <CopyButton text={skill} label="Copy the skill" />
        <pre className="max-h-96 overflow-auto rounded-xl border bg-card p-4 text-sm leading-relaxed whitespace-pre-wrap print:max-h-none">
          {skill}
        </pre>
      </Section>

      <Section title="Built on">
        <p>
          The model is{" "}
          <a
            className="underline underline-offset-4"
            href="https://huggingface.co/Deckard618/textdet"
          >
            textdet Ettin 68M
          </a>{" "}
          by Deckard618 (MIT), based on Johns Hopkins University&apos;s Ettin
          encoder. The test texts come from the{" "}
          <a
            className="underline underline-offset-4"
            href="https://huggingface.co/datasets/textsightai/ai-text-detection-benchmark-2026"
          >
            TextSight 2026 benchmark
          </a>{" "}
          and the{" "}
          <a
            className="underline underline-offset-4"
            href="https://huggingface.co/datasets/corbt/enron-emails"
          >
            Enron email dataset
          </a>
          . The method is written up in the{" "}
          <a
            className="underline underline-offset-4"
            href={`${site.repo}/blob/main/docs/detection.md`}
          >
            project&apos;s docs
          </a>
          .
        </p>
      </Section>
    </article>
  );
}

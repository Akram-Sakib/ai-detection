import { Guide } from "@features/guide/components/guide";
import { type Metadata } from "next";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const metadata: Metadata = { title: "Guide" };

export default async function GuidePage() {
  const skill = await readFile(
    join(process.cwd(), "skills/natural-writing/SKILL.md"),
    "utf8",
  );
  return <Guide skill={skill} />;
}

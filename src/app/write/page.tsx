import { Writer } from "@features/writer/components/writer";
import { type Metadata } from "next";

export const metadata: Metadata = { title: "Write" };

export default function WritePage() {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          Write it so it sounds like a person
        </h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Turn your notes into a plain email, cover letter or essay, without the
          habits that make AI text easy to spot.
        </p>
      </div>
      <Writer />
    </>
  );
}

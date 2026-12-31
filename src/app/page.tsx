import { Checker } from "@features/checker/components/checker";

export default function CheckPage() {
  return (
    <>
      <div className="mb-6 print:hidden">
        <h1 className="text-3xl font-semibold tracking-tight text-balance">
          Does this read like AI wrote it?
        </h1>
        <p className="mt-2 text-balance text-muted-foreground">
          Paste a text to see how likely it is, which passages stand out, and
          what a reader might notice.
        </p>
      </div>
      <Checker />
    </>
  );
}

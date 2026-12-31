import { ExamplesBrowser } from "@features/examples/components/examples-browser";
import { type Metadata } from "next";

export const metadata: Metadata = { title: "Examples" };

export default function ExamplesPage() {
  return (
    <>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight">
          Texts to test with
        </h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Copy one into any AI detector, or open it here. The human texts are
          all from before ChatGPT, so you know who wrote them.
        </p>
      </div>
      <ExamplesBrowser />
    </>
  );
}

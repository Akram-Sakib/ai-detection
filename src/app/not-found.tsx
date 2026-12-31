import { Button } from "@shared/components/ui/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-semibold">This page doesn&apos;t exist</h1>
      <p className="mt-2 text-muted-foreground">
        The link may be old or mistyped.
      </p>
      <Button asChild className="mt-6">
        <Link href="/">Check a text</Link>
      </Button>
    </div>
  );
}

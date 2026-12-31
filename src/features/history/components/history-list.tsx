"use client";

import { bandText } from "@features/checker/components/band-styles";
import { TextStrip } from "@features/checker/components/text-strip";
import { bandLabels, toPercent } from "@features/checker/lib/bands";
import { textTypes } from "@features/checker/lib/text-types";
import { useCheckerStore } from "@features/checker/store/checker-store";
import { Button } from "@shared/components/ui/button";
import { ConfirmDialog } from "@shared/components/ui/confirm-dialog";
import { useHydrated } from "@shared/hooks/use-hydrated";
import { cn } from "cn";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  MAX_SAVED,
  type SavedCheck,
  useHistoryStore,
} from "../store/history-store";

const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function HistoryList() {
  const { checks, remove, restore, clear } = useHistoryStore();
  const hydrated = useHydrated(useHistoryStore);
  const openCheck = useCheckerStore((state) => state.open);
  const router = useRouter();

  const open = (check: SavedCheck) => {
    openCheck(check);
    router.push("/");
  };

  const removeCheck = (check: SavedCheck) => {
    remove(check.id);
    toast("Check deleted", {
      action: { label: "Undo", onClick: () => restore(check) },
    });
  };

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">History</h1>
          <p className="mt-2 text-muted-foreground">
            Your last {MAX_SAVED} checks, saved in this browser only.
          </p>
        </div>
        {checks.length > 0 && (
          <ConfirmDialog
            trigger={<Button variant="outline">Clear history</Button>}
            title="Clear all history?"
            description="Every saved check and its text will be removed from this browser. You can't undo this."
            action="Clear history"
            onConfirm={clear}
          />
        )}
      </div>

      {hydrated && checks.length === 0 && (
        <div className="rounded-xl border bg-card px-6 py-16 text-center">
          <p className="font-semibold">No checks yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Each text you check is kept here so you can compare versions.
          </p>
          <Button asChild className="mt-6">
            <Link href="/">Check a text</Link>
          </Button>
        </div>
      )}

      {checks.length > 0 && (
        <ul className="divide-y overflow-hidden rounded-xl border bg-card">
          {checks.map((check) => (
            <li
              key={check.id}
              className="flex items-center gap-2 pr-3 hover:bg-muted/50"
            >
              <button
                type="button"
                onClick={() => open(check)}
                className="grid min-w-0 flex-1 gap-x-6 gap-y-2 p-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:grid-cols-[minmax(0,1fr)_9rem] sm:p-5"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">
                    {check.text.slice(0, 160)}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {textTypes[check.type].label}, {check.report.words} words,{" "}
                    {dateFormat.format(check.createdAt)}
                  </span>
                </span>
                <span>
                  <span className="flex items-baseline gap-2 text-sm">
                    <span className="text-lg font-semibold tabular-nums">
                      {toPercent(check.report.score)}%
                    </span>
                    <span
                      className={cn("font-medium", bandText[check.report.band])}
                    >
                      {bandLabels[check.report.band]}
                    </span>
                  </span>
                  <TextStrip
                    sentences={check.report.sentences}
                    className="mt-1.5 h-2"
                  />
                </span>
              </button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete the check from ${dateFormat.format(check.createdAt)}`}
                onClick={() => removeCheck(check)}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

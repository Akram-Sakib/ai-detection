"use client";

import { bandText } from "@features/checker/components/band-styles";
import { TypePicker } from "@features/checker/components/type-picker";
import { bandLabels, toPercent } from "@features/checker/lib/bands";
import { cancelCheck, checkText } from "@features/checker/lib/detector";
import { type Progress } from "@features/checker/lib/protocol";
import { countWords } from "@features/checker/lib/segment";
import { type Report } from "@features/checker/lib/types";
import { whyNotCheckable } from "@features/checker/lib/validate";
import { useCheckerStore } from "@features/checker/store/checker-store";
import { CopyButton } from "@shared/components/copy-button";
import { Button } from "@shared/components/ui/button";
import { cn } from "cn";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  promptToCopy,
  type WritingType,
  writingTypeIds,
  writingTypes,
} from "../lib/prompt";
import { writeDraft } from "../lib/write";
import { useWriterStore } from "../store/writer-store";

const options = writingTypeIds.map((id) => ({
  id,
  label: writingTypes[id].label,
}));

/** Below this there is nothing to write from, and the model starts inventing. */
const MIN_REQUEST_WORDS = 8;

type Step = "writing" | "waiting" | "checking";

const isAbort = (error: unknown) =>
  error instanceof DOMException && error.name === "AbortError";

export function Writer() {
  const store = useWriterStore();
  const { type, request, draft, draftType, report } = store;
  const openInChecker = useCheckerStore((state) => state.open);
  const setCheckerType = useCheckerStore((state) => state.setType);
  const setCheckerText = useCheckerStore((state) => state.setText);
  const router = useRouter();

  const [step, setStep] = useState<Step | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [checkProblem, setCheckProblem] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const requestArea = useRef<HTMLTextAreaElement>(null);
  const result = useRef<HTMLElement>(null);

  const stop = () => {
    abort.current?.abort();
    cancelCheck();
  };
  useEffect(() => stop, []);

  const busy = step !== null;
  useEffect(() => {
    if (busy) result.current?.scrollIntoView({ block: "nearest" });
  }, [busy]);

  const check = async (text: string, as: WritingType) => {
    const reason = whyNotCheckable(text);
    setCheckProblem(reason);
    if (reason) return;
    setProgress(null);
    setStep("checking");
    try {
      store.setReport(await checkText(text, as, setProgress));
    } catch (error) {
      if (isAbort(error)) return;
      setCheckProblem(
        error instanceof Error ? error.message : "The check didn't finish.",
      );
    } finally {
      setStep(null);
    }
  };

  const write = async () => {
    if (countWords(request) < MIN_REQUEST_WORDS) {
      setProblem("Say a little more: who it is for, and the facts to include.");
      requestArea.current?.focus();
      return;
    }
    setProblem(null);
    setCheckProblem(null);
    setStep("writing");
    const controller = new AbortController();
    abort.current = controller;
    let text: string;
    try {
      text = await writeDraft(type, request, {
        signal: controller.signal,
        onWait: (waiting) => setStep(waiting ? "waiting" : "writing"),
      });
    } catch (error) {
      setStep(null);
      if (!isAbort(error)) {
        setProblem(
          error instanceof Error ? error.message : "No draft came back.",
        );
      }
      return;
    }
    store.setDraft(text, type);
    await check(text, type);
  };

  const open = () => {
    if (report) {
      openInChecker({ type: draftType, text: draft, report });
    } else {
      setCheckerType(draftType);
      setCheckerText(draft);
    }
    router.push("/");
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <section aria-label="Your notes" className="rounded-xl border bg-card">
        <div className="border-b p-3 sm:px-5">
          <TypePicker
            value={type}
            options={options}
            disabled={busy}
            onChange={(next) => store.setType(next as WritingType)}
          />
        </div>
        <label
          htmlFor="request"
          className="block px-4 pt-5 font-semibold sm:px-6"
        >
          What should it say?
        </label>
        <p
          id="request-help"
          className="px-4 text-sm text-muted-foreground sm:px-6"
        >
          Give the real details, in any order. The more you give, the less it
          guesses.
        </p>
        <textarea
          id="request"
          ref={requestArea}
          value={request}
          readOnly={busy}
          onChange={(event) => {
            setProblem(null);
            store.setRequest(event.target.value);
          }}
          aria-invalid={problem ? true : undefined}
          aria-describedby="request-help request-status"
          placeholder={writingTypes[type].placeholder}
          className="block field-sizing-content min-h-48 w-full resize-none bg-transparent px-4 py-4 leading-relaxed outline-none placeholder:text-muted-foreground read-only:opacity-70 sm:px-6"
        />
        <div className="space-y-3 rounded-b-xl border-t p-3 sm:px-5">
          <p id="request-status" aria-live="polite" className="text-sm">
            {problem ? (
              <span className="text-destructive">{problem}</span>
            ) : (
              <span className="text-muted-foreground">
                Your notes go to Pollinations, a free outside service, so leave
                out anything private.
              </span>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button disabled={busy} onClick={() => void write()}>
              {draft && !busy ? "Write a new version" : "Write it"}
            </Button>
            <CopyButton
              text={promptToCopy(
                type,
                request || writingTypes[type].placeholder,
              )}
              label="Copy the prompt"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            The prompt also works in ChatGPT, Claude or Gemini.
          </p>
        </div>
      </section>

      <section
        ref={result}
        aria-label="Draft"
        className="scroll-my-4 rounded-xl border bg-card"
      >
        {step === "writing" || step === "waiting" ? (
          <div className="p-4 sm:p-6">
            <p role="status" className="font-semibold">
              {step === "waiting" ? "Waiting for a free place" : "Writing"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {step === "waiting"
                ? "The free service gives one text every 45 seconds. This carries on by itself."
                : "This takes a few seconds."}
            </p>
            <div className="mt-4 h-2 animate-pulse rounded-sm bg-primary/40" />
            <Button variant="outline" size="sm" className="mt-6" onClick={stop}>
              Cancel
            </Button>
          </div>
        ) : draft ? (
          <>
            <Score
              report={report}
              checking={step === "checking"}
              progress={progress}
              problem={checkProblem}
              onCheck={() => void check(draft, draftType)}
            />
            <textarea
              aria-label="Draft text"
              value={draft}
              readOnly={busy}
              onChange={(event) => {
                setCheckProblem(null);
                store.setDraft(event.target.value);
              }}
              className="block field-sizing-content min-h-48 w-full resize-none bg-transparent px-4 py-5 font-serif text-lg leading-relaxed outline-none sm:px-6"
            />
            <div className="space-y-3 border-t p-3 sm:px-5">
              <div className="flex flex-wrap gap-2">
                <CopyButton text={draft} label="Copy text" />
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy}
                  onClick={open}
                >
                  Open in checker
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Read it before you send it and correct any fact that is off. If
                your school or employer has rules about AI help, follow them.
              </p>
            </div>
          </>
        ) : (
          <div className="p-4 sm:p-6">
            <h2 className="font-semibold">Your draft appears here</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Each draft is scored by our checker straight away. The first check
              downloads the model, about 95 MB.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function Score({
  report,
  checking,
  progress,
  problem,
  onCheck,
}: {
  report: Report | null;
  checking: boolean;
  progress: Progress | null;
  problem: string | null;
  onCheck: () => void;
}) {
  return (
    <div
      aria-live="polite"
      className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b px-4 py-3 text-sm sm:px-6"
    >
      {checking ? (
        <p className="font-medium">
          {progress?.stage === "download"
            ? `Downloading the checker, ${Math.round(progress.loaded / 1e6)} MB so far`
            : "Checking the draft"}
        </p>
      ) : report ? (
        <p>
          Our checker says{" "}
          <span className={cn("font-semibold", bandText[report.band])}>
            {toPercent(report.score)}% AI, {bandLabels[report.band]}
          </span>
          . Other detectors can disagree.
        </p>
      ) : (
        <>
          <p className={problem ? "text-destructive" : "text-muted-foreground"}>
            {problem ?? "This version hasn't been checked."}
          </p>
          <Button variant="outline" size="sm" onClick={onCheck}>
            Check it
          </Button>
        </>
      )}
    </div>
  );
}

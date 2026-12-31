"use client";

import { useHistoryStore } from "@features/history/store/history-store";
import { Button } from "@shared/components/ui/button";
import { cn } from "cn";
import { FileUp, Pencil } from "lucide-react";
import { type DragEvent, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { bandLabels, toPercent } from "../lib/bands";
import { cancelCheck, checkText } from "../lib/detector";
import { type Progress } from "../lib/protocol";
import { ACCEPTED_FILES, readTextFile } from "../lib/read-file";
import { countWords } from "../lib/segment";
import { textTypes } from "../lib/text-types";
import { type SignalId } from "../lib/types";
import { MAX_WORDS, whyNotCheckable } from "../lib/validate";
import { useCheckerStore } from "../store/checker-store";
import { bandText } from "./band-styles";
import { CheckProgress } from "./check-progress";
import { MarkedText } from "./marked-text";
import { ReportPanel } from "./report-panel";
import { StartPanel } from "./start-panel";
import { TypePicker } from "./type-picker";

/** Dragged text is left to the browser, which drops it in the editor. */
const hasFiles = (event: DragEvent) =>
  event.dataTransfer.types.includes("Files");

export function Checker() {
  const { type, text, report, setType, setText, setReport } = useCheckerStore();
  const addToHistory = useHistoryStore((state) => state.add);

  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [activeSignal, setActiveSignal] = useState<SignalId | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const textArea = useRef<HTMLTextAreaElement>(null);
  const resultPanel = useRef<HTMLElement>(null);
  const markedText = useRef<HTMLDivElement>(null);

  // Leaving the page ends the check, so it can't write over a later draft.
  useEffect(() => cancelCheck, []);

  // On a phone the panel can be off screen when the check starts.
  useEffect(() => {
    if (running) resultPanel.current?.scrollIntoView({ block: "nearest" });
  }, [running]);

  // On a phone the text sits below the report, so bring the marked words up.
  useEffect(() => {
    if (!activeSignal) return;
    markedText.current
      ?.querySelector("mark")
      ?.scrollIntoView({ block: "nearest" });
  }, [activeSignal]);

  const clearMarks = () => {
    setSelected(null);
    setActiveSignal(null);
    setProblem(null);
  };

  const changeText = (next: string) => {
    clearMarks();
    setText(next);
  };

  const check = async () => {
    const reason = whyNotCheckable(text);
    setProblem(reason);
    if (reason) {
      textArea.current?.focus();
      return;
    }
    clearMarks();
    setProgress(null);
    setRunning(true);
    try {
      const result = await checkText(text, type, setProgress);
      setReport(result);
      try {
        addToHistory({ type, text, report: result });
      } catch {
        toast.error("This browser has no room left, so history wasn't saved.");
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setProblem(
        error instanceof Error ? error.message : "The check didn't finish.",
      );
    } finally {
      setRunning(false);
    }
  };

  const openFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const next = await readTextFile(file);
      // A check started meanwhile would report on the old text.
      cancelCheck();
      changeText(next);
    } catch (error) {
      setProblem(
        error instanceof Error ? error.message : "That file couldn't be read.",
      );
    }
  };

  const onDrop = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    setDragging(false);
    if (!running) void openFile(event.dataTransfer.files[0]);
  };

  const words = countWords(text);
  const picked = selected === null ? null : report?.sentences[selected];
  const matches =
    report?.signals.find((signal) => signal.id === activeSignal)?.matches ?? [];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] print:block">
      <section
        aria-label="Your text"
        onDragOver={(event) => {
          if (!hasFiles(event)) return;
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "rounded-xl border bg-card print:border-0",
          dragging && "border-ring ring-3 ring-ring/40",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-3 sm:px-5 print:hidden">
          <TypePicker
            value={type}
            disabled={running}
            onChange={(next) => {
              clearMarks();
              setType(next);
            }}
          />
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPTED_FILES}
            aria-label="Open a text file"
            className="hidden"
            onChange={(event) => {
              void openFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            className="max-sm:w-full max-sm:border-input"
            disabled={running}
            onClick={() => fileInput.current?.click()}
          >
            <FileUp /> Open file
          </Button>
        </div>

        {report ? (
          <div
            ref={markedText}
            className="px-4 py-5 sm:min-h-96 sm:px-8 sm:py-6 print:min-h-0 print:p-0"
          >
            <MarkedText
              text={text}
              sentences={report.sentences}
              matches={matches}
              selected={selected}
              onSelect={setSelected}
            />
          </div>
        ) : (
          <textarea
            ref={textArea}
            value={text}
            readOnly={running}
            onChange={(event) => changeText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                event.preventDefault();
                if (!running) void check();
              }
            }}
            aria-label="Text to check"
            aria-invalid={problem ? true : undefined}
            aria-describedby="checker-status"
            placeholder={textTypes[type].placeholder}
            className="block field-sizing-content min-h-72 w-full resize-none bg-transparent px-4 py-5 font-serif text-lg leading-loose outline-none placeholder:text-muted-foreground read-only:opacity-70 sm:min-h-96 sm:px-8 sm:py-6"
          />
        )}

        <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t bg-card p-3 sm:px-5 print:hidden">
          <p id="checker-status" aria-live="polite" className="text-sm">
            {problem ? (
              <span className="text-destructive">{problem}</span>
            ) : picked ? (
              <>
                <span className={cn("font-semibold", bandText[picked.band])}>
                  {toPercent(picked.score)}%, {bandLabels[picked.band]}.
                </span>{" "}
                Scored together with the sentences around it.
              </>
            ) : report ? (
              <span className="text-muted-foreground">
                Select a sentence to see its score.
              </span>
            ) : (
              <span className="text-muted-foreground">
                {words.toLocaleString("en")} / {MAX_WORDS.toLocaleString("en")}{" "}
                words
              </span>
            )}
          </p>
          <div className="ml-auto flex gap-2">
            {text !== "" && !running && (
              <Button variant="ghost" onClick={() => changeText("")}>
                {report ? "New text" : "Clear"}
              </Button>
            )}
            {report ? (
              <Button onClick={() => changeText(text)}>
                <Pencil /> Edit text
              </Button>
            ) : (
              <Button disabled={running} onClick={() => void check()}>
                {running ? "Checking…" : "Check text"}
              </Button>
            )}
          </div>
        </div>
      </section>

      <aside
        ref={resultPanel}
        aria-label="Result"
        className={cn(
          "scroll-my-4 rounded-xl border bg-card print:mt-8 print:border-0",
          // On one column, the result is what they came for, so it goes first.
          (running || report) && "max-lg:order-first",
        )}
      >
        {running ? (
          <CheckProgress progress={progress} onCancel={cancelCheck} />
        ) : report ? (
          <ReportPanel
            report={report}
            type={type}
            activeSignal={activeSignal}
            onSignal={setActiveSignal}
          />
        ) : (
          <StartPanel type={type} onSample={changeText} />
        )}
      </aside>
    </div>
  );
}

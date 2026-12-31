import { basePath } from "@shared/constants/site";
import { buildReport } from "./build-report";
import {
  type Progress,
  type WorkerRequest,
  type WorkerResponse,
} from "./protocol";
import { planChunks, planPassages, splitSentences } from "./segment";
import { type Report, type TextType } from "./types";

let worker: Worker | null = null;
let nextId = 0;
let cancelCurrent: (() => void) | null = null;

/** Stops the running check. The model file stays in the browser's cache. */
export function cancelCheck() {
  cancelCurrent?.();
}

function runWorker(
  texts: string[],
  onProgress: (progress: Progress) => void,
): Promise<number[]> {
  worker ??= new Worker(
    new URL("../workers/detector.worker.ts", import.meta.url),
    { type: "module" },
  );
  const current = worker;
  const id = (nextId += 1);

  return new Promise((resolve, reject) => {
    const drop = (error: Error) => {
      current.terminate();
      if (worker === current) worker = null;
      cancelCurrent = null;
      reject(error);
    };
    cancelCurrent = () => drop(new DOMException("Cancelled", "AbortError"));
    current.onerror = () => drop(new Error("The detector stopped working."));
    current.onmessage = ({ data }: MessageEvent<WorkerResponse>) => {
      if (data.id !== id) return;
      if (data.stage === "done") {
        cancelCurrent = null;
        resolve(data.scores);
      } else if (data.stage === "error") {
        drop(new Error(data.message));
      } else {
        onProgress(data);
      }
    };
    current.postMessage({
      id,
      baseUrl: new URL(`${basePath}/`, location.origin).href,
      texts,
    } satisfies WorkerRequest);
  });
}

export async function checkText(
  text: string,
  type: TextType,
  onProgress: (progress: Progress) => void,
): Promise<Report> {
  const sentences = splitSentences(text);
  const chunks = planChunks(text, sentences);
  const plan = planPassages(text, sentences);
  const ranges = [...chunks, ...plan.passages];

  const scores = await runWorker(
    ranges.map(({ start, end }) => text.slice(start, end)),
    onProgress,
  );
  return buildReport(text, type, sentences, chunks, plan, {
    chunks: scores.slice(0, chunks.length),
    passages: scores.slice(chunks.length),
  });
}

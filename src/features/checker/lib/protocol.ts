// Messages between the page and the detector worker. These live apart from
// detector.ts because the worker must not import the file that starts it.

export type WorkerRequest = {
  id: number;
  baseUrl: string;
  texts: string[];
};

export type Progress =
  | { stage: "download"; loaded: number; total: number }
  | { stage: "start" }
  | { stage: "score"; done: number; total: number };

export type WorkerResponse =
  | ({ id: number } & Progress)
  | { id: number; stage: "done"; scores: number[] }
  | { id: number; stage: "error"; message: string };

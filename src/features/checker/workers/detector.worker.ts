import { Tokenizer } from "@huggingface/tokenizers";
import * as ort from "onnxruntime-web/wasm";

import { type WorkerRequest, type WorkerResponse } from "../lib/protocol";
import { tokenWindows } from "../lib/token-windows";

/** Change this with the model or onnxruntime-web, so browsers fetch the new files. */
const CACHE = "tellmark-model-ettin-68m-d7201298";

type Detector = { tokenizer: Tokenizer; session: ort.InferenceSession };
type Post = (message: WorkerResponse) => void;

let detector: Promise<Detector> | null = null;

/** Fetches a file once and keeps it, since the host's own cache is short. */
async function fetchCached(
  url: string,
  onBytes: (loaded: number, total: number) => void = () => {},
): Promise<Uint8Array<ArrayBuffer>> {
  // Private windows and full disks can refuse storage; then just download.
  const cache = await caches.open(CACHE).catch(() => null);
  const hit = await cache?.match(url).catch(() => undefined);
  if (hit) return new Uint8Array(await hit.arrayBuffer());

  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`The model couldn't be downloaded (${response.status}).`);
  }
  const parts: Uint8Array[] = [];
  let loaded = 0;
  const total = Number(response.headers.get("content-length") ?? 0);
  const reader = response.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    loaded += value.length;
    onBytes(loaded, total);
  }
  const data = new Uint8Array(loaded);
  let offset = 0;
  for (const part of parts) {
    data.set(part, offset);
    offset += part.length;
  }
  await cache?.put(url, new Response(data)).catch(() => {});
  return data;
}

async function load(baseUrl: string, id: number, post: Post) {
  const model = `${baseUrl}models/ettin-68m`;
  const json = async (name: string) =>
    JSON.parse(new TextDecoder().decode(await fetchCached(`${model}/${name}`)));

  const [wasm, tokenizerJson, tokenizerConfig, weights] = await Promise.all([
    fetchCached(`${baseUrl}ort/ort-wasm-simd-threaded.wasm`),
    json("tokenizer.json"),
    json("tokenizer_config.json"),
    fetchCached(`${model}/model.onnx`, (loaded, total) =>
      post({ id, stage: "download", loaded, total }),
    ),
  ]);
  post({ id, stage: "start" });

  ort.env.wasm.wasmBinary = wasm.buffer;
  // Threads need cross-origin isolation headers, which GitHub Pages can't send.
  ort.env.wasm.numThreads = 1;
  const session = await ort.InferenceSession.create(weights, {
    executionProviders: ["wasm"],
  });
  return { tokenizer: new Tokenizer(tokenizerJson, tokenizerConfig), session };
}

async function score({ tokenizer, session }: Detector, text: string) {
  const windows = tokenWindows(Array.from(tokenizer.encode(text).ids));
  let weighted = 0;
  let total = 0;
  for (const ids of windows) {
    weighted += (await scoreTokens(session, ids)) * ids.length;
    total += ids.length;
  }
  return weighted / total;
}

async function scoreTokens(session: ort.InferenceSession, ids: number[]) {
  const shape = [1, ids.length];
  const all: Record<string, ort.Tensor> = {
    input_ids: new ort.Tensor("int64", BigInt64Array.from(ids, BigInt), shape),
    attention_mask: new ort.Tensor(
      "int64",
      new BigInt64Array(ids.length).fill(1n),
      shape,
    ),
  };
  const feeds = Object.fromEntries(
    session.inputNames.map((name) => {
      const tensor = all[name];
      if (!tensor) throw new Error(`Unexpected model input: ${name}`);
      return [name, tensor];
    }),
  );
  const output = (await session.run(feeds))[session.outputNames[0]!]!;
  const [human = 0, ai = 0] = output.data as Float32Array;
  return 1 / (1 + Math.exp(human - ai));
}

self.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  const { id, baseUrl, texts } = data;
  const post: Post = (message) => self.postMessage(message);
  try {
    detector ??= load(baseUrl, id, post);
    const ready = await detector;
    const scores: number[] = [];
    for (const text of texts) {
      post({ id, stage: "score", done: scores.length, total: texts.length });
      scores.push(await score(ready, text));
    }
    post({ id, stage: "done", scores });
  } catch (error) {
    detector = null;
    const message =
      error instanceof TypeError
        ? "The model couldn't be downloaded. Check your connection."
        : error instanceof Error
          ? error.message
          : "The detector stopped working.";
    post({ id, stage: "error", message });
  }
};

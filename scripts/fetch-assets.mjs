// Puts the detection model and the ONNX runtime in public/, so the site serves
// both from its own origin. Files that are already there and intact are kept.
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Pinned to one commit: https://huggingface.co/Deckard618/textdet (MIT)
const source =
  "https://huggingface.co/Deckard618/textdet/resolve/8b677e1bd3bc6421ae710352cda13ca65502147b/ettin-68m";
const files = {
  "model.onnx":
    "d720129864ed3ecb7be5de85acf33d2fd62e5d4f8351de0e4cd1310de03adfe7",
  "tokenizer.json":
    "c24b1448c7b6762d0e4bf1c0b7b1e74a360039228f9ecf5a96a5fc789c07f49b",
  "tokenizer_config.json":
    "ae259bc5a759227111e5401566f666b000d430048c6bade7317bb25fcce6204a",
};

const sha256 = (data) => createHash("sha256").update(data).digest("hex");

const modelDir = join(root, "public/models/ettin-68m");
await mkdir(modelDir, { recursive: true });

await Promise.all(
  Object.entries(files).map(async ([name, hash]) => {
    const target = join(modelDir, name);
    const current = await readFile(target).catch(() => null);
    if (current && sha256(current) === hash) return;

    const response = await fetch(`${source}/${name}`);
    if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
    const data = Buffer.from(await response.arrayBuffer());
    if (sha256(data) !== hash) throw new Error(`${name}: checksum mismatch`);
    await writeFile(target, data);
    console.log(`Downloaded ${name} (${(data.length / 1e6).toFixed(1)} MB)`);
  }),
);

const ortDir = join(root, "public/ort");
await mkdir(ortDir, { recursive: true });
await copyFile(
  join(root, "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm"),
  join(ortDir, "ort-wasm-simd-threaded.wasm"),
);

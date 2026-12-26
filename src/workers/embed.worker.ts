/**
 * Runs the sentence-embedding model in a Web Worker so the page stays responsive.
 * The model (~23 MB, quantised) downloads from the Hugging Face Hub on first use
 * and is then cached by the browser. Nothing the user types leaves the device.
 */
import { env, pipeline, type FeatureExtractionPipeline, type ProgressInfo } from "@huggingface/transformers";

const MODEL_ID = "Xenova/all-MiniLM-L6-v2";
const BATCH_SIZE = 16;

// The library's usual runtime can also work on a graphics card. This app only uses the processor, and
// the plain runtime (which the library itself uses on older Safari) is half the size and starts faster.
const runtime = env.backends.onnx.wasm?.wasmPaths;
if (typeof runtime === "object") {
  runtime.mjs = String(runtime.mjs).replace(".asyncify", "");
  runtime.wasm = String(runtime.wasm).replace(".asyncify", "");
}

export interface EmbedRequest {
  id: number;
  texts: string[];
}

export type EmbedWorkerMessage =
  | { type: "ready" }
  | { type: "download"; percent: number }
  | { type: "progress"; id: number; done: number; total: number }
  | { type: "result"; id: number; vectors: number[][] }
  | { type: "error"; id: number; message: string };

const post = (message: EmbedWorkerMessage) => self.postMessage(message);

let extractor: Promise<FeatureExtractionPipeline> | null = null;

function loadExtractor(): Promise<FeatureExtractionPipeline> {
  extractor ??= pipeline("feature-extraction", MODEL_ID, {
    device: "wasm", // the processor
    dtype: "q8", // the 23 MB version; the full-size one is 90 MB and gives nearly the same scores
    progress_callback: (info: ProgressInfo) => {
      if (info.status === "progress_total") post({ type: "download", percent: info.progress });
    },
  }).catch((error: unknown) => {
    extractor = null; // allow a retry, e.g. after the network comes back
    throw error;
  });
  return extractor;
}

self.addEventListener("message", async (event: MessageEvent<EmbedRequest>) => {
  const { id, texts } = event.data;
  try {
    const embed = await loadExtractor();
    const vectors: number[][] = [];
    for (let start = 0; start < texts.length; start += BATCH_SIZE) {
      const batch = texts.slice(start, start + BATCH_SIZE);
      const output = await embed(batch, { pooling: "mean", normalize: true });
      vectors.push(...(output.tolist() as number[][]));
      post({ type: "progress", id, done: Math.min(start + BATCH_SIZE, texts.length), total: texts.length });
    }
    post({ type: "result", id, vectors });
  } catch (error) {
    post({ type: "error", id, message: error instanceof Error ? error.message : String(error) });
  }
});

post({ type: "ready" }); // tells the page that all of this code has arrived

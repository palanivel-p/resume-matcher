import type { EmbedRequest, EmbedWorkerMessage } from "@/workers/embed.worker";

export type EmbedProgress =
  | { stage: "download"; percent: number }
  | { stage: "embed"; done: number; total: number };

interface PendingRequest {
  request: EmbedRequest;
  resolve: (vectors: number[][]) => void;
  reject: (error: Error) => void;
  onProgress?: (progress: EmbedProgress) => void;
}

/**
 * How long the worker's code may take to arrive, for the first and the second try. A connection that
 * has gone quiet reports nothing, and the browser can need 20 seconds to replace it.
 */
const START_LIMITS_MS = [15_000, 30_000];

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, PendingRequest>();

function handleMessage(message: EmbedWorkerMessage) {
  if (message.type === "ready") return;
  if (message.type === "download") {
    for (const request of pending.values()) request.onProgress?.({ stage: "download", percent: message.percent });
    return;
  }
  const request = pending.get(message.id);
  if (!request) return;
  if (message.type === "progress") {
    request.onProgress?.({ stage: "embed", done: message.done, total: message.total });
  } else if (message.type === "result") {
    pending.delete(message.id);
    request.resolve(message.vectors);
  } else {
    pending.delete(message.id);
    request.reject(new Error(`The in-browser AI model failed: ${message.message}`));
  }
}

function startWorker(attempt = 0): Worker {
  const current = new Worker(new URL("../workers/embed.worker.ts", import.meta.url), { type: "module" });
  let ready = false;

  const onFailure = () => {
    if (worker !== current) return; // stopping a worker can make it report an error too
    clearTimeout(timer);
    current.terminate();
    if (!ready && attempt + 1 < START_LIMITS_MS.length) {
      // Its code didn't arrive. That's usually a hiccup in the connection, so load it once more.
      worker = startWorker(attempt + 1);
      for (const { request } of pending.values()) worker.postMessage(request);
      return;
    }
    worker = null;
    for (const { reject } of pending.values()) reject(new Error("The in-browser AI model couldn't run"));
    pending.clear();
  };
  const timer = setTimeout(onFailure, START_LIMITS_MS[attempt]);

  current.addEventListener("error", onFailure);
  current.addEventListener("message", (event: MessageEvent<EmbedWorkerMessage>) => {
    ready = true;
    clearTimeout(timer);
    handleMessage(event.data);
  });
  return current;
}

/** Load the worker's code ahead of time, so an analysis doesn't have to wait for it. The model itself still loads on first use. */
export function prepareEmbedder(): void {
  worker ??= startWorker();
}

let modelRequested = false;

/**
 * Download and start the model ahead of time, so an analysis doesn't have to wait for it. If that
 * fails, nobody needs to know: the analysis tries again and has its own message.
 */
export function prepareModel(): void {
  if (modelRequested) return;
  modelRequested = true;
  embedInBrowser([]).catch(() => {
    modelRequested = false;
  });
}

/** Embed texts with the in-browser model. The first call, even without texts, downloads the model (~23 MB, cached afterwards). */
export function embedInBrowser(texts: string[], onProgress?: (progress: EmbedProgress) => void): Promise<number[][]> {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const request: EmbedRequest = { id, texts };
    pending.set(id, { request, resolve, reject, onProgress });
    worker ??= startWorker();
    worker.postMessage(request);
  });
}

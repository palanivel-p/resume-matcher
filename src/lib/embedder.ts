import type { EmbedRequest, EmbedWorkerMessage } from "@/workers/embed.worker";

export type EmbedProgress =
  | { stage: "download"; percent: number }
  | { stage: "embed"; done: number; total: number };

interface PendingRequest {
  resolve: (vectors: number[][]) => void;
  reject: (error: Error) => void;
  onProgress?: (progress: EmbedProgress) => void;
}

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, PendingRequest>();

function failAll(message: string) {
  for (const request of pending.values()) request.reject(new Error(message));
  pending.clear();
}

function getWorker(): Worker {
  if (worker) return worker;

  worker = new Worker(new URL("../workers/embed.worker.ts", import.meta.url), { type: "module" });

  worker.addEventListener("message", (event: MessageEvent<EmbedWorkerMessage>) => {
    const message = event.data;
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
  });

  worker.addEventListener("error", () => {
    failAll("The in-browser AI model couldn't start. Check your connection and try again.");
    worker?.terminate();
    worker = null;
  });

  return worker;
}

/** Embed texts with the in-browser model. The first call downloads the model (~23 MB, cached afterwards). */
export function embedInBrowser(texts: string[], onProgress?: (progress: EmbedProgress) => void): Promise<number[][]> {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject, onProgress });
    const request: EmbedRequest = { id, texts };
    getWorker().postMessage(request);
  });
}

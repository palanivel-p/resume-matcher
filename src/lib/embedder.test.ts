import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { EmbedRequest, EmbedWorkerMessage } from "@/workers/embed.worker";

/** Stands in for the browser's Worker, so a test decides what the worker does and when. */
class FakeWorker extends EventTarget {
  static started: FakeWorker[] = [];
  received: EmbedRequest[] = [];
  terminated = false;

  constructor() {
    super();
    FakeWorker.started.push(this);
  }
  postMessage(request: EmbedRequest) {
    this.received.push(request);
  }
  terminate() {
    this.terminated = true;
  }
  say(message: EmbedWorkerMessage) {
    this.dispatchEvent(new MessageEvent("message", { data: message }));
  }
  fail() {
    this.dispatchEvent(new Event("error"));
  }
}

let embedInBrowser: typeof import("./embedder").embedInBrowser;
let prepareEmbedder: typeof import("./embedder").prepareEmbedder;
let prepareModel: typeof import("./embedder").prepareModel;

beforeEach(async () => {
  FakeWorker.started = [];
  vi.stubGlobal("Worker", FakeWorker);
  vi.resetModules(); // the module holds on to its worker, so every test needs a fresh one
  ({ embedInBrowser, prepareEmbedder, prepareModel } = await import("./embedder"));
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("embedInBrowser", () => {
  it("passes on the worker's progress and vectors, and keeps the worker for the next call", async () => {
    const onProgress = vi.fn();
    const first = embedInBrowser(["a"], onProgress);
    const [worker] = FakeWorker.started;
    worker.say({ type: "ready" });
    worker.say({ type: "progress", id: 1, done: 1, total: 1 });
    worker.say({ type: "result", id: 1, vectors: [[0.5]] });

    await expect(first).resolves.toEqual([[0.5]]);
    expect(onProgress).toHaveBeenCalledWith({ stage: "embed", done: 1, total: 1 });
    void embedInBrowser(["b"]);
    expect(FakeWorker.started).toHaveLength(1);
    expect(worker.received.map((request) => request.texts)).toEqual([["a"], ["b"]]);
  });

  it.each([
    ["fails to load", () => FakeWorker.started[0].fail()],
    ["doesn't arrive in time", () => vi.advanceTimersByTime(15_000)],
  ])("starts again when the worker's code %s", async (_, breakIt) => {
    const result = embedInBrowser(["a"]);
    breakIt();
    const [first, second] = FakeWorker.started;
    expect(first.terminated).toBe(true);
    expect(second.received).toEqual([{ id: 1, texts: ["a"] }]);

    second.say({ type: "ready" });
    second.say({ type: "result", id: 1, vectors: [[0.5]] });
    await expect(result).resolves.toEqual([[0.5]]);
  });

  it("ignores a late error from a worker it has already replaced", async () => {
    const result = embedInBrowser(["a"]);
    vi.advanceTimersByTime(15_000);
    const [first, second] = FakeWorker.started;
    first.fail(); // Chrome reports the file it was still waiting for when it was stopped
    expect(FakeWorker.started).toHaveLength(2);
    expect(second.terminated).toBe(false);

    second.say({ type: "ready" });
    second.say({ type: "result", id: 1, vectors: [[0.5]] });
    await expect(result).resolves.toEqual([[0.5]]);
  });

  it("gives up after the second try, and starts fresh when asked again", async () => {
    const result = embedInBrowser(["a"]);
    FakeWorker.started[0].fail();
    vi.advanceTimersByTime(30_000);
    await expect(result).rejects.toThrow("couldn't run");
    expect(FakeWorker.started).toHaveLength(2);

    void embedInBrowser(["a"]);
    expect(FakeWorker.started).toHaveLength(3);
  });

  it("uses the worker that was started ahead of time", () => {
    prepareEmbedder();
    prepareEmbedder();
    void embedInBrowser(["a"]);
    expect(FakeWorker.started).toHaveLength(1);
    expect(FakeWorker.started[0].received).toEqual([{ id: 1, texts: ["a"] }]);
  });

  it("doesn't restart a worker that is busy with a slow model download", () => {
    void embedInBrowser(["a"]);
    FakeWorker.started[0].say({ type: "ready" });
    vi.advanceTimersByTime(10 * 60_000);
    expect(FakeWorker.started).toHaveLength(1);
  });
});

describe("prepareModel", () => {
  it("asks for the model once, however often it's called", () => {
    prepareEmbedder();
    prepareModel();
    prepareModel();
    expect(FakeWorker.started).toHaveLength(1);
    expect(FakeWorker.started[0].received).toEqual([{ id: 1, texts: [] }]);
  });

  it("shows the download to an analysis that starts before the model has arrived", () => {
    prepareModel();
    const onProgress = vi.fn();
    void embedInBrowser(["a"], onProgress);
    FakeWorker.started[0].say({ type: "download", percent: 40 });
    expect(onProgress).toHaveBeenCalledWith({ stage: "download", percent: 40 });
  });

  it("stays quiet when it fails, and tries again the next time", async () => {
    prepareModel();
    const [worker] = FakeWorker.started;
    worker.say({ type: "error", id: 1, message: "offline" });
    await vi.advanceTimersByTimeAsync(0);
    prepareModel();
    expect(worker.received).toHaveLength(2);
  });
});

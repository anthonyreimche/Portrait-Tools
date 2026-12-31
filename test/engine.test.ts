// The model's worker, from the window's side: started once with the model and
// the runtime this extension ships, ended when idle, cancelled, stuck or broken.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FaceFinder } from "../src/model/engine";
import type { WorkerReply, WorkerRequest } from "../src/model/protocol";
import { initRuntime } from "../src/rt";
import { fakeApi } from "./support/fake-api";

const TIMES = { startMs: 100, answerMs: 100, idleMs: 1000 };
const frame = () => ({ data: new Float32Array(4), width: 1, height: 1 });

class FakeWorker {
  onmessage: ((e: MessageEvent<WorkerReply>) => void) | null = null;
  onerror: ((e: ErrorEvent) => void) | null = null;
  sent: WorkerRequest[] = [];
  terminated = false;
  answer: (r: WorkerRequest) => WorkerReply[] = (r) => (r.kind === "init" ? [{ kind: "ready" }] : [{ kind: "progress", id: r.id, share: 0.5 }, { kind: "faces", id: r.id, faces: [[1, 2]] }]);
  postMessage(r: WorkerRequest) {
    this.sent.push(r);
    for (const data of this.answer(r)) queueMicrotask(() => this.onmessage?.({ data } as MessageEvent<WorkerReply>));
  }
  terminate() {
    this.terminated = true;
  }
}

function setup(answer?: FakeWorker["answer"]) {
  const workers: FakeWorker[] = [];
  const loadModel = vi.fn(async () => new ArrayBuffer(8));
  const finder = new FaceFinder({
    loadModel,
    times: TIMES,
    open: () => {
      const w = new FakeWorker();
      if (answer) w.answer = answer;
      workers.push(w);
      return w as unknown as Worker;
    },
  });
  return { finder, workers, loadModel };
}

beforeEach(() => {
  vi.useFakeTimers();
  initRuntime(fakeApi().api);
});
afterEach(() => vi.useRealTimers());

describe("the face finder", () => {
  it("starts one worker for several looks, with the runtime it ships, and reports progress", async () => {
    const { finder, workers, loadModel } = setup();
    const shares: number[] = [];
    expect(await finder.find({ frame: frame(), max: 8 }, { onProgress: (s) => shares.push(s) })).toEqual([[1, 2]]);
    await finder.find({ frame: frame(), max: 8 });
    expect(workers).toHaveLength(1);
    expect(loadModel).toHaveBeenCalledTimes(1);
    expect(workers[0].sent.map((r) => r.kind)).toEqual(["init", "find", "find"]);
    expect(workers[0].sent[0]).toMatchObject({ runtimeUrl: "https://app.test/dist/litert/litert_wasm_internal.js" });
    expect(shares).toEqual([0.5]);
  });

  it("lets the worker go after a while without work, and starts another when asked", async () => {
    const { finder, workers } = setup();
    await finder.find({ frame: frame(), max: 1 });
    vi.advanceTimersByTime(TIMES.idleMs + 1);
    expect(workers[0].terminated).toBe(true);
    await finder.find({ frame: frame(), max: 1 });
    expect(workers).toHaveLength(2);
  });

  it("ends a worker that breaks or stops answering, says why, and works again after", async () => {
    let broken = true;
    const { finder, workers } = setup((r) => (r.kind === "init" ? [{ kind: "ready" }] : broken ? [{ kind: "error", id: r.id, message: "out of memory" }] : [{ kind: "faces", id: r.id, faces: [] }]));
    await expect(finder.find({ frame: frame(), max: 1 })).rejects.toThrow("The face model stopped: out of memory");
    expect(workers[0].terminated).toBe(true);
    broken = false;
    expect(await finder.find({ frame: frame(), max: 1 })).toEqual([]);

    const stuck = setup(() => []);
    const result = expect(stuck.finder.find({ frame: frame(), max: 1 })).rejects.toThrow("took too long");
    await vi.advanceTimersByTimeAsync(TIMES.startMs + 1);
    await result;
    expect(stuck.workers[0].terminated).toBe(true);
  });

  it("stops at once when cancelled", async () => {
    const { finder, workers } = setup((r) => (r.kind === "init" ? [{ kind: "ready" }] : []));
    const cancel = new AbortController();
    const result = expect(finder.find({ frame: frame(), max: 1 }, { signal: cancel.signal })).rejects.toThrow("aborted");
    await vi.advanceTimersByTimeAsync(1);
    cancel.abort();
    await result;
    expect(workers[0].terminated).toBe(true);
  });

  it("ends its worker with the extension", async () => {
    const { finder, workers } = setup();
    await finder.find({ frame: frame(), max: 1 });
    finder.dispose();
    expect(workers[0].terminated).toBe(true);
  });
});

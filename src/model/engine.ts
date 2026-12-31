// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// Finding faces with the landmark model in its worker. The worker starts when
// faces are asked for and ends after a minute without work, so the model's
// memory is held only while photos are being read. One that doesn't start, or
// doesn't answer, in its time is ended.

import { api } from "../rt";
import LandmarkWorker from "./landmark-worker?worker&inline";
import type { FindRequest, WorkerReply, WorkerRequest } from "./protocol";

export interface EngineTimes {
  startMs: number;
  /** The longest wait between two answers. */
  answerMs: number;
  idleMs: number;
}

export const ENGINE_TIMES: EngineTimes = { startMs: 60_000, answerMs: 60_000, idleMs: 60_000 };

export interface EngineOptions {
  /** Reads the model's bytes, each time a worker starts. */
  loadModel: () => Promise<ArrayBuffer>;
  open?: () => Worker;
  times?: EngineTimes;
}

export interface FindOptions {
  onProgress?(share: number): void;
  signal?: AbortSignal;
}

const failure = (message: string, values?: Readonly<Record<string, string>>) => new Error(api.i18n.t(message, values));

export class FaceFinder {
  private worker: Worker | null = null;
  private queue: Promise<unknown> = Promise.resolve();
  private idle: ReturnType<typeof setTimeout> | null = null;
  private next = 1;
  private ended = false;
  private readonly open: () => Worker;
  private readonly times: EngineTimes;

  constructor(private readonly options: EngineOptions) {
    this.open = options.open ?? (() => new LandmarkWorker({ name: "Portrait Tools face points" }));
    this.times = options.times ?? ENGINE_TIMES;
  }

  /** Sends `request` and waits for the reply `take` accepts, ending the worker
   *  on an error of its own, on `signal` and past `waitMs` without a word. */
  private ask<T>(worker: Worker, request: WorkerRequest, transfer: Transferable[], waitMs: number, take: (reply: WorkerReply) => { done: T } | null, signal?: AbortSignal): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      let timer: ReturnType<typeof setTimeout>;
      const settle = (act: () => void) => {
        clearTimeout(timer);
        signal?.removeEventListener("abort", stopped);
        act();
      };
      const giveUp = (error: Error) =>
        settle(() => {
          this.stop();
          reject(error);
        });
      const stopped = () => giveUp(new DOMException("aborted", "AbortError"));
      const wait = () => {
        timer = setTimeout(() => giveUp(failure("Finding the face took too long and was stopped.")), waitMs);
      };
      signal?.addEventListener("abort", stopped);
      wait();
      worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
        clearTimeout(timer);
        if (data.kind === "error") {
          giveUp(failure("The face model stopped: {reason}", { reason: data.message }));
          return;
        }
        const taken = take(data);
        if (taken) settle(() => resolve(taken.done));
        else wait();
      };
      worker.onerror = (e) => giveUp(failure("The face model stopped: {reason}", { reason: e.message || api.i18n.t("unknown error") }));
      worker.postMessage(request, transfer);
    });
  }

  private async ready(signal?: AbortSignal): Promise<Worker> {
    if (this.worker) return this.worker;
    const model = await this.options.loadModel();
    signal?.throwIfAborted();
    if (this.ended) throw failure("The face model was stopped.");
    const worker = this.open();
    this.worker = worker;
    const runtimeUrl = api.assetUrl("dist/litert/litert_wasm_internal.js");
    await this.ask(worker, { kind: "init", runtimeUrl, model }, [model], this.times.startMs, (r) => (r.kind === "ready" ? { done: true } : null), signal);
    return worker;
  }

  /** The faces in `request`'s frame, whose pixels go to the worker. */
  find(request: FindRequest, { onProgress, signal }: FindOptions = {}): Promise<number[][]> {
    const job = this.queue.then(async () => {
      signal?.throwIfAborted();
      if (this.idle) clearTimeout(this.idle);
      try {
        const worker = await this.ready(signal);
        const id = this.next++;
        return await this.ask(
          worker,
          { kind: "find", id, ...request },
          [request.frame.data.buffer],
          this.times.answerMs,
          (r) => {
            if (r.kind === "progress" && r.id === id) onProgress?.(r.share);
            return r.kind === "faces" && r.id === id ? { done: r.faces } : null;
          },
          signal,
        );
      } finally {
        this.idle = setTimeout(() => this.stop(), this.times.idleMs);
      }
    });
    this.queue = job.catch(() => undefined);
    return job;
  }

  private stop(): void {
    this.worker?.terminate();
    this.worker = null;
  }

  dispose(): void {
    this.ended = true;
    if (this.idle) clearTimeout(this.idle);
    this.stop();
  }
}

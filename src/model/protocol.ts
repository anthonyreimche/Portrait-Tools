// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// Messages between the window and the landmark model's worker.

import type { Frame, Square } from "./frame";

export interface FindRequest {
  frame: Frame;
  /** Look only here, in the frame's pixels; everywhere when left out. */
  square?: Square;
  /** The most faces wanted. */
  max: number;
}

export type WorkerRequest =
  | { kind: "init"; runtimeUrl: string; model: ArrayBuffer }
  | ({ kind: "find"; id: number } & FindRequest);

export type WorkerReply =
  | { kind: "ready" }
  | { kind: "progress"; id: number; share: number }
  /** Each face's 46 points, in source UV. */
  | { kind: "faces"; id: number; faces: number[][] }
  | { kind: "error"; id?: number; message: string };

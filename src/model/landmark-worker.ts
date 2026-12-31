// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// The landmark model's worker: LiteRT (Apache-2.0) on WebAssembly, loaded from
// the copy this extension ships in dist/litert, so a photo is read off the
// window's thread and on any computer, GPU or not. Built inline into the
// bundle, so it starts wherever the extension does.

import { Tensor, loadAndCompile, loadLiteRt, type CompiledModel } from "@litertjs/core";
import { findAll, findIn, type RunModel } from "./find";
import { INPUT } from "./frame";
import type { WorkerReply, WorkerRequest } from "./protocol";

const reply = (message: WorkerReply) => postMessage(message);
const reason = (e: unknown) => (e instanceof Error ? e.message : String(e));

let model: CompiledModel | null = null;

async function open(request: Extract<WorkerRequest, { kind: "init" }>): Promise<void> {
  const base = new URL(".", request.runtimeUrl).href;
  // LiteRT hands this object to its WebAssembly loader, which otherwise looks
  // for the binary beside this worker's blob: address.
  Object.assign(self, { Module: { locateFile: (name: string) => base + name, print: () => {}, printErr: () => {} } });
  // It asks for a graphics device of its own as it starts, even to run on the
  // processor; Develop needs that memory more.
  Object.defineProperty(navigator, "gpu", { value: { requestAdapter: async () => null } });
  await loadLiteRt(request.runtimeUrl);
  model = await loadAndCompile(new Uint8Array(request.model), { accelerator: "wasm" });
}

const run: RunModel = async (rgb) => {
  if (!model) throw new Error("the model isn't loaded");
  const image = new Tensor(rgb, [1, INPUT, INPUT, 3]);
  const out = await model.run({ image });
  try {
    return {
      points: Float32Array.from(out.landmarks_pixel.toTypedArray()),
      variances: Float32Array.from(out.landmarks_variances.toTypedArray()),
    };
  } finally {
    image.delete();
    for (const tensor of Object.values(out)) tensor.delete();
  }
};

async function find({ id, frame, square, max }: Extract<WorkerRequest, { kind: "find" }>): Promise<void> {
  const faces = square
    ? [await findIn(run, frame, square)].filter((f) => f !== null)
    : await findAll(run, frame, max, (share) => reply({ kind: "progress", id, share }));
  reply({ kind: "faces", id, faces: faces.map((f) => f.points) });
}

onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  if (data.kind === "init") {
    open(data).then(
      () => reply({ kind: "ready" }),
      (e: unknown) => reply({ kind: "error", message: reason(e) }),
    );
  } else {
    find(data).catch((e: unknown) => reply({ kind: "error", id: data.id, message: reason(e) }));
  }
};

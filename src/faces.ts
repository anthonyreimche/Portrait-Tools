// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// Putting faces on the photo: finding them with the model, which is
// downloaded the first time the person asks for it, and a box drawn round
// one, which starts from the plain shape and is fitted to the face when the
// model is there. Without the model, or where it isn't sure, the shape stays
// for the person to fit by its points.

import { addFaces, commit, readAll, updateFace } from "./edit";
import { FaceFinder } from "./model/engine";
import { MODEL } from "./model/file";
import { overlap, squareRound } from "./model/find";
import type { Frame } from "./model/frame";
import { AT_REST, MAX_FACES, type Face } from "./params";
import { api } from "./rt";
import type { CachedFile } from "./safelight";
import { boxOf, placed, type Box } from "./shape";
import { store } from "./store";

/** The photo is read at this size: a face a twentieth of it still fills a
 *  quarter of what the model sees. */
const FRAME_EDGE = 2048;
/** A drawn box is looked at with this much round it: the person draws the face, and the
 *  model wants the head. */
const DRAWN_MARGIN = 1.6;
/** Faces that overlap this much are the same face. */
const SAME = 0.3;

/** Whether `inner`'s middle lies in `box`: people draw boxes loosely. */
const holds = (box: Box, inner: Box): boolean => {
  const [x, y] = [(inner.x0 + inner.x1) / 2, (inner.y0 + inner.y1) / 2];
  return x > box.x0 && x < box.x1 && y > box.y0 && y < box.y1;
};

let file: CachedFile | null = null;
let finder: FaceFinder | null = null;
let abort: AbortController | null = null;

export function startFaces(): void {
  const kept = api.network.cachedFile(MODEL);
  file = kept;
  finder = new FaceFinder({ loadModel: () => kept.load() });
}

export function stopFaces(): void {
  abort?.abort();
  abort = null;
  finder?.dispose();
  finder = null;
  file = null;
}

export function cancelWork(): void {
  abort?.abort();
}

const develop = () => api.stores.useDevelopStore.getState();
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** The whole photo as it was shot, in linear light. */
async function readPhoto(): Promise<Frame> {
  const frame = await api.develop.captureFloatFrame(develop().params, { point: "mask", maxEdge: FRAME_EDGE });
  if (!frame) throw new Error(api.i18n.t("The photo couldn't be read. Try again once it has finished loading."));
  return { data: frame.data, width: frame.width, height: frame.height };
}

/** Runs `job` with its progress, Cancel and errors in the panel, unless one is
 *  running already. */
async function work(job: (signal: AbortSignal) => Promise<void>): Promise<void> {
  if (abort) return;
  const controller = new AbortController();
  abort = controller;
  store().setState({ work: { kind: "find", share: 0 }, error: null });
  try {
    await job(controller.signal);
  } catch (e) {
    if (!controller.signal.aborted) store().setState({ error: message(e) });
  } finally {
    if (abort === controller) abort = null;
    store().setState({ work: null });
  }
}

export function findFaces(): Promise<void> {
  return work(async (signal) => {
    const [kept, find] = [file, finder];
    if (!kept || !find) return;
    const photoId = develop().photoId;
    if ((await kept.status()) !== "ready") {
      store().setState({ work: { kind: "download", share: 0 } });
      await kept.download({ signal, onProgress: (received) => store().setState({ work: { kind: "download", share: received / MODEL.bytes } }) });
      store().setState({ work: { kind: "find", share: 0 } });
    }
    const frame = await readPhoto();
    const found = await find.find({ frame, max: MAX_FACES }, { signal, onProgress: (share) => store().setState({ work: { kind: "find", share } }) });
    if (signal.aborted || develop().photoId !== photoId) return;
    const there = readAll().map((f) => boxOf(f.points));
    const added = found.filter((points) => there.every((box) => overlap(box, boxOf(points)) < SAME)).map((points): Face => ({ points, settings: { ...AT_REST } }));
    const { t } = api.i18n;
    if (found.length === 0) {
      api.ui.notify({ message: t("No face found. Draw a box round a face with Place by Hand."), tone: "info" });
      return;
    }
    const count = addFaces(added);
    if (count > 0) commit("Find Faces", `${count} ${count === 1 ? "face" : "faces"}`);
    else api.ui.notify({ message: t("Every face found has its points already."), tone: "info" });
  });
}

/** Puts a face in a box the person drew, in source UV. */
export async function placeFace(box: Box): Promise<void> {
  const start: Face = { points: placed(box).map((v) => Math.round(v * 1e6) / 1e6), settings: { ...AT_REST } };
  if (addFaces([start]) === 0) {
    api.ui.notify({ message: api.i18n.t("A photo holds {max} faces.", { max: MAX_FACES }), tone: "info" });
    return;
  }
  const [kept, find] = [file, finder];
  const photoId = develop().photoId;
  const is = (f: Face) => f.points.every((v, i) => v === start.points[i]);
  await (kept && find && (await kept.status()) === "ready"
    ? work(async (signal) => {
        const frame = await readPhoto();
        const { width, height } = frame;
        const drawn = { x0: box.x0 * width, y0: box.y0 * height, x1: box.x1 * width, y1: box.y1 * height };
        const [points] = await find.find({ frame, square: squareRound(drawn, DRAWN_MARGIN), max: 1 }, { signal });
        // Only the shape as it was drawn is replaced: not one the person has
        // moved since, nor another face the look wandered to.
        if (points && develop().photoId === photoId && holds(box, boxOf(points))) {
          const index = readAll().findIndex(is);
          if (index >= 0) updateFace(index, { points });
        }
      })
    : undefined);
  if (develop().photoId === photoId) commit("Add Face");
}

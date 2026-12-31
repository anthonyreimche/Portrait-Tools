// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// How the panel, the points on the photo and the model change the photo's
// faces: a live write of them all, and one commit per gesture, one undo step.
// Undo's step names stay in English: they are saved with the edit.

import { facesPatch } from "./pack";
import { MAX_FACES, clampSetting, readFaces, type Face, type SliderSpec } from "./params";
import { api } from "./rt";
import { boxOf } from "./shape";
import { store } from "./store";

const develop = () => api.stores.useDevelopStore.getState();

export const readAll = (): Face[] => readFaces(develop().paramBag);

/** The uncropped photo's width over its height; null before its first frame. */
export function photoAspect(): number | null {
  const { width, height } = develop().sourceSize;
  return width > 0 && height > 0 ? width / height : null;
}

// A ten-thousandth of a pixel on the largest photo is more than enough, and
// keeps the sidecar short.
const rounded = (face: Face): Face => ({ ...face, points: face.points.map((v) => Math.round(v * 1e6) / 1e6) });

/** Writes the photo's faces, live. */
export function writeFaces(faces: readonly Face[]): void {
  const aspect = photoAspect();
  if (aspect !== null) develop().setDynParams(facesPatch(faces.map(rounded), aspect));
}

export function commit(label: string, detail?: string): void {
  void develop().commitEdit(`Portrait: ${label}`, { detail });
}

export function updateFace(index: number, patch: Partial<Face>): void {
  const faces = readAll();
  if (faces[index]) writeFaces(faces.map((f, i) => (i === index ? { ...f, ...patch } : f)));
}

export function setSetting(index: number, spec: SliderSpec, value: number): void {
  const face = readAll()[index];
  if (face) updateFace(index, { settings: { ...face.settings, [spec.key]: clampSetting(spec.key, value) } });
}

/** Adds faces, numbered from the photo's left with those there, and selects
 *  the first added. How many went in: a photo holds MAX_FACES. */
export function addFaces(added: readonly Face[]): number {
  const before = readAll();
  const fitting = added.slice(0, MAX_FACES - before.length);
  if (fitting.length === 0) return 0;
  const left = (f: Face) => boxOf(f.points).x0;
  const faces = [...before, ...fitting].sort((a, b) => left(a) - left(b));
  writeFaces(faces);
  store().setState({ selected: Math.min(...fitting.map((f) => faces.indexOf(f))) });
  return fitting.length;
}

export function deleteFace(index: number): void {
  const faces = readAll();
  if (!faces[index]) return;
  writeFaces(faces.filter((_, i) => i !== index));
  store().setState({ selected: Math.max(0, Math.min(index, faces.length - 2)) });
  commit("Delete Face", `Face ${index + 1}`);
}

/** Every face gone, as the panel header's reset. */
export function clearFaces(): void {
  const count = readAll().length;
  develop().setDynParams(facesPatch([], photoAspect() ?? 1));
  store().setState({ selected: 0 });
  commit("Reset", `${count} ${count === 1 ? "face" : "faces"} removed`);
}

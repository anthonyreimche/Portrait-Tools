// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// The param-bag contract. The photo's faces, their points and sliders, are one
// value ("faces", which only this extension reads); beside it go the numbers
// the two stages draw with, worked out from it on every write (pack.ts).

import { POINT_COUNT } from "./shape";

export const EXT_ID = "portrait-tools";
export const RETOUCH_ID = `${EXT_ID}.retouch`;
export const WARP_ID = `${EXT_ID}.warp`;
export const PANEL_ID = `${EXT_ID}.panel`;

export const MAX_FACES = 8;

export type SliderKey = "irises" | "whites" | "eyeSize" | "teeth" | "mouthWidth" | "smile" | "noseWidth" | "faceWidth" | "jaw" | "chin";
export type Settings = Record<SliderKey, number>;

export interface Face {
  /** shape.ts: 46 points as x, y pairs in source UV. */
  points: number[];
  settings: Settings;
}

export interface SliderSpec {
  key: SliderKey;
  group: "Eyes" | "Mouth" | "Nose" | "Face";
  label: string;
  tip: string;
  min: number;
  /** The undo step a drag of it makes. */
  history: string;
}

/** In panel order. Every one rests at 0 and ends at 100. */
export const SLIDERS: readonly SliderSpec[] = [
  { key: "irises", group: "Eyes", label: "Irises", tip: "Brightens the coloured part of the eyes and makes its colour a little richer", min: 0, history: "Irises" },
  { key: "whites", group: "Eyes", label: "Whites", tip: "Brightens the whites of the eyes and takes out redness", min: 0, history: "Eye Whites" },
  { key: "eyeSize", group: "Eyes", label: "Size", tip: "Makes the eyes larger or smaller", min: -100, history: "Eye Size" },
  { key: "teeth", group: "Mouth", label: "Whiten teeth", tip: "Takes the yellow out of the teeth and brightens them a little; lips and gums keep their colour", min: 0, history: "Whiten Teeth" },
  { key: "mouthWidth", group: "Mouth", label: "Width", tip: "Makes the mouth wider or narrower", min: -100, history: "Mouth Width" },
  { key: "smile", group: "Mouth", label: "Smile", tip: "Lifts or lowers the corners of the mouth", min: -100, history: "Smile" },
  { key: "noseWidth", group: "Nose", label: "Width", tip: "Makes the nose wider or narrower", min: -100, history: "Nose Width" },
  { key: "faceWidth", group: "Face", label: "Width", tip: "Makes the whole face wider or slimmer", min: -100, history: "Face Width" },
  { key: "jaw", group: "Face", label: "Jaw", tip: "Makes the jaw wider or slimmer", min: -100, history: "Jaw" },
  { key: "chin", group: "Face", label: "Chin", tip: "Makes the chin longer or shorter", min: -100, history: "Chin" },
];

export const GROUPS = ["Eyes", "Mouth", "Nose", "Face"] as const;

export const AT_REST: Settings = { irises: 0, whites: 0, eyeSize: 0, teeth: 0, mouthWidth: 0, smile: 0, noseWidth: 0, faceWidth: 0, jaw: 0, chin: 0 };

export const FACES_KEY = `${RETOUCH_ID}.faces`;

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

export function clampSetting(key: SliderKey, value: number): number {
  const min = SLIDERS.find((s) => s.key === key)?.min ?? 0;
  return Math.min(100, Math.max(min, Math.round(value)));
}

// The bag comes back from the sidecar's JSON, so a face is checked field by field.
function readFace(value: unknown): Face | null {
  if (typeof value !== "object" || value === null) return null;
  const { points, settings } = value as { points?: unknown; settings?: unknown };
  if (!Array.isArray(points) || points.length !== 2 * POINT_COUNT || !points.every(finite)) return null;
  const stored = (typeof settings === "object" && settings !== null ? settings : {}) as Partial<Record<SliderKey, unknown>>;
  const read = { ...AT_REST };
  for (const { key } of SLIDERS) {
    const v = stored[key];
    if (finite(v)) read[key] = clampSetting(key, v);
  }
  return { points, settings: read };
}

/** The photo's faces; one that isn't well formed is left out. */
export function readFaces(bag: Readonly<Record<string, unknown>>): Face[] {
  const value = bag[FACES_KEY];
  if (!Array.isArray(value)) return [];
  return value.map(readFace).filter((f) => f !== null).slice(0, MAX_FACES);
}

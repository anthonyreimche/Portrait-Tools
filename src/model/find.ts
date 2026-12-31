// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// Finding faces with the landmark model alone, as its publisher's own
// detectors do: the model answers for any square it is shown, so each answer
// says where to look more closely, and its own doubt tells a face from
// something else. The model is passed in as a function, so this runs the same
// in the worker and in a test.

import { cut, INPUT, type Frame, type Square } from "./frame";
import { MODEL_POINTS, facePoints } from "./points";
import type { Box } from "../shape";

/** The model on one square: its points as x, y in the square's INPUT pixels,
 *  and how unsure it is of each, as a variance in pixels squared. */
export type RunModel = (rgb: Uint8Array) => Promise<{ points: ArrayLike<number>; variances: ArrayLike<number> }>;

export interface Found {
  /** A face's 46 points, in source UV. */
  points: number[];
  /** The mean doubt over a point, as a share of the head's size. */
  doubt: number;
  /** The whole head, in the frame's pixels. */
  head: Box;
}

/** A head's square is this much wider than the head, as in the model's training. */
const MARGIN = 1.2;
const PASSES = 3;
/** Looks this alike need no other. */
const SETTLED = 0.95;
/** Past this doubt an answer isn't a face: portraits and a group of seven gave
 *  0.005 to 0.007, and everything else over 0.015. */
export const MAX_DOUBT = 0.012;
/** Heads that overlap this much are one. */
const SAME = 0.4;
/** How many squares the photo's long side is split into: for the faces in a
 *  portrait, then for those in a group. */
const NEAR = [1, 2] as const;
const FAR = [4] as const;
/** A head this much of the photo's long side makes it a portrait. */
const PORTRAIT = 0.3;
/** A small square's first look has to come at least this near to a face to be
 *  worth another. */
const HINT = 0.1;

export function overlap(a: Box, b: Box): number {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  if (w <= 0 || h <= 0) return 0;
  const area = (r: Box) => (r.x1 - r.x0) * (r.y1 - r.y0);
  return (w * h) / (area(a) + area(b) - w * h);
}

export function squareRound(box: Box, margin = MARGIN): Square {
  const size = margin * Math.max(box.x1 - box.x0, box.y1 - box.y0);
  return { x: (box.x0 + box.x1 - size) / 2, y: (box.y0 + box.y1 - size) / 2, size };
}

async function look(run: RunModel, frame: Frame, square: Square): Promise<Found | null> {
  const { points, variances } = await run(cut(frame, square));
  const scale = square.size / INPUT;
  const placed = new Float64Array(2 * MODEL_POINTS);
  const head = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  let doubt = 0;
  for (let i = 0; i < MODEL_POINTS; i++) {
    const x = square.x + points[2 * i] * scale;
    const y = square.y + points[2 * i + 1] * scale;
    placed[2 * i] = x / frame.width;
    placed[2 * i + 1] = y / frame.height;
    head.x0 = Math.min(head.x0, x);
    head.x1 = Math.max(head.x1, x);
    head.y0 = Math.min(head.y0, y);
    head.y1 = Math.max(head.y1, y);
    doubt += Math.sqrt(variances[i]) * scale;
  }
  const size = Math.max(head.x1 - head.x0, head.y1 - head.y0);
  if (!(size >= 8) || !Number.isFinite(doubt)) return null;
  return { points: facePoints(placed), doubt: doubt / MODEL_POINTS / size, head };
}

/** The face `square` holds, looked at again until the look settles; null when
 *  the model isn't sure there is one, or when `worth` says its first look isn't
 *  worth another. */
export async function findIn(run: RunModel, frame: Frame, square: Square, worth: (first: Found) => boolean = () => true): Promise<Found | null> {
  let last: Found | null = null;
  let next = square;
  for (let i = 0; i < PASSES; i++) {
    const found = await look(run, frame, next);
    if (!found || (last === null && !worth(found))) return null;
    const settled = last !== null && overlap(last.head, found.head) >= SETTLED;
    last = found;
    if (settled) break;
    next = squareRound(found.head);
  }
  return last && last.doubt <= MAX_DOUBT ? last : null;
}

/** The squares looked at for faces anywhere in a photo, each half over the next. */
export function windows(width: number, height: number, splits: readonly number[]): Square[] {
  const long = Math.max(width, height);
  return splits.flatMap((split) => {
    const size = long / split;
    const starts = (length: number): number[] => {
      if (length <= size) return [(length - size) / 2];
      const n = Math.ceil((length - size) / (size / 2)) + 1;
      return Array.from({ length: n }, (_, i) => ((length - size) * i) / (n - 1));
    };
    return starts(height).flatMap((y) => starts(width).map((x) => ({ x, y, size })));
  });
}

/** Every face the model is sure of, the surest first, at most `max`. */
export async function findAll(run: RunModel, frame: Frame, max: number, onProgress?: (share: number) => void): Promise<Found[]> {
  const long = Math.max(frame.width, frame.height);
  const near = windows(frame.width, frame.height, NEAR);
  const far = windows(frame.width, frame.height, FAR);
  const total = near.length + far.length;
  const found: Found[] = [];
  // A look at part of a face found already lands on that face.
  const isNew = ({ head }: Found): boolean => {
    const [x, y] = [(head.x0 + head.x1) / 2, (head.y0 + head.y1) / 2];
    return found.every((f) => x < f.head.x0 || x > f.head.x1 || y < f.head.y0 || y > f.head.y1);
  };
  const search = async (squares: readonly Square[], done: number, hint: number) => {
    for (const [i, square] of squares.entries()) {
      const face = await findIn(run, frame, square, (first) => first.doubt <= hint && isNew(first));
      if (face) found.push(face);
      onProgress?.((done + i + 1) / total);
    }
  };
  await search(near, 0, Infinity);
  if (!found.some(({ head }) => Math.max(head.x1 - head.x0, head.y1 - head.y0) > PORTRAIT * long)) await search(far, near.length, HINT);
  const kept: Found[] = [];
  for (const face of found.sort((a, b) => a.doubt - b.doubt)) {
    if (kept.length < max && kept.every((k) => overlap(k.head, face.head) < SAME)) kept.push(face);
  }
  return kept;
}

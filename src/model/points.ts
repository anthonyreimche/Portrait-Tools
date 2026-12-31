// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// Which of the landmark model's 729 points make a face's 46 (shape.ts). The
// numbers are places in the model's output.

import { POINT_COUNT } from "../shape";

export const MODEL_POINTS = 729;

const LEFT_EYE = [546, 544, 542, 554, 557, 552, 549, 548];
const RIGHT_EYE = [186, 183, 171, 173, 175, 177, 178, 181];
const LEFT_IRIS = [647, 648, 649, 650, 651, 652, 653, 654];
const RIGHT_IRIS = [291, 292, 293, 294, 295, 296, 297, 298];
const NOSE = [4, 1, 521, 150];
const OPENING = [668, 666, 311, 313, 315, 318, 320, 671];
const LIPS = [510, 128, 135, 137];
const OUTLINE = [467, 524, 478, 480, 107, 105, 104, 87, 85, 78];

/** A face's points from the model's `x, y` pairs. */
export function facePoints(model: ArrayLike<number>): number[] {
  const out: number[] = [];
  const take = (ids: readonly number[]) => ids.forEach((i) => out.push(model[2 * i], model[2 * i + 1]));
  // The iris is a ring of eight: its middle, and a point its mean radius to the right.
  const iris = (ring: readonly number[]) => {
    const x = ring.reduce((s, i) => s + model[2 * i], 0) / ring.length;
    const y = ring.reduce((s, i) => s + model[2 * i + 1], 0) / ring.length;
    const r = ring.reduce((s, i) => s + Math.hypot(model[2 * i] - x, model[2 * i + 1] - y), 0) / ring.length;
    out.push(x, y, x + r, y);
  };
  take(LEFT_EYE);
  iris(LEFT_IRIS);
  take(RIGHT_EYE);
  iris(RIGHT_IRIS);
  take(NOSE);
  take(OPENING);
  take(LIPS);
  take(OUTLINE);
  if (out.length !== 2 * POINT_COUNT) throw new Error(`a face has ${out.length / 2} points, not ${POINT_COUNT}`);
  return out;
}

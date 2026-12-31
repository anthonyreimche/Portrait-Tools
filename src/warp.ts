// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// The face-aware warp, as the geometry stage computes it (glsl.ts).
//
// It is a short list of local moves, each inside an ellipse that lines up with
// the face: scale about its middle, shift, or bend. A pixel's source position
// goes through them in turn, the face's outline first and its features after,
// so a feature is still found where its points are once the face round it has
// moved. Each move fades out as (1 - q²)³, smooth to the second derivative at
// its rim, and is small enough on its own never to fold, so no mix of settings
// can fold the photo either: a chain of maps without folds has none.
//
// Lengths are shares of the photo's height, so x runs from 0 to the aspect.

import type { Settings } from "./params";
import { CHIN, NOSE_BRIDGE, NOSE_TIP, SHAPES, at, middle, shapePoints, type Points, type Pt } from "./shape";

export interface Move {
  centre: Pt;
  /** The ellipse's radii, along the face and down it. */
  radii: Pt;
  /** The face's tilt: the direction of a line through its eyes. */
  axis: Pt;
  /** Shares of the distance from the middle added to the source position. */
  scaleX: number;
  scaleY: number;
  /** Lengths down the face: added to every point, and in proportion to the
   *  square of how far along the ellipse it is. */
  shift: number;
  bend: number;
}

/** What a slider at 100 does. */
export const STRENGTH = { faceWidth: 0.14, jaw: 0.17, chin: 0.07, noseWidth: 0.22, mouthWidth: 0.15, smile: 0.85, eyeSize: 0.2 } as const;

const fade = (q2: number): number => (q2 >= 1 ? 0 : (1 - q2) ** 3);

/** The moves a face's sliders ask for, in the order they run. */
export function movesOf(points: Points, settings: Settings, aspect: number): Move[] {
  const p = (i: number): Pt => {
    const uv = at(points, i);
    return { x: uv.x * aspect, y: uv.y };
  };
  const shape = (name: keyof typeof SHAPES): Pt[] => shapePoints(points, SHAPES[name]).map((uv) => ({ x: uv.x * aspect, y: uv.y }));
  const between = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y);

  const leftEye = shape("leftEye");
  const rightEye = shape("rightEye");
  const eyeLine = { x: middle(rightEye).x - middle(leftEye).x, y: middle(rightEye).y - middle(leftEye).y };
  const apart = Math.hypot(eyeLine.x, eyeLine.y);
  if (apart < 1e-6) return [];
  const axis = { x: eyeLine.x / apart, y: eyeLine.y / apart };

  const outline = shape("outline");
  const centre = middle([outline[0], outline[8], outline[2], outline[6]]);
  const halfWidth = Math.max(between(outline[0], outline[8]), between(outline[2], outline[6])) / 2;
  const height = between(outline[9], p(CHIN));
  const lower = between(p(NOSE_TIP), p(CHIN));
  const lips = shape("lips");
  const mouth = middle([lips[0], lips[2]]);
  const halfMouth = between(lips[0], lips[2]) / 2;
  const [, , leftWing, rightWing] = shape("nose");
  const halfNose = between(leftWing, rightWing) / 2;

  const moves: Move[] = [];
  const add = (move: Pick<Move, "centre" | "radii"> & Partial<Move>) => {
    const whole = { axis, scaleX: 0, scaleY: 0, shift: 0, bend: 0, ...move };
    const drawn = whole.scaleX !== 0 || whole.scaleY !== 0 || whole.shift !== 0 || whole.bend !== 0;
    if (drawn && whole.radii.x > 1e-6 && whole.radii.y > 1e-6) moves.push(whole);
  };
  const amount = (key: keyof typeof STRENGTH): number => (settings[key] / 100) * STRENGTH[key];

  add({ centre, radii: { x: 1.9 * halfWidth, y: 0.95 * height }, scaleX: -amount("faceWidth") });
  add({ centre: middle([outline[2], outline[6]]), radii: { x: 1.8 * halfWidth, y: 1.05 * lower }, scaleX: -amount("jaw") });
  add({ centre: p(CHIN), radii: { x: 1.2 * halfWidth, y: 0.9 * lower }, shift: -amount("chin") * height });
  add({ centre: middle([leftWing, rightWing]), radii: { x: 2.3 * halfNose, y: 1.1 * between(p(NOSE_BRIDGE), p(NOSE_TIP)) + halfNose }, scaleX: -amount("noseWidth") });
  add({ centre: mouth, radii: { x: 1.8 * halfMouth, y: 1.4 * halfMouth }, scaleX: -amount("mouthWidth") });
  add({ centre: mouth, radii: { x: 1.8 * halfMouth, y: 1.4 * halfMouth }, bend: amount("smile") * halfMouth });
  for (const eye of [leftEye, rightEye]) {
    const r = 2.1 * (between(eye[0], eye[4]) / 2);
    add({ centre: middle(eye), radii: { x: r, y: r }, scaleX: -amount("eyeSize"), scaleY: -amount("eyeSize") });
  }
  return moves;
}

/** Where the photo is read for the place `p`, both in height units. */
export function step(p: Pt, m: Move): Pt {
  const dx = p.x - m.centre.x;
  const dy = p.y - m.centre.y;
  const along = dx * m.axis.x + dy * m.axis.y;
  const down = -dx * m.axis.y + dy * m.axis.x;
  const qx = along / m.radii.x;
  const qy = down / m.radii.y;
  const w = fade(qx * qx + qy * qy);
  if (w === 0) return p;
  const a = w * m.scaleX * along;
  const d = w * (m.scaleY * down + m.shift + m.bend * qx * qx);
  return { x: p.x + a * m.axis.x - d * m.axis.y, y: p.y + a * m.axis.y + d * m.axis.x };
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Where the photo is read for a place on it, in source UV. A place on the
 *  photo never reads past its edge. */
export function warpUv(uv: Pt, moves: readonly Move[], aspect: number): Pt {
  if (moves.length === 0) return uv;
  const start = { x: uv.x * aspect, y: uv.y };
  let p = start;
  for (const m of moves) p = step(p, m);
  if (p === start) return uv;
  const out = { x: p.x / aspect, y: p.y };
  const onPhoto = uv.x >= 0 && uv.x <= 1 && uv.y >= 0 && uv.y <= 1;
  return onPhoto ? { x: clamp01(out.x), y: clamp01(out.y) } : out;
}

/** Where the part of the photo at `uv` shows: warpUv undone. Each move is
 *  undone by repeating it, which closes in on the answer because no move
 *  changes a distance by more than it. */
export function shownUv(uv: Pt, moves: readonly Move[], aspect: number): Pt {
  let p = { x: uv.x * aspect, y: uv.y };
  for (const m of [...moves].reverse()) {
    const goal = p;
    for (let i = 0; i < 40; i++) {
      const s = step(p, m);
      const ex = goal.x - s.x;
      const ey = goal.y - s.y;
      p = { x: p.x + ex, y: p.y + ey };
      if (Math.abs(ex) + Math.abs(ey) < 1e-9) break;
    }
  }
  return { x: p.x / aspect, y: p.y };
}

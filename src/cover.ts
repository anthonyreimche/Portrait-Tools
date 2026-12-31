// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// Which part of a face a pixel lies in, as the scene-linear stage computes it
// (glsl.ts): inside the eyelids, in the iris or beside it, and inside the
// opening between the lips, each with a soft rim. Closed eyes and lips have no
// inside, so they take no effect.

import { SHAPES, shapePoints, type Points, type Pt } from "./shape";

/** The soft rims, as shares of the eye's or the mouth's width, and of the iris's radius. */
export const RIM = { eye: 0.05, mouth: 0.05, iris: { from: 0.85, to: 1.15 } } as const;

export const smoothstep = (lo: number, hi: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

/** How far inside the closed line through `pts` a point is; negative outside. */
export function inside(p: Pt, pts: readonly Pt[]): number {
  let nearest = Infinity;
  let within = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [a, b] = [pts[i], pts[j]];
    const [ex, ey] = [b.x - a.x, b.y - a.y];
    const [wx, wy] = [p.x - a.x, p.y - a.y];
    const t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / Math.max(ex * ex + ey * ey, 1e-12)));
    nearest = Math.min(nearest, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
    if (a.y > p.y !== b.y > p.y && p.x < (ex * (p.y - a.y)) / ey + a.x) within = !within;
  }
  return within ? Math.sqrt(nearest) : -Math.sqrt(nearest);
}

/** The share of a pixel in the irises, the whites of the eyes and the opening
 *  between the lips, 0 to 1. */
export interface Cover {
  iris: number;
  white: number;
  mouth: number;
}

export function coverOf(points: Points, uv: Pt, aspect: number): Cover {
  const p = { x: uv.x * aspect, y: uv.y };
  const shape = (name: keyof typeof SHAPES): Pt[] => shapePoints(points, SHAPES[name]).map((q) => ({ x: q.x * aspect, y: q.y }));
  const open = (pts: readonly Pt[], share: number): number => {
    const rim = share * Math.hypot(pts[0].x - pts[4].x, pts[0].y - pts[4].y);
    return smoothstep(-rim, rim, inside(p, pts));
  };
  const cover = { iris: 0, white: 0, mouth: open(shape("opening"), RIM.mouth) };
  for (const [lids, ring] of [["leftEye", "leftIris"], ["rightEye", "rightIris"]] as const) {
    const [c, edge] = shape(ring);
    const r = Math.hypot(edge.x - c.x, edge.y - c.y);
    const eye = open(shape(lids), RIM.eye);
    const iris = 1 - smoothstep(RIM.iris.from * r, RIM.iris.to * r, Math.hypot(p.x - c.x, p.y - c.y));
    cover.iris = Math.max(cover.iris, eye * iris);
    cover.white = Math.max(cover.white, eye * (1 - iris));
  }
  return cover;
}

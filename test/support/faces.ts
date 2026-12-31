import { AT_REST, type Face, type Settings } from "../../src/params";
import { placed } from "../../src/shape";

/** A face of the starting shape in a box of the photo. */
export const face = (settings: Partial<Settings> = {}, box = { x0: 0.35, y0: 0.2, x1: 0.6, y1: 0.7 }): Face => ({
  points: placed(box),
  settings: { ...AT_REST, ...settings },
});

/** The same numbers every run. */
export function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

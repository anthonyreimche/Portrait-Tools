// The warp never folds, tears or jumps whatever the sliders say, moves each
// feature the way its slider reads, and can be undone for the handles.

import { describe, expect, it } from "vitest";
import { SLIDERS, type Settings, type SliderKey } from "../src/params";
import { CHIN, SHAPES, at, middle, shapePoints, type Pt } from "../src/shape";
import { movesOf, shownUv, warpUv } from "../src/warp";
import { face, seeded } from "./support/faces";

const ASPECT = 1.5;
const WARPS: SliderKey[] = ["eyeSize", "mouthWidth", "smile", "noseWidth", "faceWidth", "jaw", "chin"];

/** The most and least the warp stretches the photo round `uv`, and whether it
 *  keeps its hand: the singular values and sign of its slope there. */
function slope(uv: Pt, moves: ReturnType<typeof movesOf>) {
  const h = 1e-5;
  const f = (x: number, y: number) => {
    const p = warpUv({ x: x / ASPECT, y }, moves, ASPECT);
    return { x: p.x * ASPECT, y: p.y };
  };
  const [x, y] = [uv.x * ASPECT, uv.y];
  const a = f(x + h, y);
  const b = f(x - h, y);
  const c = f(x, y + h);
  const d = f(x, y - h);
  const [m, n, o, p] = [(a.x - b.x) / (2 * h), (c.x - d.x) / (2 * h), (a.y - b.y) / (2 * h), (c.y - d.y) / (2 * h)];
  const det = m * p - n * o;
  const s = Math.sqrt((m * m + n * n + o * o + p * p + Math.sqrt((m * m + n * n - o * o - p * p) ** 2 + 4 * (m * o + n * p) ** 2)) / 2);
  return { det, most: s, least: Math.abs(det) / s };
}

const extremes = (settings: Partial<Settings>, box?: Parameters<typeof face>[1]) => {
  const f = face(settings, box);
  const moves = movesOf(f.points, f.settings, ASPECT);
  let most = 0;
  let least = Infinity;
  let det = Infinity;
  for (let i = 0; i <= 90; i++) {
    for (let j = 0; j <= 90; j++) {
      const s = slope({ x: 0.2 + 0.55 * (i / 90), y: 0.05 + 0.9 * (j / 90) }, moves);
      most = Math.max(most, s.most);
      least = Math.min(least, s.least);
      det = Math.min(det, s.det);
    }
  }
  return { most, least, det };
};

describe("the warp", () => {
  it.each(WARPS.flatMap((key) => [[key, 100], [key, -100]] as const))("%s at %i keeps every part of the photo in proportion", (key, value) => {
    const { most, least } = extremes({ [key]: value });
    expect(most).toBeLessThan(1.5);
    expect(least).toBeGreaterThan(0.6);
  });

  it("never folds, on any mix of settings", () => {
    const next = seeded(7);
    let worst = Infinity;
    let most = 0;
    for (let n = 0; n < 60; n++) {
      const settings = Object.fromEntries(WARPS.map((k) => [k, next() < 0.5 ? (next() < 0.5 ? -100 : 100) : 200 * next() - 100]));
      const e = extremes(settings);
      worst = Math.min(worst, e.det);
      most = Math.max(most, e.most);
    }
    expect(worst).toBeGreaterThan(0.25);
    expect(most).toBeLessThan(2);
  });

  it("does nothing at rest, and nothing away from the face", () => {
    const rest = face();
    expect(movesOf(rest.points, rest.settings, ASPECT)).toEqual([]);
    const f = face({ faceWidth: 100, jaw: 100, chin: 100 });
    const far = { x: 0.95, y: 0.95 };
    expect(warpUv(far, movesOf(f.points, f.settings, ASPECT), ASPECT)).toEqual(far);
  });

  it("moves each feature the way its slider reads", () => {
    const width = (key: SliderKey, a: number, b: number) => {
      const f = face({ [key]: 100 });
      const moves = movesOf(f.points, f.settings, ASPECT);
      const apart = (p: Pt, q: Pt) => Math.hypot((p.x - q.x) * ASPECT, p.y - q.y);
      const [p, q] = [at(f.points, a), at(f.points, b)];
      return apart(shownUv(p, moves, ASPECT), shownUv(q, moves, ASPECT)) / apart(p, q);
    };
    const { leftEye, rightEye, nose, lips, outline } = SHAPES;
    expect(width("eyeSize", leftEye.start, leftEye.start + 4)).toBeGreaterThan(1.08);
    expect(width("eyeSize", rightEye.start, rightEye.start + 4)).toBeGreaterThan(1.08);
    expect(width("noseWidth", nose.start + 2, nose.start + 3)).toBeGreaterThan(1.08);
    expect(width("mouthWidth", lips.start, lips.start + 2)).toBeGreaterThan(1.04);
    expect(width("faceWidth", outline.start, outline.start + 8)).toBeGreaterThan(1.03);
    expect(width("jaw", outline.start + 2, outline.start + 6)).toBeGreaterThan(1.05);

    const moved = (key: SliderKey, i: number) => {
      const f = face({ [key]: 100 });
      const p = at(f.points, i);
      return shownUv(p, movesOf(f.points, f.settings, ASPECT), ASPECT).y - p.y;
    };
    expect(moved("smile", lips.start)).toBeLessThan(-0.004);
    expect(moved("smile", lips.start + 2)).toBeLessThan(-0.004);
    expect(moved("chin", CHIN)).toBeGreaterThan(0.02);
  });

  it("follows a tilted face", () => {
    const f = face({ mouthWidth: 100 });
    const c = middle(shapePoints(f.points, SHAPES.outline));
    const turned = { ...f, points: f.points.map((_, k) => {
      const p = at(f.points, k >> 1);
      const [dx, dy] = [(p.x - c.x) * ASPECT, p.y - c.y];
      const [cos, sin] = [Math.cos(0.6), Math.sin(0.6)];
      return k % 2 ? c.y + dx * sin + dy * cos : c.x + (dx * cos - dy * sin) / ASPECT;
    }) };
    const spread = (points: number[]) => {
      const moves = movesOf(points, f.settings, ASPECT);
      const [a, b] = [shownUv(at(points, 32), moves, ASPECT), shownUv(at(points, 34), moves, ASPECT)];
      return Math.hypot((a.x - b.x) * ASPECT, a.y - b.y);
    };
    expect(spread(turned.points)).toBeCloseTo(spread(f.points), 6);
  });

  it("is undone for the handles, to a hundredth of a pixel on a large photo", () => {
    const f = face({ faceWidth: 100, jaw: -100, chin: 100, smile: 100, mouthWidth: -100, noseWidth: 100, eyeSize: 100 });
    const moves = movesOf(f.points, f.settings, ASPECT);
    for (let i = 0; i < 46; i++) {
      const p = at(f.points, i);
      const back = warpUv(shownUv(p, moves, ASPECT), moves, ASPECT);
      expect(Math.hypot(back.x - p.x, back.y - p.y)).toBeLessThan(1e-6);
    }
  });

  it("reads the photo's own edge past which there is none", () => {
    const f = face({ chin: -100, faceWidth: -100 }, { x0: 0, y0: 0.5, x1: 0.3, y1: 1 });
    const moves = movesOf(f.points, f.settings, ASPECT);
    for (const uv of [{ x: 0.15, y: 1 }, { x: 0, y: 0.8 }]) {
      const s = warpUv(uv, moves, ASPECT);
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeLessThanOrEqual(1);
    }
  });

  it("has a strength for every warp slider", () => {
    expect(SLIDERS.filter((s) => s.min < 0).map((s) => s.key).sort()).toEqual([...WARPS].sort());
  });
});

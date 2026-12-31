// Finding faces around the model: what it is shown, how a look closes in on a
// face, and when an answer is not one. The model is a stand-in that "sees"
// bright discs.

import { describe, expect, it } from "vitest";
import { cut, INPUT, type Frame } from "../src/model/frame";
import { MAX_DOUBT, findAll, findIn, overlap, squareRound, windows, type RunModel } from "../src/model/find";
import { MODEL_POINTS, facePoints } from "../src/model/points";
import { POINT_COUNT } from "../src/shape";

interface Disc {
  x: number;
  y: number;
  r: number;
}

function photo(width: number, height: number, discs: readonly Disc[], light = 0.8): Frame {
  const data = new Float32Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const v = discs.some((d) => Math.hypot(x - d.x, y - d.y) < d.r) ? light : light * 0.02;
      data.set([v, v, v, 1], 4 * (y * width + x));
    }
  }
  return { data, width, height };
}

/** Points spread round the bright part of what it is shown. It is sure of a
 *  whole disc alone: not of one cut off by the edge, nor of two at once. */
const seer: RunModel = async (rgb) => {
  const box = { x0: INPUT, y0: INPUT, x1: 0, y1: 0 };
  let lit = 0;
  for (let i = 0; i < INPUT * INPUT; i++) {
    if (rgb[3 * i] < 128) continue;
    lit++;
    const [x, y] = [i % INPUT, Math.floor(i / INPUT)];
    box.x0 = Math.min(box.x0, x);
    box.x1 = Math.max(box.x1, x);
    box.y0 = Math.min(box.y0, y);
    box.y1 = Math.max(box.y1, y);
  }
  const sure = lit > 200;
  const [w, h] = sure ? [box.x1 - box.x0, box.y1 - box.y0] : [INPUT / 2, INPUT / 2];
  const [cx, cy] = sure ? [(box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2] : [INPUT / 2, INPUT / 2];
  const fill = lit / Math.max(1, w * h);
  const points = Array.from({ length: MODEL_POINTS }, (_, i) => {
    const a = (2 * Math.PI * i) / MODEL_POINTS;
    return [cx + (w / 2) * Math.cos(a), cy + (h / 2) * Math.sin(a)];
  }).flat();
  const whole = box.x0 > 0 && box.y0 > 0 && box.x1 < INPUT - 1 && box.y1 < INPUT - 1;
  const doubt = sure && whole && Math.abs(fill - Math.PI / 4) < 0.08 && Math.abs(w / h - 1) < 0.1 ? MAX_DOUBT / 3 : MAX_DOUBT * 3;
  return { points, variances: new Array(MODEL_POINTS).fill((doubt * Math.max(w, h)) ** 2) };
};

describe("what the model is shown", () => {
  it("is the square asked for, with black past the photo's edge", () => {
    const frame = photo(200, 100, [{ x: 100, y: 50, r: 400 }]);
    const rgb = cut(frame, { x: 0, y: -50, size: 200 });
    const at = (x: number, y: number) => rgb[3 * (y * INPUT + x)];
    expect(at(224, 20)).toBe(0);
    expect(at(224, 224)).toBeGreaterThan(200);
  });

  it("is as bright from a dark photo as from a light one", () => {
    const disc = [{ x: 50, y: 50, r: 30 }];
    const [dark, light] = [0.2, 0.8].map((v) => cut(photo(100, 100, disc, v), { x: 0, y: 0, size: 100 })[3 * (224 * INPUT + 224)]);
    expect(Math.abs(dark - light)).toBeLessThan(3);
  });

  it("averages what it shrinks", () => {
    const frame: Frame = { width: 1792, height: 1792, data: new Float32Array(1792 * 1792 * 4) };
    for (let i = 0; i < 1792 * 1792; i++) frame.data.fill(i % 2 ? 0.8 : 0, 4 * i, 4 * i + 3);
    const rgb = cut(frame, { x: 0, y: 0, size: 1792 });
    const mid = [...rgb.slice(3 * INPUT * 200 + 30, 3 * INPUT * 200 + 300)];
    expect(Math.max(...mid) - Math.min(...mid)).toBeLessThan(3);
  });
});

describe("findIn", () => {
  it("closes in on a face from a loose square, and gives its points in source UV", async () => {
    const disc = { x: 300, y: 200, r: 60 };
    const found = await findIn(seer, photo(800, 500, [disc]), { x: 100, y: 0, size: 500 });
    expect(found?.points).toHaveLength(2 * POINT_COUNT);
    expect(overlap(found!.head, { x0: 240, y0: 140, x1: 360, y1: 260 })).toBeGreaterThan(0.93);
  });

  it("finds nothing where the model doubts", async () => {
    expect(await findIn(seer, photo(400, 400, []), { x: 0, y: 0, size: 400 })).toBeNull();
  });
});

describe("findAll", () => {
  it("covers the whole photo with squares that overlap by half", () => {
    const all = windows(1500, 1000, [1, 2, 4]);
    expect(all[0].size).toBe(1500);
    for (const size of [750, 375]) {
      const row = all.filter((s) => s.size === size && s.y === 0).map((s) => s.x);
      expect(row[0]).toBe(0);
      expect(row.at(-1)).toBeCloseTo(1500 - size, 6);
      for (let i = 1; i < row.length; i++) expect(row[i] - row[i - 1]).toBeLessThanOrEqual(size / 2 + 1e-6);
    }
  });

  it("gives each face once, and at most as many as asked for", async () => {
    const discs = [{ x: 130, y: 150, r: 45 }, { x: 420, y: 160, r: 50 }];
    const frame = photo(560, 300, discs);
    const shares: number[] = [];
    const found = await findAll(seer, frame, 8, (s) => shares.push(s));
    expect(found.map((f) => Math.round((f.head.x0 + f.head.x1) / 20) * 10).sort((a, b) => a - b)).toEqual([130, 420]);
    expect(shares.at(-1)).toBe(1);
    expect(await findAll(seer, frame, 1)).toHaveLength(1);
  }, 60_000);

  it("looks no closer once a face fills a good part of the photo", async () => {
    let looks = 0;
    const counted: RunModel = (rgb) => (looks++, seer(rgb));
    const found = await findAll(counted, photo(300, 300, [{ x: 150, y: 150, r: 80 }]), 8);
    expect(found).toHaveLength(1);
    // The nine or ten near squares, and the two closer looks at the one face.
    expect(looks).toBeLessThanOrEqual(13);
  }, 60_000);
});

describe("the model's points", () => {
  it("make a face's, the iris as its middle and a point on its edge", () => {
    const model = Array.from({ length: 2 * MODEL_POINTS }, (_, i) => i);
    expect(facePoints(model)).toHaveLength(2 * POINT_COUNT);
    [647, 648, 649, 650, 651, 652, 653, 654].forEach((i, k) => {
      model[2 * i] = 10 + 3 * Math.cos((k * Math.PI) / 4);
      model[2 * i + 1] = 20 + 3 * Math.sin((k * Math.PI) / 4);
    });
    const [x, y, ex, ey] = facePoints(model).slice(16, 20);
    expect([x, y, ex, ey].map((v) => Math.round(v * 1e6) / 1e6)).toEqual([10, 20, 13, 20]);
  });

  it("looks a little wider than the head", () => {
    expect(squareRound({ x0: 0, y0: 0, x1: 100, y1: 50 })).toEqual({ x: -10, y: -35, size: 120 });
  });
});

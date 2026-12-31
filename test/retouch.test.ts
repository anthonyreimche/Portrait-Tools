// Eyes and teeth: what each slider does to the colours it is for, what it
// leaves alone, and that near colours stay near in the worst case.

import { describe, expect, it } from "vitest";
import { fromOklab, oklab, retouch, type Reach, type Rgb } from "../src/retouch";
import { seeded } from "./support/faces";

const NONE: Reach = { irises: 0, whites: 0, teeth: 0 };
const chroma = (rgb: Rgb) => Math.hypot(oklab(rgb)[1], oklab(rgb)[2]);
/** A colour by its lightness and its a and b over that lightness, as measured
 *  on portraits. */
const colour = (L: number, a: number, b: number) => fromOklab([L, a * L, b * L]);
const TOOTH = colour(0.85, 0.015, 0.09);
const LIP = colour(0.58, 0.13, 0.07);
const GUM = colour(0.62, 0.15, 0.05);
const RED_WHITE = colour(0.7, 0.06, 0.04);
const IRIS = colour(0.35, 0.05, 0.12);

describe("whiten teeth", () => {
  it("takes out the yellow and lightens", () => {
    const out = retouch(TOOTH, { ...NONE, teeth: 1 });
    expect(chroma(out) / chroma(TOOTH)).toBeLessThan(0.4);
    expect(oklab(out)[0]).toBeGreaterThan(oklab(TOOTH)[0] * 1.02);
  });
  it.each([["lips", LIP], ["gums", GUM]] as const)("leaves %s nearly as they were", (_, c) => {
    const [was, is] = [oklab(c), oklab(retouch(c, { ...NONE, teeth: 1 }))];
    expect(Math.hypot(is[0] - was[0], is[1] - was[1], is[2] - was[2])).toBeLessThan(0.02);
  });
});

describe("eyes", () => {
  it("brightens an iris by most of a stop and keeps its hue", () => {
    const out = retouch(IRIS, { ...NONE, irises: 1 });
    expect(out[1] / IRIS[1]).toBeGreaterThan(1.8);
    const hue = (c: Rgb) => Math.atan2(oklab(c)[2], oklab(c)[1]);
    expect(hue(out)).toBeCloseTo(hue(IRIS), 6);
  });
  it("takes the redness out of the whites", () => {
    expect(chroma(retouch(RED_WHITE, { ...NONE, whites: 1 })) / chroma(RED_WHITE)).toBeLessThan(0.4);
  });
  it("leaves a catchlight past white alone", () => {
    const light: Rgb = [2, 2, 2];
    retouch(light, { ...NONE, irises: 1 }).forEach((v) => expect(v).toBeCloseTo(2, 5));
  });
});

describe("the picture stays smooth", () => {
  const next = seeded(11);
  /** Any colour a face holds, and a little beyond. */
  const anyColour = (): [number, number, number] => {
    const L = 0.08 + 1.1 * next();
    const h = 2 * Math.PI * next();
    const c = 0.28 * next() * L;
    return [L, c * Math.cos(h), c * Math.sin(h)];
  };
  const REACHES: Reach[] = [
    { ...NONE, teeth: 1 },
    { ...NONE, irises: 1 },
    { ...NONE, whites: 1 },
    ...Array.from({ length: 5 }, () => {
      const iris = next();
      return { irises: iris, whites: 1 - iris, teeth: 0 };
    }),
  ];

  it("near colours stay near: never pulled more than twice as far apart", () => {
    let worst = { by: 0, at: "" };
    for (const reach of REACHES) {
      for (let n = 0; n < 6000; n++) {
        const from = anyColour();
        const turn = [next() - 0.5, next() - 0.5, next() - 0.5];
        const size = 1e-4 / Math.hypot(...turn);
        const near: Rgb = [from[0] + turn[0] * size, from[1] + turn[1] * size, from[2] + turn[2] * size];
        const [p, q] = [oklab(retouch(fromOklab(from), reach)), oklab(retouch(fromOklab(near), reach))];
        const by = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / 1e-4;
        if (by > worst.by) worst = { by, at: `${from.map((v) => v.toFixed(3))} ${JSON.stringify(reach)}` };
      }
    }
    console.log(`worst stretch ${worst.by.toFixed(3)} at ${worst.at}`);
    expect(worst.by).toBeLessThan(2);
  });

  it("a drag acts evenly", () => {
    for (const [key, c] of [["teeth", TOOTH], ["irises", IRIS], ["whites", RED_WHITE]] as const) {
      const steps: number[] = [];
      let before = oklab(c);
      for (let i = 1; i <= 100; i++) {
        const now = oklab(retouch(c, { ...NONE, [key]: i / 100 }));
        steps.push(Math.hypot(now[0] - before[0], now[1] - before[1], now[2] - before[2]));
        before = now;
      }
      expect(Math.max(...steps) / (steps.reduce((s, v) => s + v) / 100), key).toBeLessThan(2);
    }
  });

  it("brighter stays brighter", () => {
    for (const reach of REACHES) {
      let last = -1;
      for (let v = 0; v < 3; v += 0.002) {
        const y = retouch([v, v, v], reach)[1];
        expect(y).toBeGreaterThan(last);
        last = y;
      }
    }
  });

  it("changes nothing at rest, colours outside the screen's range and negatives included", () => {
    for (const c of [[1.8, 0.4, -0.05], [0, 0, 0], [-0.02, 0.01, 0.3], TOOTH] as Rgb[]) {
      retouch(c, NONE).forEach((v, i) => expect(v).toBeCloseTo(c[i], 6));
    }
  });
});

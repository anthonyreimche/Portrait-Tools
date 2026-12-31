// The stages on the real renderer. Run via `npm run test:gpu` (run.cjs copies
// this file into a SafeLight checkout and runs it under its headless Chromium
// + SwiftShader rig). What the CPU suite cannot check:
//  - installing Portrait Tools changes no photo: without faces, and with faces
//    whose sliders are at rest, every frame is bit-identical with and without
//    it, on process versions 1, 2 and 3;
//  - the warp reads each pixel where warp.ts says, and the eyes and teeth
//    come out as cover.ts and retouch.ts compute them, at every pixel;
//  - eight faces with every slider moved draw a 4096 px frame.

import { describe, expect, it } from "vitest";
import { coverOf } from "@pt/cover";
import { allMoves, facesPatch } from "@pt/pack";
import { AT_REST, MAX_FACES, type Face, type Settings } from "@pt/params";
import { retouch, type Rgb } from "@pt/retouch";
import { placed, type Box } from "@pt/shape";
import { retouchStage, warpStage } from "@pt/stages";
import { warpUv } from "@pt/warp";
import { CURRENT_PROCESS_VERSION } from "@/catalog/process-version";
import type { DevelopParams } from "@/catalog/types";
import type { ProcessingStageContribution } from "@/extensions/types";
import type { ResolvedPipeline } from "@/rendering/webgl/renderer";
import { LINEAR_PROBE_PIPELINE, OPEN_PROBE, builtinStages, floatImage, identityParams, withRenderer } from "@/rendering/webgl/webgl.test-support";

const W = 192;
const H = 128;
const ASPECT = W / H;
const SCENE_SPACE = { encoding: "linear", primaries: "rec709" } as const;
const AS_DRAWN = { encoding: "perceptual", primaries: "rec709" } as const;

const face = (settings: Partial<Settings>, box: Box = { x0: 0.2, y0: 0.05, x1: 0.75, y1: 0.95 }): Face => ({
  points: placed(box),
  settings: { ...AT_REST, ...settings },
});

/** Red and green say where a pixel was read; blue is flat. */
const PLACES = floatImage(W, H, (x, y) => [0.1 + (0.5 * (x + 0.5)) / W, 0.1 + (0.5 * (y + 0.5)) / H, 0.3]);
/** Skin, tooth, vein and iris colours in turn, dark to light. */
const COLOURS = floatImage(W, H, (x, y) => {
  const v = 0.02 * 45 ** ((x % 24) / 23);
  const warm = ((y % 16) / 15) * 0.8;
  return [v * (1 + 0.4 * warm), v, v * (1 - 0.7 * warm)];
});

type Bag = Record<string, unknown>;

interface RenderOptions {
  stages?: ProcessingStageContribution[];
  pipeline?: ResolvedPipeline;
  params?: Partial<DevelopParams>;
  point?: "scene" | "pre-output";
  image?: ReturnType<typeof floatImage>;
}

function frames(bags: Record<string, Bag>, o: RenderOptions = {}): Record<string, Float32Array> {
  const { stages = [warpStage(), retouchStage()], pipeline = OPEN_PROBE, point = "scene", image = COLOURS } = o;
  const out: Record<string, Float32Array> = {};
  withRenderer({ stages: [...builtinStages().filter((s) => point === "pre-output" || s.extensionId !== "safelight.basic"), ...stages], pipeline, processVersionCap: 3 }, (renderer) => {
    renderer.setImage(image);
    renderer.setParams(identityParams({ processVersion: CURRENT_PROCESS_VERSION, ...o.params }));
    for (const [name, bag] of Object.entries(bags)) {
      renderer.setContributedParams(bag);
      const frame = renderer.readFloatFrame(point, Infinity, point === "scene" ? SCENE_SPACE : AS_DRAWN);
      if (!frame) throw new Error(`no frame for ${name}`);
      out[name] = frame.data;
    }
  });
  return out;
}

const pixel = (data: Float32Array, k: number): Rgb => [data[4 * k], data[4 * k + 1], data[4 * k + 2]];
const differing = (a: Float32Array, b: Float32Array) => a.reduce((n, v, i) => (v === b[i] ? n : n + 1), 0);
const uvOf = (k: number) => ({ x: ((k % W) + 0.5) / W, y: (Math.floor(k / W) + 0.5) / H });

describe("photos are unchanged by installing Portrait Tools", () => {
  it.each([1, 2, 3])("version %i: bit-identical without faces and with faces at rest", (processVersion) => {
    for (const params of [{}, { exposure: 1.3, highlights: -60, shadows: 40 }]) {
      const o = { pipeline: LINEAR_PROBE_PIPELINE, params: { processVersion, ...params }, point: "pre-output" as const };
      const without = frames({ without: {} }, { ...o, stages: [] }).without;
      const installed = frames({ empty: {}, resting: facesPatch([face({})], ASPECT) }, o);
      expect(differing(installed.empty, without)).toBe(0);
      expect(differing(installed.resting, without)).toBe(0);
    }
  });
});

describe("the warp", () => {
  const CASES: [string, Partial<Settings>][] = [
    ["eyes", { eyeSize: 100 }],
    ["mouth", { mouthWidth: -100, smile: 100 }],
    ["nose", { noseWidth: 100 }],
    ["outline", { faceWidth: -100, jaw: -100, chin: 100 }],
    ["everything", { eyeSize: 80, mouthWidth: 60, smile: 70, noseWidth: -90, faceWidth: -50, jaw: 100, chin: -80 }],
  ];
  const bags = Object.fromEntries(CASES.map(([name, s]) => [name, facesPatch([face(s)], ASPECT)]));
  const rendered = frames(bags, { image: PLACES });

  it.each(CASES)("reads each pixel where the model says: %s", (name, settings) => {
    const moves = allMoves([face(settings)], ASPECT);
    let worst = 0;
    let moved = 0;
    for (let k = 0; k < W * H; k++) {
      const uv = uvOf(k);
      const s = warpUv(uv, moves, ASPECT);
      if (s.x < 0.5 / W || s.x > 1 - 0.5 / W || s.y < 0.5 / H || s.y > 1 - 0.5 / H) continue;
      const [r, g] = pixel(rendered[name], k);
      moved = Math.max(moved, Math.hypot((s.x - uv.x) * W, (s.y - uv.y) * H));
      worst = Math.max(worst, Math.abs((r - 0.1) / 0.5 - s.x) * W, Math.abs((g - 0.1) / 0.5 - s.y) * H);
    }
    console.log(`[pt-gpu] ${name}: moves up to ${moved.toFixed(2)} px, worst error ${worst.toFixed(4)} px`);
    expect(moved).toBeGreaterThan(0.9);
    expect(worst).toBeLessThan(0.12);
  });
});

describe("eyes and teeth", () => {
  const idle = frames({ idle: {} }).idle;
  const CASES: [string, Face[]][] = [
    ["irises", [face({ irises: 100 })]],
    ["whites", [face({ whites: 100 })]],
    ["teeth", [face({ teeth: 100 })]],
    ["all at once", [face({ irises: 60, whites: 80, teeth: 70 })]],
    ["two faces, one at rest between", [face({ teeth: 100 }, { x0: 0, y0: 0, x1: 0.4, y1: 0.9 }), face({}, { x0: 0.3, y0: 0, x1: 0.7, y1: 0.9 }), face({ irises: 100, whites: 40 }, { x0: 0.55, y0: 0, x1: 0.98, y1: 1 })]],
  ];
  const rendered = frames(Object.fromEntries(CASES.map(([name, faces]) => [name, facesPatch(faces, ASPECT)])));

  it.each(CASES)("come out as the model computes them: %s", (name, faces) => {
    let worst = 0;
    let where = "";
    let change = 0;
    for (let k = 0; k < W * H; k++) {
      const input = pixel(idle, k);
      const reach = { irises: 0, whites: 0, teeth: 0 };
      for (const { points, settings } of faces) {
        const c = coverOf(points, uvOf(k), ASPECT);
        reach.irises = Math.max(reach.irises, (c.iris * settings.irises) / 100);
        reach.whites = Math.max(reach.whites, (c.white * settings.whites) / 100);
        reach.teeth = Math.max(reach.teeth, (c.mouth * settings.teeth) / 100);
      }
      const want = reach.irises + reach.whites + reach.teeth > 0 ? retouch(input, reach) : input;
      const got = pixel(rendered[name], k);
      const scale = Math.max(1e-3, ...input.map(Math.abs), ...want.map(Math.abs));
      for (let c = 0; c < 3; c++) {
        change = Math.max(change, Math.abs(want[c] - input[c]) / scale);
        const e = Math.abs(got[c] - want[c]) / scale;
        if (e > worst) {
          worst = e;
          where = `(${k % W},${Math.floor(k / W)}) ch${c}: in ${input[c].toFixed(5)} gpu ${got[c].toFixed(5)} model ${want[c].toFixed(5)}`;
        }
      }
    }
    console.log(`[pt-gpu] ${name}: worst relative error ${worst.toExponential(2)} at ${where}`);
    expect(change).toBeGreaterThan(0.1);
    expect(worst).toBeLessThan(2e-3);
  });
});

describe("cost", () => {
  it("draws a 4096 px frame with eight faces and every slider moved, finite everywhere", () => {
    const big = floatImage(4096, 2731, (x, y) => {
      const v = 0.05 + 0.6 * (x / 4096) * (0.5 + 0.5 * Math.sin(y * 0.01));
      return [v, v * 0.9, v * 0.8];
    });
    const all = Object.fromEntries(Object.keys(AT_REST).map((k, i) => [k, i % 2 ? 100 : 60])) as Settings;
    const faces = Array.from({ length: MAX_FACES }, (_, i) => face(all, { x0: (i % 4) * 0.25, y0: i < 4 ? 0 : 0.5, x1: (i % 4) * 0.25 + 0.2, y1: i < 4 ? 0.45 : 0.95 }));
    const out = frames({ full: facesPatch(faces, 4096 / 2731) }, { image: big }).full;
    expect(out.every(Number.isFinite)).toBe(true);
  });
});

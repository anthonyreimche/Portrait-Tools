// What the stages declare, and that the numbers packed for them are the faces'.

import { describe, expect, it } from "vitest";
import { MAX_MOVES, allMoves, facesPatch, retouchKey, warpKey } from "../src/pack";
import { EXT_ID, FACES_KEY, MAX_FACES, readFaces } from "../src/params";
import { retouchStage, warpStage } from "../src/stages";
import { face } from "./support/faces";

const ALL = { irises: 100, whites: 50, eyeSize: 10, teeth: 30, mouthWidth: 10, smile: 10, noseWidth: 10, faceWidth: 10, jaw: 10, chin: 10 };

describe("the stages", () => {
  const stages = [warpStage(), retouchStage()];

  it("keep every array within the 64 an extension may declare", () => {
    for (const s of stages) for (const u of s.uniforms ?? []) expect(u.length ?? 1, u.key).toBeLessThanOrEqual(64);
  });

  it("name every uniform apart from every other name in their GLSL", () => {
    for (const s of stages) {
      expect(s.id.startsWith(`${EXT_ID}.`)).toBe(true);
      for (const u of s.uniforms ?? []) {
        expect(`${s.glsl}${s.helpers ?? ""}`).toMatch(new RegExp(`\\b${u.key}\\b`));
        expect(`${s.glsl}${s.helpers ?? ""}`).not.toMatch(new RegExp(`(float|vec2|vec3|vec4|bool|int) ${u.key}\\b`));
      }
    }
  });

  it("are given a value of its declared size for every uniform, for no face and for a full photo", () => {
    for (const faces of [[], Array.from({ length: MAX_FACES }, () => face(ALL))]) {
      const patch = facesPatch(faces, 1.5);
      for (const s of stages) {
        for (const u of s.uniforms ?? []) {
          const value = patch[`${s.id}.${u.key}`];
          if (u.length) expect(value, u.key).toHaveLength((u.default as number[]).length);
          else expect(typeof value, u.key).toBe("number");
        }
      }
    }
  });

  it("draw nothing for faces at rest", () => {
    const patch = facesPatch([face(), face()], 1.5);
    expect(patch[retouchKey("count")]).toBe(0);
    expect(patch[warpKey("count")]).toBe(0);
  });

  it("hold every move of the most faces a photo may have", () => {
    expect(allMoves(Array.from({ length: MAX_FACES }, () => face(ALL)), 1.5)).toHaveLength(MAX_MOVES);
  });
});

describe("the photo's faces", () => {
  it("come back from the bag as they were written, through JSON", () => {
    const faces = [face(ALL), face({ chin: -40 })];
    expect(readFaces(JSON.parse(JSON.stringify(facesPatch(faces, 1.5))) as Record<string, unknown>)).toEqual(faces);
  });

  it("leave out what isn't a face, and hold settings to their range", () => {
    const good = face({ teeth: 20 });
    const bag = { [FACES_KEY]: [null, 3, { points: [1, 2] }, { points: good.points.map(() => null) }, { points: good.points, settings: { teeth: 900, chin: "x", irises: -5 } }] };
    const read = readFaces(bag);
    expect(read).toHaveLength(1);
    expect(read[0].settings).toMatchObject({ teeth: 100, chin: 0, irises: 0 });
    expect(readFaces({})).toEqual([]);
  });
});

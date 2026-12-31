// Which pixels the eye and teeth sliders reach.

import { describe, expect, it } from "vitest";
import { coverOf, inside } from "../src/cover";
import { SHAPES, at, middle, shapePoints } from "../src/shape";
import { face } from "./support/faces";

const ASPECT = 1.5;

describe("inside", () => {
  const square = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
  it("is the distance to the line, positive within", () => {
    expect(inside({ x: 0.5, y: 0.4 }, square)).toBeCloseTo(0.4, 9);
    expect(inside({ x: 0.5, y: -0.2 }, square)).toBeCloseTo(-0.2, 9);
  });
  it("finds nothing within lips that are closed", () => {
    const shut = [{ x: 0, y: 0 }, { x: 0.5, y: 0 }, { x: 1, y: 0 }, { x: 0.5, y: 0 }];
    expect(inside({ x: 0.4, y: 0.001 }, shut)).toBeLessThan(0);
  });
});

describe("coverOf", () => {
  const { points } = face();
  it("tells the irises, the whites and the mouth from the skin", () => {
    expect(coverOf(points, at(points, SHAPES.leftIris.start), ASPECT).iris).toBeGreaterThan(0.9);
    expect(coverOf(points, at(points, SHAPES.rightIris.start), ASPECT).iris).toBeGreaterThan(0.9);
    const eye = shapePoints(points, SHAPES.leftEye);
    const corner = { x: eye[0].x + 0.18 * (eye[4].x - eye[0].x), y: middle(eye).y };
    expect(coverOf(points, corner, ASPECT)).toMatchObject({ iris: 0, mouth: 0 });
    expect(coverOf(points, corner, ASPECT).white).toBeGreaterThan(0.4);
    const mouth = coverOf(points, middle(shapePoints(points, SHAPES.opening)), ASPECT);
    expect(mouth).toMatchObject({ iris: 0, white: 0 });
    expect(mouth.mouth).toBeGreaterThan(0.99);
    expect(coverOf(points, at(points, SHAPES.nose.start), ASPECT)).toEqual({ iris: 0, white: 0, mouth: 0 });
  });
});

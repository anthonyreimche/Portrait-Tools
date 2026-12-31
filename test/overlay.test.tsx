// The faces' points on the photo: what is drawn, what each drag moves, a box
// drawn round a face, and one undo step per gesture.

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { activate, deactivate } from "../src/index";
import { FaceFinder } from "../src/model/engine";
import { FACES_TOOL, FacesOverlay } from "../src/Overlay";
import { facesPatch } from "../src/pack";
import { readFaces, type Face } from "../src/params";
import { React } from "../src/rt";
import { SHAPES, at as pointAt, boxOf, placed } from "../src/shape";
import type { FloatFrame } from "../src/safelight";
import { store } from "../src/store";
import { fakeApi } from "./support/fake-api";
import { face } from "./support/faces";

const RECT = { x: 100, y: 50, w: 1500, h: 1000 };
const at = (p: { x: number; y: number }) => ({ x: RECT.x + p.x * RECT.w, y: RECT.y + p.y * RECT.h });
const FRAME = { data: new Float32Array(16), width: 2, height: 2, point: "mask", space: { encoding: "linear", primaries: "rec709" } } as FloatFrame;

const captured = new Set<number>();
Object.assign(Element.prototype, {
  setPointerCapture: (id: number) => void captured.add(id),
  releasePointerCapture: (id: number) => void captured.delete(id),
  hasPointerCapture: (id: number) => captured.has(id),
});

function setup(faces: Face[]) {
  const rig = fakeApi(facesPatch(faces, 1.5));
  activate(rig.api);
  rig.model.ready = false;
  act(() => rig.setImageRect(RECT));
  const { container } = render(<FacesOverlay />);
  const q = (sel: string) => {
    const el = container.querySelector(sel);
    if (!el) throw new Error(`nothing at ${sel}`);
    return el;
  };
  const drag = (el: Element, from: { x: number; y: number }, to: { x: number; y: number }) => {
    const send = (type: "pointerDown" | "pointerMove" | "pointerUp", p: { x: number; y: number }) =>
      fireEvent[type](el, { clientX: p.x, clientY: p.y, pointerId: 1, button: 0, buttons: type === "pointerUp" ? 0 : 1 });
    send("pointerDown", from);
    send("pointerMove", { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 });
    send("pointerMove", to);
    send("pointerUp", to);
  };
  return { rig, container, q, drag, faces: () => readFaces(rig.params()) };
}

afterEach(() => {
  cleanup();
  deactivate();
  vi.restoreAllMocks();
});

describe("the points", () => {
  it("show the chosen face's features, and only the outline of the others", () => {
    const { container } = setup([face(), face({}, { x0: 0.65, y0: 0.2, x1: 0.9, y1: 0.7 })]);
    expect(container.querySelectorAll('[data-pt-line="0:mouth"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-pt-line="1:mouth"]')).toHaveLength(0);
    expect(container.querySelectorAll('[data-pt-line="1:face"]')).toHaveLength(1);
    expect([...container.querySelectorAll("text")].map((x) => x.textContent)).toEqual(["1", "2"]);
  });

  it("leave a small feature's points out until there is room for them", () => {
    const { container } = setup([face({}, { x0: 0.4, y0: 0.4, x1: 0.44, y1: 0.48 })]);
    expect(container.querySelectorAll("[data-pt-point]")).toHaveLength(0);
    expect(container.querySelectorAll('[data-pt-line="0:leftEye"]')).toHaveLength(1);
  });

  it("move one point, and a whole feature by its line, each one undo step", () => {
    const { rig, q, drag, faces } = setup([face()]);
    const before = faces()[0].points;
    const tip = at(pointAt(before, 21));
    drag(q('[data-pt-point="21"]'), tip, { x: tip.x + 30, y: tip.y - 10 });
    expect(pointAt(faces()[0].points, 21).x).toBeCloseTo(pointAt(before, 21).x + 0.02, 5);
    expect(pointAt(faces()[0].points, 21).y).toBeCloseTo(pointAt(before, 21).y - 0.01, 5);
    expect(pointAt(faces()[0].points, 20)).toEqual(pointAt(before, 20));

    const eye = at(pointAt(before, 0));
    drag(q('[data-pt-line="0:leftEye"]'), eye, { x: eye.x + 15, y: eye.y });
    for (const i of [0, 7, 8, 9]) expect(pointAt(faces()[0].points, i).x).toBeCloseTo(pointAt(before, i).x + 0.01, 5);
    expect(pointAt(faces()[0].points, 10).x).toBeCloseTo(pointAt(before, 10).x, 6);
    expect(rig.commits).toEqual(["Portrait: Move Point", "Portrait: Move Eye"]);
  });

  it("keep the lips' corners on the opening's", () => {
    const { q, drag, faces } = setup([face()]);
    const [corner, lip] = [SHAPES.opening.start, SHAPES.lips.start];
    const before = pointAt(faces()[0].points, lip);
    const from = at(pointAt(faces()[0].points, corner));
    drag(q(`[data-pt-point="${corner}"]`), from, { x: from.x - 15, y: from.y });
    expect(pointAt(faces()[0].points, lip).x).toBeCloseTo(before.x - 0.01, 5);
  });

  it("size the iris by its ring", () => {
    const { q, drag, faces } = setup([face()]);
    const [c, edge] = [pointAt(faces()[0].points, 8), pointAt(faces()[0].points, 9)];
    const r = (edge.x - c.x) * RECT.w;
    const middle = at(c);
    drag(q('[data-pt-ring="8"]'), { x: middle.x, y: middle.y - r }, { x: middle.x, y: middle.y - 2 * r });
    expect(pointAt(faces()[0].points, 9).x - c.x).toBeCloseTo(2 * (edge.x - c.x), 4);
  });

  it("stay on the features the sliders have moved, and are dragged there", () => {
    const { rig, q, drag, faces } = setup([face({ chin: 100 })]);
    const chin = pointAt(faces()[0].points, 40);
    const dot = q('[data-pt-point="40"]');
    const shown = { x: Number(dot.getAttribute("cx")), y: Number(dot.getAttribute("cy")) };
    expect(shown.y).toBeGreaterThan(at(chin).y + 15);
    drag(dot, shown, shown);
    expect(rig.commits).toEqual([]);
    expect(pointAt(faces()[0].points, 40)).toEqual(chin);
  });
});

describe("a box drawn round a face", () => {
  const drawn = { x0: 0.2, y0: 0.2, x1: 0.4, y1: 0.6 };
  const draw = (s: ReturnType<typeof setup>) => s.drag(s.q("[data-pt-surface]"), at({ x: drawn.x0, y: drawn.y0 }), at({ x: drawn.x1, y: drawn.y1 }));

  it("adds the plain shape without the model, and never downloads it", async () => {
    const s = setup([]);
    draw(s);
    await act(() => s.rig.settle());
    const box = boxOf(s.faces()[0].points);
    expect([box.x0, box.y0, box.x1, box.y1].map((v) => Math.round(v * 1e4) / 1e4)).toEqual([0.2, 0.2, 0.4, 0.6]);
    expect(s.rig.model.downloads).toBe(0);
    expect(s.rig.commits).toEqual(["Portrait: Add Face"]);
  });

  it("is fitted by the model when it is there, in the same undo step", async () => {
    const s = setup([]);
    s.rig.model.ready = true;
    s.rig.setFrame(FRAME);
    vi.spyOn(FaceFinder.prototype, "find").mockResolvedValue([placed({ x0: 0.21, y0: 0.18, x1: 0.42, y1: 0.61 })]);
    draw(s);
    await act(() => s.rig.settle());
    expect(boxOf(s.faces()[0].points).x1).toBeCloseTo(0.42, 5);
    expect(s.rig.commits).toEqual(["Portrait: Add Face"]);
  });

  it("is fitted to a face much smaller than a loosely drawn box", async () => {
    const s = setup([]);
    s.rig.model.ready = true;
    s.rig.setFrame(FRAME);
    vi.spyOn(FaceFinder.prototype, "find").mockResolvedValue([placed({ x0: 0.22, y0: 0.25, x1: 0.31, y1: 0.45 })]);
    draw(s);
    await act(() => s.rig.settle());
    expect(boxOf(s.faces()[0].points).x1).toBeCloseTo(0.31, 5);
  });

  it("keeps the shape drawn where the model finds a face elsewhere", async () => {
    const s = setup([]);
    s.rig.model.ready = true;
    s.rig.setFrame(FRAME);
    vi.spyOn(FaceFinder.prototype, "find").mockResolvedValue([placed({ x0: 0.7, y0: 0.2, x1: 0.9, y1: 0.6 })]);
    draw(s);
    await act(() => s.rig.settle());
    expect(boxOf(s.faces()[0].points).x0).toBeCloseTo(0.2, 5);
  });

  it("adds nothing for a click", () => {
    const s = setup([]);
    s.drag(s.q("[data-pt-surface]"), at({ x: 0.3, y: 0.3 }), at({ x: 0.301, y: 0.301 }));
    expect(s.faces()).toHaveLength(0);
    expect(s.rig.commits).toEqual([]);
  });
});

describe("the tool", () => {
  it("takes Delete for the chosen face, and leaves it alone with none", () => {
    const { rig, faces } = setup([face(), face({ teeth: 10 }, { x0: 0.65, y0: 0.2, x1: 0.9, y1: 0.7 })]);
    act(() => store().setState({ selected: 1 }));
    expect(FACES_TOOL.wants?.("mask.delete")).toBe(true);
    act(() => void FACES_TOOL.onAction?.("mask.delete"));
    expect(faces()).toHaveLength(1);
    expect(store().getState().selected).toBe(0);
    act(() => void FACES_TOOL.onAction?.("mask.delete"));
    expect(FACES_TOOL.wants?.("mask.delete")).toBe(false);
    expect(rig.commits).toEqual(["Portrait: Delete Face", "Portrait: Delete Face"]);
  });
});

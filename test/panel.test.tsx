// The panel: finding faces with the model and its one download, choosing a
// face, and its sliders.

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { activate, deactivate } from "../src/index";
import { FaceFinder } from "../src/model/engine";
import { facesPatch, retouchKey, warpKey } from "../src/pack";
import { PortraitPanel } from "../src/Panel";
import { SLIDERS, readFaces, type Face } from "../src/params";
import { React } from "../src/rt";
import type { FloatFrame } from "../src/safelight";
import { placed } from "../src/shape";
import { store } from "../src/store";
import { fakeApi } from "./support/fake-api";
import { face } from "./support/faces";

const FRAME = { data: new Float32Array(16), width: 2, height: 2, point: "mask", space: { encoding: "linear", primaries: "rec709" } } as FloatFrame;
const LEFT = placed({ x0: 0.1, y0: 0.2, x1: 0.3, y1: 0.6 });
const RIGHT = placed({ x0: 0.6, y0: 0.2, x1: 0.8, y1: 0.6 });

function setup(faces: Face[] = []) {
  const rig = fakeApi(facesPatch(faces, 1.5));
  activate(rig.api);
  rig.setFrame(FRAME);
  const { container } = render(<PortraitPanel />);
  const button = (text: string) => {
    const el = [...container.querySelectorAll("button")].find((b) => b.textContent === text);
    if (!el) throw new Error(`no button ${text}`);
    return el;
  };
  return { rig, container, button, faces: () => readFaces(rig.params()) };
}

afterEach(() => {
  cleanup();
  deactivate();
  vi.restoreAllMocks();
});

describe("Find Faces", () => {
  it("downloads the model once, reads the uncropped photo and numbers the faces from the left", async () => {
    const find = vi.spyOn(FaceFinder.prototype, "find").mockResolvedValue([RIGHT, LEFT]);
    const { rig, container, button, faces } = setup();
    rig.model.ready = false;
    fireEvent.click(button("Find Faces"));
    await act(() => rig.settle());
    expect(rig.model.downloads).toBe(1);
    expect(rig.captures).toEqual([{ point: "mask", maxEdge: 2048 }]);
    expect(find).toHaveBeenCalledTimes(1);
    expect(faces().map((f) => f.points[0])).toEqual([LEFT[0], RIGHT[0]].map((v) => Math.round(v * 1e6) / 1e6));
    expect(rig.commits).toEqual(["Portrait: Find Faces"]);
    expect(container.querySelectorAll("progress")).toHaveLength(0);
    expect(container.querySelectorAll('[aria-label^="Face "]')).toHaveLength(2);
  });

  it("keeps a face that has its points already", async () => {
    vi.spyOn(FaceFinder.prototype, "find").mockResolvedValue([LEFT, RIGHT]);
    const mine: Face = { ...face({ teeth: 40 }), points: LEFT };
    const { rig, button, faces } = setup([mine]);
    fireEvent.click(button("Find Faces"));
    await act(() => rig.settle());
    expect(faces()).toHaveLength(2);
    expect(faces()[0].settings.teeth).toBe(40);
  });

  it("says when there is none, and leaves the edit alone", async () => {
    vi.spyOn(FaceFinder.prototype, "find").mockResolvedValue([]);
    const { rig, button } = setup();
    fireEvent.click(button("Find Faces"));
    await act(() => rig.settle());
    expect(rig.notices).toEqual(["No face found. Draw a box round a face with Place by Hand."]);
    expect(rig.commits).toEqual([]);
  });

  it("shows why it failed, and nothing after Cancel", async () => {
    const { rig, container, button } = setup();
    rig.model.ready = false;
    rig.model.download = () => Promise.reject(new Error("The server can't be reached."));
    fireEvent.click(button("Find Faces"));
    await act(() => rig.settle());
    expect(container.querySelector('[role="alert"]')?.textContent).toBe("The server can't be reached.");

    let release = () => {};
    rig.model.download = () => new Promise((resolve) => (release = resolve));
    fireEvent.click(button("Find Faces"));
    await act(() => rig.settle());
    expect(container.querySelector("progress")).not.toBeNull();
    fireEvent.click(button("Cancel"));
    release();
    await act(() => rig.settle());
    expect(container.querySelector("progress")).toBeNull();
    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect(rig.commits).toEqual([]);
  });

  it("drops what it found when another photo has been opened since", async () => {
    let answer = (_: number[][]) => {};
    vi.spyOn(FaceFinder.prototype, "find").mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { rig, button, faces } = setup();
    fireEvent.click(button("Find Faces"));
    await act(() => rig.settle());
    act(() => rig.openPhoto("photo-2", {}));
    answer([LEFT]);
    await act(() => rig.settle());
    expect(faces()).toEqual([]);
    expect(rig.commits).toEqual([]);
  });
});

describe("the sliders", () => {
  it("wait for a face", () => {
    const { rig, container } = setup();
    expect(rig.sliders(container)).toHaveLength(0);
  });

  it("change the chosen face alone, live, and commit once", () => {
    const { rig, container, faces } = setup([face(), face({}, { x0: 0.65, y0: 0.2, x1: 0.9, y1: 0.7 })]);
    act(() => store().setState({ selected: 1 }));
    const teeth = SLIDERS.findIndex((s) => s.key === "teeth");
    act(() => rig.sliders(container)[teeth].onChange(30));
    act(() => rig.sliders(container)[teeth].onChange(55.4));
    expect(rig.commits).toEqual([]);
    act(() => rig.sliders(container)[teeth].onCommit?.());
    expect(faces().map((f) => f.settings.teeth)).toEqual([0, 55]);
    expect(rig.params()[retouchKey("count")]).toBe(1);
    expect(rig.commits).toEqual(["Portrait: Whiten Teeth"]);
    expect(rig.details).toEqual(["Face 2 · 55"]);
  });

  it("go back to no change at rest", () => {
    const { rig, container } = setup([face({ chin: 40, irises: 20 })]);
    const by = (key: string) => rig.sliders(container)[SLIDERS.findIndex((s) => s.key === key)];
    act(() => by("chin").onChange(0));
    act(() => by("irises").onChange(0));
    expect(rig.params()[warpKey("count")]).toBe(0);
    expect(rig.params()[retouchKey("count")]).toBe(0);
  });

  it("follow an undo that takes the chosen face away", () => {
    const { rig, container } = setup([face(), face({ teeth: 5 }, { x0: 0.65, y0: 0.2, x1: 0.9, y1: 0.7 })]);
    act(() => store().setState({ selected: 1 }));
    act(() => rig.replace(facesPatch([face({ teeth: 9 })], 1.5)));
    expect(rig.sliders(container).find((s) => s.label === "Whiten teeth")?.value).toBe(9);
  });
});

describe("the panel's reset", () => {
  it("takes every face off in one step", () => {
    const { rig, faces } = setup([face(), face({ teeth: 5 })]);
    act(() => rig.panels[0].onReset?.());
    expect(faces()).toEqual([]);
    expect(rig.commits).toEqual(["Portrait: Reset"]);
  });
});

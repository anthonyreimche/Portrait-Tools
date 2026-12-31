// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// The faces' points on the photo, while this extension holds the canvas tool.
// A line moves its whole feature, and the face's outline the whole face; a
// point reshapes. A box drawn elsewhere adds a face. Each gesture writes live
// and commits once. Ctrl, Cmd and Space pan and zoom as always (the tool is
// zoomable), Delete removes the chosen face and Escape lets the tool go.
//
// Points are kept in the photo as it was shot, and drawn where the warp shows
// them, so they stay on the features they belong to.

import type { PointerEvent } from "react";
import { commit, deleteFace, photoAspect, readAll, updateFace } from "./edit";
import { placeFace } from "./faces";
import { allMoves } from "./pack";
import { FOREHEAD, SHAPES, at, movePoint, moveShape, type Box, type Points, type Pt, type Shape } from "./shape";
import { React, api } from "./rt";
import type { CanvasTool } from "./safelight";
import { store } from "./store";
import { shownUv, warpUv, type Move } from "./warp";

const range = ({ start, count }: Shape): number[] => Array.from({ length: count }, (_, i) => start + i);

interface Feature {
  id: "leftEye" | "rightEye" | "nose" | "mouth" | "face";
  /** What a drag of its line moves. */
  shapes: readonly Shape[];
  /** The lines drawn, each through these points and back. */
  lines: readonly (readonly number[])[];
  /** The points that reshape it. */
  dots: readonly number[];
  history: string;
}

const { leftEye, leftIris, rightEye, rightIris, nose, opening, lips, outline } = SHAPES;
const [BRIDGE, TIP, LEFT_WING, RIGHT_WING] = range(nose);
/** The lips' corners go with the opening's, which lie on them. */
const CORNERS = new Map([
  [opening.start, lips.start],
  [opening.start + 4, lips.start + 2],
]);

const FEATURES: readonly Feature[] = [
  { id: "face", shapes: [{ start: 0, count: FOREHEAD + 1 }], lines: [range(outline)], dots: range(outline), history: "Move Face" },
  { id: "nose", shapes: [nose], lines: [[BRIDGE, LEFT_WING, TIP, RIGHT_WING]], dots: range(nose), history: "Move Nose" },
  { id: "mouth", shapes: [opening, lips], lines: [range(lips), range(opening)], dots: [...range(opening), lips.start + 1, lips.start + 3], history: "Move Mouth" },
  { id: "leftEye", shapes: [leftEye, leftIris], lines: [range(leftEye)], dots: range(leftEye), history: "Move Eye" },
  { id: "rightEye", shapes: [rightEye, rightIris], lines: [range(rightEye)], dots: range(rightEye), history: "Move Eye" },
];

/** A feature's points show once there is this much room for each, in px. */
const ROOM = 9;
/** The least a drawn box may measure, in px. */
const LEAST_BOX = 24;

type Drag = { pointerId: number; from: Pt } & (
  | { kind: "box"; to: Pt; start: Pt; end: Pt }
  | { kind: "points"; index: number; moves: readonly Move[]; points: Points; change: (points: Points, dx: number, dy: number, now: Pt) => number[]; history: string; moved: boolean }
);

function takeAction(action: string, run: boolean): boolean {
  const { selected } = store().getState();
  if (action !== "mask.delete" || !readAll()[selected]) return false;
  if (run) deleteFace(selected);
  return true;
}

export const FACES_TOOL: CanvasTool = {
  overlay: FacesOverlay,
  zoomable: true,
  onAction: (action) => takeAction(action, true),
  wants: (action) => takeAction(action, false),
};

/** `index` dragged by `dx`, `dy`, the lips' corner going with the opening's. */
function reshape(points: Points, index: number, dx: number, dy: number): number[] {
  const by = (i: number, from: Points) => movePoint(from, i, { x: at(points, i).x + dx, y: at(points, i).y + dy });
  const next = by(index, points);
  const corner = CORNERS.get(index);
  return corner === undefined ? next : by(corner, next);
}

export function FacesOverlay() {
  const { toScreen, toImage } = api.develop.useDevelopOverlay();
  api.stores.useDevelopStore((s) => s.paramBag);
  const photoId = api.stores.useDevelopStore((s) => s.photoId);
  const selected = store()((s) => s.selected);
  const root = React.useRef<HTMLDivElement | null>(null);
  const drag = React.useRef<Drag | null>(null);
  const [box, setBox] = React.useState<{ from: Pt; to: Pt } | null>(null);
  const t = api.i18n.useT();

  const finish = () => {
    const d = drag.current;
    drag.current = null;
    setBox(null);
    if (d?.kind === "points" && d.moved) commit(d.history, `Face ${d.index + 1}`);
    return d;
  };
  React.useEffect(() => () => void finish(), [photoId]);

  const aspect = photoAspect();
  if (!toScreen || !toImage || !photoId || aspect === null) return null;
  const faces = readAll();
  const moves = allMoves(faces, aspect);

  const pointer = (e: PointerEvent<Element>): { screen: Pt; uv: Pt } | null => {
    if (!root.current) return null;
    const screen = api.develop.framePoint(root.current, e.clientX, e.clientY);
    return { screen, uv: toImage(screen.x, screen.y) };
  };
  const hold = (e: PointerEvent<Element>, d: Drag) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = d;
  };

  const onSurfaceDown = (e: PointerEvent<HTMLDivElement>) => {
    const p = pointer(e);
    if (e.button !== 0 || !p || p.uv.x < 0 || p.uv.x > 1 || p.uv.y < 0 || p.uv.y > 1) return;
    const uv = warpUv(p.uv, moves, aspect);
    hold(e, { kind: "box", pointerId: e.pointerId, from: uv, to: uv, start: p.screen, end: p.screen });
  };

  /** Starts a drag of points of face `index`, each move handed to `change` as
   *  how far the pointer has come in the photo as it was shot. */
  const grab = (index: number, history: string, change: Extract<Drag, { kind: "points" }>["change"]) => (e: PointerEvent<SVGElement>) => {
    const p = pointer(e);
    if (e.button !== 0 || !p) return;
    store().setState({ selected: index });
    hold(e, { kind: "points", pointerId: e.pointerId, from: warpUv(p.uv, moves, aspect), index, moves, points: faces[index].points, change, history, moved: false });
  };

  const onMove = (e: PointerEvent<Element>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId || e.buttons === 0) return;
    const p = pointer(e);
    if (!p) return;
    if (d.kind === "box") {
      d.to = warpUv({ x: Math.min(1, Math.max(0, p.uv.x)), y: Math.min(1, Math.max(0, p.uv.y)) }, moves, aspect);
      d.end = p.screen;
      setBox({ from: d.start, to: d.end });
      return;
    }
    const now = warpUv(p.uv, d.moves, aspect);
    if (now.x === d.from.x && now.y === d.from.y) return;
    d.moved = true;
    updateFace(d.index, { points: d.change(d.points, now.x - d.from.x, now.y - d.from.y, now) });
  };

  const onUp = (e: PointerEvent<Element>) => {
    if (drag.current?.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    const d = finish();
    if (d?.kind !== "box" || e.type !== "pointerup") return;
    if (Math.min(Math.abs(d.end.x - d.start.x), Math.abs(d.end.y - d.start.y)) < LEAST_BOX) return;
    const drawn: Box = { x0: Math.min(d.from.x, d.to.x), y0: Math.min(d.from.y, d.to.y), x1: Math.max(d.from.x, d.to.x), y1: Math.max(d.from.y, d.to.y) };
    void placeFace(drawn);
  };

  const tracking = { onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp };
  const { HandleDot, HandleRing, HandleShape, HandleLabel } = api.develop;
  const screen = (uv: Pt): Pt => {
    const shown = shownUv(uv, moves, aspect);
    return toScreen(shown.x, shown.y);
  };
  const FEATURE_TIPS: Record<Feature["id"], string> = {
    leftEye: t("Drag to move the eye"),
    rightEye: t("Drag to move the eye"),
    nose: t("Drag to move the nose"),
    mouth: t("Drag to move the mouth"),
    face: t("Drag to move the whole face"),
  };

  const iris = (index: number, points: Points, { start }: Shape, history: string) => {
    const [middle, edge] = [at(points, start), at(points, start + 1)];
    const [c, r] = [screen(middle), screen(edge)];
    const radius = Math.hypot(r.x - c.x, r.y - c.y);
    if (radius < ROOM) return null;
    const resize = (from: Points, _dx: number, _dy: number, now: Pt) => {
      const size = Math.hypot((now.x - middle.x) * aspect, now.y - middle.y) / aspect;
      return movePoint(from, start + 1, { x: middle.x + size, y: middle.y });
    };
    return (
      <React.Fragment key={start}>
        <HandleRing data-pt-ring={start} at={c} radius={radius} selected title={t("Drag to fit the ring to the iris")} onPointerDown={grab(index, history, resize)} {...tracking} />
        <HandleDot
          data-pt-point={start}
          at={c}
          title={t("Drag to move the iris")}
          onPointerDown={grab(index, history, (from, dx, dy) => moveShape(from, { start, count: 2 }, dx, dy))}
          {...tracking}
        />
      </React.Fragment>
    );
  };

  const drawFeature = (index: number, points: Points, feature: Feature) => {
    const chosen = index === selected;
    if (!chosen && feature.id !== "face") return null;
    const lines = feature.lines.map((line) => line.map((i) => screen(at(points, i))));
    const xs = lines[0].map((p) => p.x);
    const roomy = (Math.max(...xs) - Math.min(...xs)) / feature.lines[0].length >= ROOM;
    const move = grab(index, feature.history, (from, dx, dy) => feature.shapes.reduce<number[]>((p, shape) => moveShape(p, shape, dx, dy), [...from]));
    return (
      <React.Fragment key={feature.id}>
        {lines.map((line, i) => (
          <HandleShape key={i} data-pt-line={`${index}:${feature.id}`} points={line} closed selected={chosen} title={FEATURE_TIPS[feature.id]} onPointerDown={move} {...tracking} />
        ))}
        {chosen &&
          roomy &&
          feature.dots.map((i) => (
            <HandleDot
              key={i}
              data-pt-point={i}
              at={screen(at(points, i))}
              title={t("Drag to move the point")}
              onPointerDown={grab(index, "Move Point", (from, dx, dy) => reshape(from, i, dx, dy))}
              {...tracking}
            />
          ))}
      </React.Fragment>
    );
  };

  return (
    <div ref={root} style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div data-pt-surface="" style={{ position: "absolute", inset: 0, cursor: api.cursors.resolve("crosshair"), touchAction: "none" }} onPointerDown={onSurfaceDown} {...tracking} />
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
        {faces.map(({ points }, index) => (
          <React.Fragment key={index}>
            {FEATURES.map((f) => drawFeature(index, points, f))}
            {index === selected && [iris(index, points, leftIris, "Move Iris"), iris(index, points, rightIris, "Move Iris")]}
            {faces.length > 1 && <HandleLabel at={screen(at(points, FOREHEAD))} text={String(index + 1)} />}
          </React.Fragment>
        ))}
        {box && <HandleShape points={[box.from, { x: box.to.x, y: box.from.y }, box.to, { x: box.from.x, y: box.to.y }]} closed dashed selected />}
      </svg>
    </div>
  );
}

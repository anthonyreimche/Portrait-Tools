// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// A face's 46 points, in source UV (0 to 1 across the photo as it was shot,
// uncropped): where they sit in the list, which shape each belongs to, and
// the shape a face placed by hand starts from. Left and right are the
// photo's, not the person's.

/** x then y for each point, flat. */
export type Points = readonly number[];

export interface Pt {
  x: number;
  y: number;
}

export interface Shape {
  start: number;
  count: number;
}

export const SHAPES = {
  leftEye: { start: 0, count: 8 },
  /** The centre, then a point on the edge. */
  leftIris: { start: 8, count: 2 },
  rightEye: { start: 10, count: 8 },
  rightIris: { start: 18, count: 2 },
  /** Between the eyes, the tip, then the left and right wings. */
  nose: { start: 20, count: 4 },
  /** The opening between the lips: the left corner, along the top to the
   *  right corner, and back along the bottom. */
  opening: { start: 24, count: 8 },
  /** The lips' left corner, top, right corner and bottom. */
  lips: { start: 32, count: 4 },
  /** From the left temple round the chin to the right temple, then the top of
   *  the forehead. */
  outline: { start: 36, count: 10 },
} as const satisfies Record<string, Shape>;

export type ShapeName = keyof typeof SHAPES;
export const SHAPE_NAMES = Object.keys(SHAPES) as ShapeName[];

export const POINT_COUNT = 46;
export const NOSE_TIP = SHAPES.nose.start + 1;
export const NOSE_BRIDGE = SHAPES.nose.start;
export const CHIN = SHAPES.outline.start + 4;
export const FOREHEAD = SHAPES.outline.start + 9;

export const at = (points: Points, i: number): Pt => ({ x: points[2 * i], y: points[2 * i + 1] });

export const shapePoints = (points: Points, { start, count }: Shape): Pt[] =>
  Array.from({ length: count }, (_, i) => at(points, start + i));

export function middle(pts: readonly Pt[]): Pt {
  return { x: pts.reduce((s, p) => s + p.x, 0) / pts.length, y: pts.reduce((s, p) => s + p.y, 0) / pts.length };
}

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export function boxOf(points: Points): Box {
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (let i = 0; i < points.length; i += 2) {
    box.x0 = Math.min(box.x0, points[i]);
    box.x1 = Math.max(box.x1, points[i]);
    box.y0 = Math.min(box.y0, points[i + 1]);
    box.y1 = Math.max(box.y1, points[i + 1]);
  }
  return box;
}

/** The points of `shape` moved by `dx`, `dy`, the others where they were. */
export function moveShape(points: Points, shape: Shape, dx: number, dy: number): number[] {
  return points.map((v, k) => {
    const i = k >> 1;
    return i >= shape.start && i < shape.start + shape.count ? v + (k % 2 ? dy : dx) : v;
  });
}

export function movePoint(points: Points, index: number, to: Pt): number[] {
  const next = [...points];
  next[2 * index] = to.x;
  next[2 * index + 1] = to.y;
  return next;
}

/** A face looking straight ahead, 0 to 1 across its own box. */
const TEMPLATE: Points = [
  0.181, 0.366, 0.203, 0.355, 0.251, 0.344, 0.311, 0.344, 0.37, 0.371, 0.337, 0.376, 0.253, 0.385, 0.221, 0.382,
  0.275, 0.361, 0.315, 0.361,
  0.63, 0.371, 0.689, 0.344, 0.749, 0.344, 0.797, 0.355, 0.819, 0.366, 0.779, 0.382, 0.747, 0.385, 0.663, 0.376,
  0.725, 0.361, 0.764, 0.361,
  0.5, 0.421, 0.5, 0.562, 0.37, 0.555, 0.63, 0.555,
  0.288, 0.691, 0.36, 0.688, 0.5, 0.696, 0.64, 0.688, 0.712, 0.691, 0.64, 0.737, 0.5, 0.764, 0.36, 0.737,
  0.272, 0.69, 0.5, 0.665, 0.728, 0.69, 0.5, 0.821,
  0, 0.326, 0.051, 0.668, 0.11, 0.796, 0.262, 0.927, 0.5, 1, 0.738, 0.927, 0.89, 0.796, 0.949, 0.668, 1, 0.326, 0.5, 0,
];

/** The starting shape, stretched over `box`. */
export function placed(box: Box): number[] {
  return TEMPLATE.map((v, k) => (k % 2 ? box.y0 + v * (box.y1 - box.y0) : box.x0 + v * (box.x1 - box.x0)));
}

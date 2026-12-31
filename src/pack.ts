// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// The photo's faces as the numbers the two stages draw with (glsl.ts): only
// the faces and moves with something to do, packed to the front of their
// arrays. Places are source UV, lengths shares of the photo's height.

import { RIM } from "./cover";
import { FACES_KEY, MAX_FACES, RETOUCH_ID, WARP_ID, type Face } from "./params";
import { SHAPES, middle, shapePoints, type Pt } from "./shape";
import { movesOf, type Move } from "./warp";

/** Eight moves a face at most, and no array may pass 64. */
export const MAX_MOVES = 8 * MAX_FACES;

export const RETOUCH_KEYS = {
  count: "ptFaces",
  /** Four a eye, left then right: the eyelids' eight points, two to a vector. */
  lids: "ptLids",
  /** One an eye: the iris's middle and radius, and the eye's rim. */
  irises: "ptIrises",
  /** One an eye: a circle round it, middle and radius. */
  eyes: "ptEyes",
  /** Four a face: the opening between the lips. */
  openings: "ptOpenings",
  /** One a face: a circle round the opening, and its rim. */
  mouths: "ptMouths",
  /** One a face: irises, whites and teeth, 0 to 1. */
  amounts: "ptAmounts",
} as const;

export const WARP_KEYS = {
  count: "ptMoves",
  /** Middle and radii. */
  places: "ptPlaces",
  /** Two scales, shift and bend. */
  pushes: "ptPushes",
  axes: "ptAxes",
} as const;

export const retouchKey = (key: keyof typeof RETOUCH_KEYS): string => `${RETOUCH_ID}.${RETOUCH_KEYS[key]}`;
export const warpKey = (key: keyof typeof WARP_KEYS): string => `${WARP_ID}.${WARP_KEYS[key]}`;

export const LENGTHS = {
  lids: 8 * MAX_FACES,
  irises: 2 * MAX_FACES,
  eyes: 2 * MAX_FACES,
  openings: 4 * MAX_FACES,
  mouths: MAX_FACES,
  amounts: MAX_FACES,
} as const;

export type Patch = Record<string, unknown>;

const zeros = (n: number): number[] => new Array<number>(n).fill(0);

const flat = (pts: readonly Pt[]): number[] => pts.flatMap((p) => [p.x, p.y]);

const retouched = ({ settings: s }: Face): boolean => s.irises > 0 || s.whites > 0 || s.teeth > 0;

function retouchPatch(faces: readonly Face[], aspect: number): Patch {
  const length = (a: Pt, b: Pt): number => Math.hypot((a.x - b.x) * aspect, a.y - b.y);
  /** A circle that holds `pts` and the rim outside them. */
  const circle = (pts: readonly Pt[], rim: number): [number, number, number] => {
    const c = middle(pts);
    return [c.x, c.y, Math.max(...pts.map((p) => length(p, c))) + rim];
  };
  const out: Record<keyof typeof LENGTHS, number[]> = { lids: [], irises: [], eyes: [], openings: [], mouths: [], amounts: [] };
  const drawn = faces.filter(retouched);
  for (const { points, settings } of drawn) {
    for (const [lids, iris] of [["leftEye", "leftIris"], ["rightEye", "rightIris"]] as const) {
      const pts = shapePoints(points, SHAPES[lids]);
      const [c, edge] = shapePoints(points, SHAPES[iris]);
      const rim = RIM.eye * length(pts[0], pts[4]);
      out.lids.push(...flat(pts));
      out.irises.push(c.x, c.y, length(c, edge), rim);
      out.eyes.push(...circle(pts, rim), 0);
    }
    const pts = shapePoints(points, SHAPES.opening);
    const rim = RIM.mouth * length(pts[0], pts[4]);
    out.openings.push(...flat(pts));
    out.mouths.push(...circle(pts, rim), rim);
    out.amounts.push(settings.irises / 100, settings.whites / 100, settings.teeth / 100, 0);
  }
  const patch: Patch = { [retouchKey("count")]: drawn.length };
  for (const key of Object.keys(LENGTHS) as (keyof typeof LENGTHS)[]) {
    patch[retouchKey(key)] = [...out[key], ...zeros(4 * LENGTHS[key] - out[key].length)];
  }
  return patch;
}

function warpPatch(moves: readonly Move[], aspect: number): Patch {
  const places = zeros(4 * MAX_MOVES);
  const pushes = zeros(4 * MAX_MOVES);
  const axes = zeros(2 * MAX_MOVES);
  moves.forEach((m, i) => {
    places.splice(4 * i, 4, m.centre.x / aspect, m.centre.y, m.radii.x, m.radii.y);
    pushes.splice(4 * i, 4, m.scaleX, m.scaleY, m.shift, m.bend);
    axes.splice(2 * i, 2, m.axis.x, m.axis.y);
  });
  return { [warpKey("count")]: moves.length, [warpKey("places")]: places, [warpKey("pushes")]: pushes, [warpKey("axes")]: axes };
}

export const allMoves = (faces: readonly Face[], aspect: number): Move[] =>
  faces.flatMap((f) => movesOf(f.points, f.settings, aspect));

/** Every key the two stages and this extension keep for `faces` on a photo
 *  `aspect` times as wide as it is high. */
export function facesPatch(faces: readonly Face[], aspect: number): Patch {
  return { [FACES_KEY]: faces, ...retouchPatch(faces, aspect), ...warpPatch(allMoves(faces, aspect), aspect) };
}

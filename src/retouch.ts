// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// Eyes and teeth, per pixel, as the scene-linear stage computes them (glsl.ts).
//
// Where each slider acts is cover.ts's. Teeth are then told from the lips, gums
// and tongue round them by how red a pixel is for its lightness, which
// exposure doesn't change; the change from one to the other is wide, so
// neighbouring colours stay neighbours.
//
// What a slider does is a gain in linear light and a scale on the Oklab
// colour, both the same for every pixel of one colour. The gain eases off
// toward white, so a catchlight or a bright tooth isn't pushed past what the
// screen shows, and brighter stays brighter.

import { smoothstep } from "./cover";

export type Rgb = readonly [number, number, number];

/** What a slider at 100 does: stops of light, and the share of colour added. */
export const EFFECT = {
  irises: { stops: 1, colour: 0.2 },
  whites: { stops: 0.5, colour: -0.7 },
  teeth: { stops: 0.35, colour: -0.68 },
} as const;

/** Oklab a over L: from all tooth to all lip or gum. Any narrower and the teeth
 *  slider pulls neighbouring colours more than twice as far apart. */
export const REDNESS = { tooth: 0, lip: 0.2 } as const;

/** Luminance where the gain starts to ease off, and where it has gone. */
export const EASE = { from: 0.25, to: 1.6 } as const;

const LUMA: Rgb = [0.2126729, 0.7151522, 0.072175];
const TO_LMS: readonly Rgb[] = [
  [0.4122214708, 0.5363325363, 0.0514459929],
  [0.2119034982, 0.6806995451, 0.1073969566],
  [0.0883024619, 0.2817188376, 0.6299787005],
];

export function oklab(rgb: Rgb): [number, number, number] {
  const [l, m, s] = TO_LMS.map((r) => Math.cbrt(r[0] * rgb[0] + r[1] * rgb[1] + r[2] * rgb[2]));
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function fromOklab([L, a, b]: Rgb): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** How much of each slider reaches a pixel, 0 to 1. */
export interface Reach {
  irises: number;
  whites: number;
  teeth: number;
}

export function retouch(rgb: Rgb, reach: Reach): [number, number, number] {
  const lab = oklab(rgb);
  const redness = lab[0] > 1e-4 ? lab[1] / lab[0] : 0;
  const teeth = reach.teeth * (1 - smoothstep(REDNESS.tooth, REDNESS.lip, redness));
  const y = rgb[0] * LUMA[0] + rgb[1] * LUMA[1] + rgb[2] * LUMA[2];
  const stops = (reach.irises * EFFECT.irises.stops + reach.whites * EFFECT.whites.stops + teeth * EFFECT.teeth.stops) * (1 - smoothstep(EASE.from, EASE.to, y));
  const colour = 1 + reach.irises * EFFECT.irises.colour + reach.whites * EFFECT.whites.colour + teeth * EFFECT.teeth.colour;
  const out = fromOklab([lab[0], lab[1] * colour, lab[2] * colour]);
  const gain = 2 ** stops;
  return [out[0] * gain, out[1] * gain, out[2] * gain];
}

// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// The square of the photo the landmark model reads: cut from the linear frame,
// averaged down, given an even brightness and encoded as the model was taught.

export interface Frame {
  /** Linear light, RGBA floats, rows from the top. */
  data: Float32Array;
  width: number;
  height: number;
}

/** A square of the frame, in its pixels; it may reach past the frame. */
export interface Square {
  x: number;
  y: number;
  size: number;
}

/** The side of the model's input. */
export const INPUT = 448;

/** The brightness given to the brightest hundredth of the square, small enough
 *  for a face in a dark room not to be lost in white, and how far a square may
 *  be brightened or darkened to reach it. */
const BRIGHT = 0.8;
const GAIN = { min: 0.25, max: 8 } as const;

const encode = (v: number): number => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** INPUT x INPUT RGB bytes of `square`; black past the frame's edge. */
export function cut({ data, width, height }: Frame, square: Square): Uint8Array {
  const step = square.size / INPUT;
  const taps = Math.max(1, Math.min(8, Math.round(step)));
  const rgb = new Float32Array(INPUT * INPUT * 3);
  const light: number[] = [];
  for (let y = 0; y < INPUT; y++) {
    for (let x = 0; x < INPUT; x++) {
      const o = 3 * (y * INPUT + x);
      let within = 0;
      for (let j = 0; j < taps; j++) {
        const sy = square.y + (y + (j + 0.5) / taps) * step - 0.5;
        for (let i = 0; i < taps; i++) {
          const sx = square.x + (x + (i + 0.5) / taps) * step - 0.5;
          if (sx < -0.5 || sy < -0.5 || sx > width - 0.5 || sy > height - 0.5) continue;
          within++;
          const x0 = Math.min(width - 1, Math.max(0, Math.floor(sx)));
          const y0 = Math.min(height - 1, Math.max(0, Math.floor(sy)));
          const x1 = Math.min(width - 1, x0 + 1);
          const y1 = Math.min(height - 1, y0 + 1);
          const fx = Math.max(0, sx - x0);
          const fy = Math.max(0, sy - y0);
          for (let c = 0; c < 3; c++) {
            const top = data[4 * (y0 * width + x0) + c] * (1 - fx) + data[4 * (y0 * width + x1) + c] * fx;
            const low = data[4 * (y1 * width + x0) + c] * (1 - fx) + data[4 * (y1 * width + x1) + c] * fx;
            rgb[o + c] += top * (1 - fy) + low * fy;
          }
        }
      }
      if (within === 0) continue;
      for (let c = 0; c < 3; c++) rgb[o + c] /= taps * taps;
      if (x % 4 === 0 && y % 4 === 0) light.push(0.2126 * rgb[o] + 0.7152 * rgb[o + 1] + 0.0722 * rgb[o + 2]);
    }
  }
  light.sort((a, b) => a - b);
  const bright = light[Math.floor(0.99 * (light.length - 1))] ?? 0;
  const gain = bright > 0 ? Math.min(GAIN.max, Math.max(GAIN.min, BRIGHT / bright)) : 1;
  return Uint8Array.from(rgb, (v) => Math.round(255 * encode(Math.min(1, Math.max(0, v * gain)))));
}

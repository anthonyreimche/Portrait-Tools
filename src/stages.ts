// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// The two stages. The warp moves where the photo is read, after Image Warp's
// (priority 50), so the face's points are in the photo as it was shot. The
// eyes and teeth are changed on the scene-linear colour, after White Balance
// and the masks, at the place each pixel is read from, so they follow the
// warp. Both leave a photo without a slider moved exactly as it was.

import { RETOUCH_GLSL, RETOUCH_HELPERS, WARP_GLSL } from "./glsl";
import { LENGTHS, MAX_MOVES, RETOUCH_KEYS, WARP_KEYS } from "./pack";
import { RETOUCH_ID, WARP_ID } from "./params";
import type { ProcessingStageContribution, UniformDeclaration } from "./safelight";

const zeros = (n: number): number[] => new Array<number>(n).fill(0);

const vectors = (key: string, glslType: "vec2" | "vec4", length: number, label: string): UniformDeclaration => ({
  key,
  glslType,
  length,
  default: zeros(length * (glslType === "vec4" ? 4 : 2)),
  label,
});

export function warpStage(): ProcessingStageContribution {
  return {
    id: WARP_ID,
    name: "Portrait Tools: shape",
    phase: "geometry",
    priority: 60,
    presetScope: "per-image",
    uniforms: [
      { key: WARP_KEYS.count, glslType: "float", default: 0, label: "Moves" },
      vectors(WARP_KEYS.places, "vec4", MAX_MOVES, "Places"),
      vectors(WARP_KEYS.pushes, "vec4", MAX_MOVES, "Pushes"),
      vectors(WARP_KEYS.axes, "vec2", MAX_MOVES, "Tilts"),
    ],
    glsl: WARP_GLSL,
  };
}

export function retouchStage(): ProcessingStageContribution {
  return {
    id: RETOUCH_ID,
    name: "Portrait Tools: eyes and teeth",
    phase: "scene-linear",
    priority: 2,
    presetScope: "per-image",
    dataKeys: ["faces"],
    dormantWhen: { [RETOUCH_KEYS.count]: 0 },
    uniforms: [
      { key: RETOUCH_KEYS.count, glslType: "float", default: 0, label: "Faces" },
      vectors(RETOUCH_KEYS.lids, "vec4", LENGTHS.lids, "Eyelids"),
      vectors(RETOUCH_KEYS.irises, "vec4", LENGTHS.irises, "Irises"),
      vectors(RETOUCH_KEYS.eyes, "vec4", LENGTHS.eyes, "Eyes"),
      vectors(RETOUCH_KEYS.openings, "vec4", LENGTHS.openings, "Mouths"),
      vectors(RETOUCH_KEYS.mouths, "vec4", LENGTHS.mouths, "Mouth places"),
      vectors(RETOUCH_KEYS.amounts, "vec4", LENGTHS.amounts, "Amounts"),
    ],
    helpers: RETOUCH_HELPERS,
    glsl: RETOUCH_GLSL,
  };
}

// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// The two stages per pixel, as warp.ts, cover.ts and retouch.ts compute them.
// uImageAspect is the uncropped photo's width over its height. The host
// rewrites every whole word that matches a uniform's key (pack.ts), and
// helpers share one namespace with it, so every name here starts with pt.

import { RIM } from "./cover";
import { MAX_MOVES } from "./pack";
import { MAX_FACES } from "./params";
import { EASE, EFFECT, REDNESS } from "./retouch";

/** A GLSL float literal: always with a decimal point, never an exponent. */
const f = (x: number): string => {
  const s = x.toFixed(10).replace(/0+$/, "");
  return s.endsWith(".") ? `${s}0` : s;
};

export const WARP_GLSL = `if (ptMoves > 0.0) {
  vec2 ptScale = vec2(uImageAspect, 1.0);
  vec2 ptP = srcUv * ptScale;
  bool ptMoved = false;
  for (int i = 0; i < ${MAX_MOVES}; i++) {
    if (float(i) >= ptMoves) break;
    vec4 ptPlace = ptPlaces[i];
    vec2 ptAxis = ptAxes[i];
    vec2 ptD = ptP - ptPlace.xy * ptScale;
    vec2 ptLocal = vec2(dot(ptD, ptAxis), dot(ptD, vec2(-ptAxis.y, ptAxis.x)));
    vec2 ptQ = ptLocal / ptPlace.zw;
    float ptFade = 1.0 - dot(ptQ, ptQ);
    if (ptFade <= 0.0) continue;
    vec4 ptPush = ptPushes[i];
    vec2 ptBy = ptFade * ptFade * ptFade * vec2(ptPush.x * ptLocal.x, ptPush.y * ptLocal.y + ptPush.z + ptPush.w * ptQ.x * ptQ.x);
    ptP += ptBy.x * ptAxis + ptBy.y * vec2(-ptAxis.y, ptAxis.x);
    ptMoved = true;
  }
  if (ptMoved) {
    bool ptOnPhoto = all(greaterThanEqual(srcUv, vec2(0.0))) && all(lessThanEqual(srcUv, vec2(1.0)));
    srcUv = ptP / ptScale;
    if (ptOnPhoto) srcUv = clamp(srcUv, 0.0, 1.0);
  }
}`;

export const RETOUCH_HELPERS = `
void ptEdge(vec2 ptP, vec2 ptA, vec2 ptB, inout float ptNear, inout bool ptIn) {
  vec2 ptE = ptB - ptA;
  vec2 ptW = ptP - ptA;
  vec2 ptOff = ptW - ptE * clamp(dot(ptW, ptE) / max(dot(ptE, ptE), 1e-12), 0.0, 1.0);
  ptNear = min(ptNear, dot(ptOff, ptOff));
  if ((ptA.y > ptP.y) != (ptB.y > ptP.y) && ptP.x < ptE.x * (ptP.y - ptA.y) / ptE.y + ptA.x) ptIn = !ptIn;
}
float ptInside(vec2 ptP, vec4 ptA, vec4 ptB, vec4 ptC, vec4 ptD) {
  vec4 ptS = vec4(uImageAspect, 1.0, uImageAspect, 1.0);
  ptA *= ptS;
  ptB *= ptS;
  ptC *= ptS;
  ptD *= ptS;
  float ptNear = 1e6;
  bool ptIn = false;
  ptEdge(ptP, ptA.xy, ptD.zw, ptNear, ptIn);
  ptEdge(ptP, ptA.zw, ptA.xy, ptNear, ptIn);
  ptEdge(ptP, ptB.xy, ptA.zw, ptNear, ptIn);
  ptEdge(ptP, ptB.zw, ptB.xy, ptNear, ptIn);
  ptEdge(ptP, ptC.xy, ptB.zw, ptNear, ptIn);
  ptEdge(ptP, ptC.zw, ptC.xy, ptNear, ptIn);
  ptEdge(ptP, ptD.xy, ptC.zw, ptNear, ptIn);
  ptEdge(ptP, ptD.zw, ptD.xy, ptNear, ptIn);
  return ptIn ? sqrt(ptNear) : -sqrt(ptNear);
}
vec3 ptRetouch(vec3 ptC, vec3 ptReach) {
  vec3 ptLms = vec3(
    dot(ptC, vec3(0.4122214708, 0.5363325363, 0.0514459929)),
    dot(ptC, vec3(0.2119034982, 0.6806995451, 0.1073969566)),
    dot(ptC, vec3(0.0883024619, 0.2817188376, 0.6299787005)));
  ptLms = sign(ptLms) * pow(abs(ptLms), vec3(0.3333333333));
  vec3 ptLab = vec3(
    dot(ptLms, vec3(0.2104542553, 0.793617785, -0.0040720468)),
    dot(ptLms, vec3(1.9779984951, -2.428592205, 0.4505937099)),
    dot(ptLms, vec3(0.0259040371, 0.7827717662, -0.808675766)));
  float ptRed = ptLab.x > 0.0001 ? ptLab.y / ptLab.x : 0.0;
  ptReach.z *= 1.0 - smoothstep(${f(REDNESS.tooth)}, ${f(REDNESS.lip)}, ptRed);
  float ptEase = 1.0 - smoothstep(${f(EASE.from)}, ${f(EASE.to)}, dot(ptC, vec3(0.2126729, 0.7151522, 0.072175)));
  float ptStops = dot(ptReach, vec3(${f(EFFECT.irises.stops)}, ${f(EFFECT.whites.stops)}, ${f(EFFECT.teeth.stops)})) * ptEase;
  ptLab.yz *= 1.0 + dot(ptReach, vec3(${f(EFFECT.irises.colour)}, ${f(EFFECT.whites.colour)}, ${f(EFFECT.teeth.colour)}));
  ptLms = vec3(
    dot(ptLab, vec3(1.0, 0.3963377774, 0.2158037573)),
    dot(ptLab, vec3(1.0, -0.1055613458, -0.0638541728)),
    dot(ptLab, vec3(1.0, -0.0894841775, -1.291485548)));
  ptLms = ptLms * ptLms * ptLms;
  return exp2(ptStops) * vec3(
    dot(ptLms, vec3(4.0767416621, -3.3077115913, 0.2309699292)),
    dot(ptLms, vec3(-1.2684380046, 2.6097574011, -0.3413193965)),
    dot(ptLms, vec3(-0.0041960863, -0.7034186147, 1.707614701)));
}
`;

export const RETOUCH_GLSL = `if (ptFaces > 0.0) {
  vec2 ptScale = vec2(uImageAspect, 1.0);
  vec2 ptP = srcUv * ptScale;
  vec3 ptReach = vec3(0.0);
  for (int i = 0; i < ${MAX_FACES}; i++) {
    if (float(i) >= ptFaces) break;
    vec4 ptAmount = ptAmounts[i];
    if (ptAmount.x + ptAmount.y > 0.0) {
      for (int e = 2 * i; e < 2 * i + 2; e++) {
        vec4 ptEye = ptEyes[e];
        if (distance(ptP, ptEye.xy * ptScale) >= ptEye.z) continue;
        vec4 ptIris = ptIrises[e];
        float ptOpen = smoothstep(-ptIris.w, ptIris.w, ptInside(ptP, ptLids[4 * e], ptLids[4 * e + 1], ptLids[4 * e + 2], ptLids[4 * e + 3]));
        float ptIn = 1.0 - smoothstep(${f(RIM.iris.from)} * ptIris.z, ${f(RIM.iris.to)} * ptIris.z, distance(ptP, ptIris.xy * ptScale));
        ptReach.xy = max(ptReach.xy, ptOpen * vec2(ptIn, 1.0 - ptIn) * ptAmount.xy);
      }
    }
    vec4 ptMouth = ptMouths[i];
    if (ptAmount.z > 0.0 && distance(ptP, ptMouth.xy * ptScale) < ptMouth.z) {
      ptReach.z = max(ptReach.z, ptAmount.z * smoothstep(-ptMouth.w, ptMouth.w, ptInside(ptP, ptOpenings[4 * i], ptOpenings[4 * i + 1], ptOpenings[4 * i + 2], ptOpenings[4 * i + 3])));
    }
  }
  if (ptReach.x + ptReach.y + ptReach.z > 0.0) lin = ptRetouch(lin, ptReach);
}`;

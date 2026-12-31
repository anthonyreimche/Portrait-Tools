// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// The landmark model: GLR-Small v4.0 (Apache-2.0, Google), downloaded once
// from a fixed commit of the publisher's own page and kept by Safelight, which
// checks it against its SHA-256 every time it is read. Its publisher states it
// was trained on consented and synthetic data only
// (https://github.com/google/GNM, gnm/prediction, Data Provenance and Privacy).

import type { CachedFileSpec } from "../safelight";

const COMMIT = "e7139c988ea7c1c6f0fc481fc0a5d7198f0f217a";

export const MODEL: CachedFileSpec & { bytes: number } = {
  name: "glr_head_small_v4_0.tflite",
  url: `https://huggingface.co/google/glr-v4/resolve/${COMMIT}/v4_0/tflite/glr_head_small/model.tflite`,
  sha256: "3bc19356b095dd4973e9781c771eb0838787f7dc5c3e1544b56c7670d01cb174",
  bytes: 33_359_088,
};

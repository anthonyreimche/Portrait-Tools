// Copies the LiteRT files the landmark model's worker loads into dist/litert,
// beside the bundle: the plain WebAssembly build's loader and binary. Its
// Apache-2.0 licence is in THIRD-PARTY-NOTICES.md.

import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(root, "node_modules", "@litertjs", "core", "wasm");
const to = join(root, "dist", "litert");
mkdirSync(to, { recursive: true });
for (const name of ["litert_wasm_internal.js", "litert_wasm_internal.wasm"]) copyFileSync(join(from, name), join(to, name));
console.log("Copied LiteRT into dist/litert.");

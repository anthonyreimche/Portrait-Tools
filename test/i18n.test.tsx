// Portrait Tools in the interface's language. Its text is keyed by the
// English: every string it can show is translated in every language it ships,
// with the same placeholders, and Undo's step names stay in English.

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import manifest from "../safelight.json";
import { activate, deactivate } from "../src/index";
import { FACES_TOOL, FacesOverlay } from "../src/Overlay";
import { facesPatch } from "../src/pack";
import { PortraitPanel } from "../src/Panel";
import { SLIDERS } from "../src/params";
import { React } from "../src/rt";
import { store } from "../src/store";
import { fakeApi } from "./support/fake-api";
import { face } from "./support/faces";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LOCALES = join(ROOT, "locales");
const locale = (code: string): Record<string, string> => JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

/** The text the source hands to t(…) or failure(…) as it stands. */
function written(): string[] {
  const files = readdirSync(join(ROOT, "src"), { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".d.ts"));
  return files.flatMap((f) => [...readFileSync(join(ROOT, "src", f), "utf8").matchAll(/\b(?:t|failure)\(\s*("(?:[^"\\]|\\.)*")/g)].map((m) => JSON.parse(m[1]) as string));
}

const KEYS = [...new Set([manifest.name, ...SLIDERS.flatMap((s) => [s.group, s.label, s.tip]), ...written()])].sort();

afterEach(() => {
  cleanup();
  deactivate();
});

describe("Portrait Tools in other languages", () => {
  it("ships the languages it declares", () => {
    expect(readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort()).toEqual([...manifest.languages.available].sort());
  });

  it.each(manifest.languages.available)("translates everything into %s", (code) => {
    const table = locale(code);
    expect(KEYS.filter((k) => !(k in table)), "missing").toEqual([]);
    expect(Object.keys(table).filter((k) => !KEYS.includes(k)), "unused").toEqual([]);
    for (const k of KEYS) expect(placeholders(table[k]), k).toEqual(placeholders(k));
  });

  it("asks for nothing the locale files don't hold", () => {
    const rig = fakeApi(facesPatch([face(), face()], 1.5));
    activate(rig.api);
    act(() => rig.setImageRect({ x: 0, y: 0, w: 1500, h: 1000 }));
    act(() => store().setState({ work: { kind: "download", share: 0.5 }, error: null }));
    render(<PortraitPanel />);
    act(() => rig.api.develop.setCanvasTool(FACES_TOOL));
    render(<FacesOverlay />);
    expect([...rig.asked].filter((k) => !KEYS.includes(k))).toEqual([]);
  });

  it("keeps Undo's step names in English", () => {
    const fr = locale("fr");
    const rig = fakeApi(facesPatch([face()], 1.5), { language: "fr", messages: fr });
    activate(rig.api);
    const { container } = render(<PortraitPanel />);
    expect(rig.sliders(container).map((s) => s.label)).toEqual(SLIDERS.map((s) => fr[s.label]));
    act(() => rig.sliders(container)[0].onChange(30));
    act(() => rig.sliders(container)[0].onCommit?.());
    expect(rig.commits).toEqual(["Portrait: Irises"]);
  });
});

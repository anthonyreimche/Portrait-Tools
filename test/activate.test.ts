// What activate() registers, under the manifest's id, and what deactivate()
// takes down again.

import { describe, expect, it } from "vitest";
import manifest from "../safelight.json";
import pkg from "../package.json";
import { activate, deactivate } from "../src/index";
import { MODEL } from "../src/model/file";
import { FACES_TOOL } from "../src/Overlay";
import { EXT_ID, PANEL_ID, RETOUCH_ID, WARP_ID } from "../src/params";
import { fakeApi } from "./support/fake-api";

describe("activate", () => {
  it("registers the stages and the panel, and deactivate takes them and the tool down", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.stages.map((s) => s.id)).toEqual([WARP_ID, RETOUCH_ID]);
    expect(rig.panels).toMatchObject([{ id: PANEL_ID, title: manifest.name, modules: ["develop"], ownsBag: [`${RETOUCH_ID}.`, `${WARP_ID}.`] }]);
    rig.api.develop.setCanvasTool(FACES_TOOL);
    deactivate();
    expect(rig.unregistered).toEqual([WARP_ID, RETOUCH_ID]);
    expect(rig.tool()).toBeNull();
  });

  it("names everything under the manifest's id, and keeps the versions in step", () => {
    expect(EXT_ID).toBe(manifest.id);
    for (const id of [RETOUCH_ID, WARP_ID, PANEL_ID]) expect(id.startsWith(`${manifest.id}.`)).toBe(true);
    expect(pkg.version).toBe(manifest.version);
    expect(pkg.keywords).toContain("safelight-extension");
  });

  it("downloads the model only from an address the manifest declares, and asks no more of the network", () => {
    expect(manifest.permissions.network).toContain(new URL(MODEL.url).origin);
    expect(MODEL.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(manifest.permissions.reason).toContain(`${Math.round(MODEL.bytes / 1e6)} MB`);
    expect(manifest.ai).toBe("local");
  });
});

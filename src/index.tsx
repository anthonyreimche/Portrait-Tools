// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
//
// Brighten eyes, whiten teeth and reshape a face by its own features. A face
// is 46 points on the photo, placed by a landmark model (model/) or by hand
// (Overlay.tsx). Registers the two stages (stages.ts) and the panel
// (Panel.tsx).

import { clearFaces, readAll } from "./edit";
import { startFaces, stopFaces, cancelWork } from "./faces";
import { PortraitPanel } from "./Panel";
import { EXT_ID, PANEL_ID, RETOUCH_ID, WARP_ID } from "./params";
import { initRuntime } from "./rt";
import type { SafelightAPI } from "./safelight";
import { retouchStage, warpStage } from "./stages";
import { initStore, store } from "./store";

export { EXT_ID, PANEL_ID };

let host: SafelightAPI | null = null;
let stops: (() => void)[] = [];

export function activate(api: SafelightAPI): void {
  initRuntime(api);
  initStore();
  host = api;
  api.registerProcessingStage(warpStage());
  api.registerProcessingStage(retouchStage());
  startFaces();
  api.registerPanel({
    id: PANEL_ID,
    title: "Portrait Tools",
    component: PortraitPanel,
    defaultDock: { module: "develop", direction: "right", width: 268 },
    modules: ["develop"],
    onReset: clearFaces,
    ownsBag: [`${RETOUCH_ID}.`, `${WARP_ID}.`],
  });
  const { useDevelopStore } = api.stores;
  stops = [
    // With the last panel the points leave the photo.
    store().subscribe((s, prev) => {
      if (s.panels === 0 && prev.panels > 0) api.develop.setCanvasTool(null);
    }),
    useDevelopStore.subscribe((s, prev) => {
      if (s.photoId !== prev.photoId) {
        cancelWork();
        store().setState({ selected: 0, error: null });
      } else if (s.paramBag !== prev.paramBag) {
        // An undo may have taken the chosen face away.
        const last = Math.max(0, readAll().length - 1);
        if (store().getState().selected > last) store().setState({ selected: last });
      }
    }),
  ];
}

export function deactivate(): void {
  const api = host;
  if (!api) return;
  host = null;
  // A throw here would skip the host's sweep of this extension's
  // registrations, so a failure is logged instead.
  try {
    for (const stop of stops) stop();
    stops = [];
    stopFaces();
    api.develop.setCanvasTool(null);
    api.unregisterProcessingStage(WARP_ID);
    api.unregisterProcessingStage(RETOUCH_ID);
  } catch (err) {
    console.warn("[portrait-tools] deactivate failed:", err);
  }
}

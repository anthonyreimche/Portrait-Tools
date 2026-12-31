// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// The panel's own state, never stored with the photo. Whether the points are
// being edited on the photo is whether this extension holds the canvas tool
// (api.develop.useCanvasToolHeld).

import { api } from "./rt";
import type { AppStore } from "./safelight";

export interface Work {
  kind: "download" | "find";
  /** How far along, 0 to 1. */
  share: number;
}

export interface PortraitUi {
  panels: number;
  /** The face the sliders act on. */
  selected: number;
  work: Work | null;
  error: string | null;
}

let instance: AppStore<PortraitUi> | null = null;

export function initStore(): void {
  instance = api.stores.create<PortraitUi>()(() => ({ panels: 0, selected: 0, work: null, error: null }));
}

export function store(): AppStore<PortraitUi> {
  if (!instance) throw new Error("Portrait Tools' store is used before activate()");
  return instance;
}

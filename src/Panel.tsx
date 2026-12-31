// Portrait Tools, a Safelight extension (GPL-3.0-or-later).
// The panel: Find Faces, the points on the photo and Delete, a button per face
// when there are several, then the chosen face's sliders. A slider drag writes
// live and commits on release, one undo step.

import { commit, deleteFace, readAll, setSetting } from "./edit";
import { cancelWork, findFaces } from "./faces";
import { FACES_TOOL } from "./Overlay";
import { GROUPS, MAX_FACES, SLIDERS, type SliderSpec } from "./params";
import { React, api } from "./rt";
import { store } from "./store";

export function PortraitPanel() {
  const { Slider } = api.components;
  const { Button, Callout, ProgressBar, Row, Section, Stack, Text } = api.ui;
  api.stores.useDevelopStore((s) => s.paramBag);
  const photoId = api.stores.useDevelopStore((s) => s.photoId);
  const { selected, work, error } = store()();
  const held = api.develop.useCanvasToolHeld();
  const t = api.i18n.useT();
  const faces = readAll();
  const face = faces[selected];

  React.useEffect(() => {
    store().setState((s) => ({ panels: s.panels + 1 }));
    return () => store().setState((s) => ({ panels: s.panels - 1 }));
  }, []);

  const slider = (spec: SliderSpec) => (
    <Slider
      key={spec.key}
      label={t(spec.label)}
      title={t(spec.tip)}
      value={face?.settings[spec.key] ?? 0}
      min={spec.min}
      max={100}
      step={1}
      defaultValue={0}
      onChange={(v) => setSetting(store().getState().selected, spec, v)}
      onCommit={() => {
        const index = store().getState().selected;
        commit(spec.history, `Face ${index + 1} · ${readAll()[index]?.settings[spec.key] ?? 0}`);
      }}
    />
  );

  const working = work?.kind === "download" ? t("Downloading the face model") : t("Finding faces");

  return (
    <Stack gap={6} style={{ padding: 12 }}>
      <Row gap={4} wrap>
        <Button
          size="sm"
          disabled={!photoId || work !== null || faces.length >= MAX_FACES}
          title={t("Finds the faces in the photo and places their points. The first time, this downloads the face model (33 MB) and keeps it. Photos are read on this computer.")}
          onClick={() => void findFaces()}
        >
          {t("Find Faces")}
        </Button>
        <Button
          size="sm"
          active={held}
          disabled={!photoId}
          title={
            held
              ? t("Stop editing points on the photo (Esc)")
              : t("Show the faces' points on the photo. Drag a point, or a whole eye, nose or mouth by its line. Draw a box round a face, from the forehead to the chin, to add it")
          }
          onClick={() => api.develop.setCanvasTool(held ? null : FACES_TOOL)}
        >
          {held ? t("Done") : faces.length > 0 ? t("Edit Points") : t("Place by Hand")}
        </Button>
        <Button size="sm" variant="ghost" disabled={!face} title={t("Take the chosen face's points and changes off the photo")} onClick={() => deleteFace(selected)}>
          {t("Delete")}
        </Button>
      </Row>
      {work && (
        <Stack gap={4}>
          <ProgressBar value={work.share} label={working} />
          <Row gap={4}>
            <Text tone="muted">{working}</Text>
            <Button size="sm" variant="ghost" onClick={cancelWork}>
              {t("Cancel")}
            </Button>
          </Row>
        </Stack>
      )}
      {error !== null && (
        <Callout tone="error" role="alert">
          {error}
        </Callout>
      )}
      {faces.length > 1 && (
        <Row gap={4} wrap>
          {faces.map((_, i) => (
            <Button
              key={i}
              size="sm"
              active={i === selected}
              aria-label={t("Face {number}", { number: i + 1 })}
              title={t("Change this face. Faces are numbered from the left of the photo")}
              onClick={() => store().setState({ selected: i })}
            >
              {i + 1}
            </Button>
          ))}
        </Row>
      )}
      {face &&
        GROUPS.map((group) => (
          <Section key={group} title={t(group)}>
            <Stack gap={2}>{SLIDERS.filter((s) => s.group === group).map(slider)}</Stack>
          </Section>
        ))}
    </Stack>
  );
}

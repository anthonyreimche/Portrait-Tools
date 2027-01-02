# Portrait Tools for Safelight

Brighten eyes, whiten teeth and reshape a face by its own eyes, nose, mouth and outline.

Each face on the photo has points that mark its features, and its own sliders. The sliders act on the features the points mark, so the skin, hair and background round them stay as they were.

## Using it

1. Open the **Portrait Tools** panel in Develop and click **Find Faces**. It places the points on every face it is sure of.
2. With several faces, pick one by its number. They are numbered from the left of the photo.
3. Move the sliders.

![Find Faces marks the face in a portrait with points, the view moves in on the eyes, and Irises and Whites make them a little brighter.](media/clip-eyes.webp)

**Edit Points** shows the points on the photo. Drag a point to reshape a feature, a line to move the whole eye, nose, mouth or face, and the ring to fit it to the iris. Zoom in, and the smaller features show their points too. **Delete** takes the chosen face off, and **Esc** puts the points away.

If a face isn't found, click **Edit Points** (**Place by Hand** on a photo with no faces yet) and draw a box round it, from the forehead to the chin.

### The sliders

| Group | Slider | What it does |
| --- | --- | --- |
| Eyes | Irises | Brightens the coloured part, by up to one stop, and makes its colour a little richer |
| | Whites | Brightens the whites and takes out redness |
| | Size | Makes the eyes larger or smaller |
| Mouth | Whiten teeth | Takes the yellow out of the teeth and brightens them a little. Lips and gums keep their colour |
| | Width | Makes the mouth wider or narrower |
| | Smile | Lifts or lowers the corners of the mouth |
| Nose | Width | Makes the nose wider or narrower |
| Face | Width, Jaw | Makes the whole face, or the jaw alone, wider or slimmer |
| | Chin | Makes the chin longer or shorter |

## Finding faces

Faces are found by a small AI model that runs on this computer. No photo or face leaves it. The model (33 MB) is downloaded once, from its publisher's page, the first time you click **Find Faces**. Placing points by hand never downloads anything; once the model is there, a box you draw is fitted to the face by it.

It finds faces turned toward the camera best. Small faces, in a crowd or behind someone close to the camera, may be missed: draw a box round those.

The points only say where a face's features are. They don't tell who anyone is, and nothing is compared between photos.

## Things to know

- Points and sliders are saved with each photo's edit: undo and redo step through them, and thumbnails and exports show them. Presets leave them out, as they belong to one photo.
- Reshaping moves where the photo is read, before anything else is applied, so the rest of your edit follows the new shape. A straight line right behind a face bends with it.
- A photo holds up to eight faces.
- The panel's reset takes every face off the photo.

## Languages

The panel follows Safelight's language: English, French, German, Simplified Chinese and Traditional Chinese. The translations are in `locales/`, keyed by the English text. Undo's step names stay in English, because they are saved with the edit.

## Install and develop

```bash
npm install
npm run check      # typecheck, build, then test
npm run test:gpu   # the two stages on the real renderer, in a SafeLight checkout
```

Needs Safelight 3.2.11 or newer. Install **Developer Tools** from the Extensions store to load it from this folder; Safelight reads `dist/index.js`.

## Credits and licence

GPL-3.0-or-later. See `LICENSE`. The face model is GLR-Small v4.0 by Google and the runtime is LiteRT, both Apache-2.0: see `THIRD-PARTY-NOTICES.md`.

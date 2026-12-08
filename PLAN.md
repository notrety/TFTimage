# TFT Graphics Editor: Plan

## Goal
A website where I can drag TFT champions, items, augments and traits onto a canvas, add text and tier lists, and export the result as a high-quality PNG for social media, guides and videos.

## Layout

```
┌──────────────────────── Toolbar ────────────────────────┐
│ Text | Shape | Tier list | Undo | Redo | BG | Export PNG │
├──────────┬───────────────────────────────┬──────────────┤
│ Asset    │                               │ Properties   │
│ library  │     Artboard on gray          │ (selected    │
│ (tabs +  │     workspace, zoom + pan     │  object)     │
│ search)  │                               │              │
└──────────┴───────────────────────────────┴──────────────┘
```

- **Left: asset library.** Tabs for Champions, Items, Augments, Traits. A search box. Champions are filterable by cost (1–5). Drag an icon onto the canvas, or click to add it at the center.
- **Center: canvas.** A fixed-size artboard on a gray workspace. Size presets: 1920×1080 (default), 1080×1080, 1080×1350, 1280×720. Zoom with Ctrl/Cmd + scroll, pan with space + drag, "fit to screen" button.
- **Top: toolbar.** Add text, add rectangle, add tier list, undo/redo, background, export.
- **Right: properties panel** for the selected object (see each phase).

---

## Phase 0: Setup
- Scaffold Vite + React + TypeScript, Tailwind, react-konva, zustand, ESLint.
- Basic three-panel layout with placeholder content.
- **Done when:** `npm run dev` shows the empty layout, and build and lint pass.

## Phase 1: Canvas basics + export
- Artboard with size presets, zoom, pan, fit to screen.
- Add an image (use a placeholder image from `public/` for now).
- Select (click), multi-select (shift-click and drag box), move, resize and rotate with a Konva Transformer, delete with Delete/Backspace.
- Background: solid color picker.
- **Export PNG:** exports only the artboard at its real size, at `pixelRatio: 2`, with filename `tft-graphic-YYYYMMDD-HHMM.png`. Hide the selection handles during export.
- **Done when:** I can add images, arrange them, and export a sharp PNG that matches the artboard regardless of zoom.

## Phase 2: TFT asset library
- `scripts/fetch-tft-data.ts` (run with `npm run fetch-data`):
  - Download the TFT data from Riot's Data Dragon (latest version from `https://ddragon.leagueoflegends.com/api/versions.json`, then `/cdn/{version}/data/en_US/tft-{champion,item,augments,trait}.json`). Inspect its real structure first. Don't assume field names. (Switched from Community Dragon, which lagged a set behind.)
  - Pick out the **current set** only: champions (name, cost, icon), traits, items and augments. (Data Dragon does not list champion traits.) Filter out non-playable units, tutorial/test entries and duplicates.
  - Work out the icon URLs from the paths in the JSON (verify the conversion by actually downloading a few) and save the icons as PNG/WebP in `public/assets/tft/{champions,items,augments,traits}/`.
  - Write normalized data to `src/data/tft.json`: `{ set, patch, champions[], items[], augments[], traits[] }` with local icon paths.
  - Log counts per category and any icons that failed to download.
- Sidebar: tabs, search, cost filter for champions, a grid of icons with names on hover, lazy-loaded.
- Drag from the sidebar onto the canvas (drop where the cursor is) and click to add at the center.
- **Champion icon options** in the properties panel: border colored by cost (1 gray, 2 green, 3 blue, 4 purple, 5 gold), border width, rounded corners on/off, optional star level (1–3) shown above the icon.
- **Done when:** I can search for any current-set champion/item/augment/trait, drop it on the canvas, and export it.

## Phase 3: Text boxes
- Add text from the toolbar. Double-click to edit inline (textarea overlay positioned over the Konva text).
- Properties: font family (include 2–3 bold display fonts from Google Fonts, self-hosted), size, color, bold/italic, alignment, line height, outline (stroke color + width), drop shadow.
- Resizing a text box changes its width (wrapping), not its scale.
- **Done when:** I can add readable title and label text over busy backgrounds and it exports correctly with the right fonts.

## Phase 4: Quality of life
- Undo/redo (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z), at least 50 steps.
- Layer order: bring forward/back, to front/back. A simple layers list in the properties panel.
- Copy/paste/duplicate (Ctrl/Cmd+C/V/D).
- Arrow keys nudge 1px, Shift+arrow 10px.
- Snapping and alignment guides to the artboard center/edges and other objects.
- Align/distribute buttons for multi-select.
- Lock and hide objects.
- Rectangles/shapes: fill, stroke, corner radius, opacity (useful for panels behind text).

## Phase 5: Tier list block
- "Add tier list" creates one grouped object on the canvas.
- Defaults to rows S, A, B, C, D, each with a colored label cell on the left (S red, A orange, B yellow, C green, D blue) and a content area on the right.
- Drag assets from the sidebar onto a row: they snap into the row, left to right, at a uniform icon size, wrapping if needed. Dragging an icon within or between rows reorders/moves it. Dragging it out of the tier list removes it.
- Properties: edit row labels and colors, add/remove/reorder rows, icon size, gap, row background color, label font.
- The whole tier list moves/resizes as one object, and text boxes can sit on top of it.
- **Done when:** I can build a full augment or comp tier list and export it.

## Phase 6: Save and load
- Autosave the current project to localStorage.
- Projects list: new, rename, duplicate, delete.
- Export/import a project as a `.json` file.
- "Save as template": reuse a layout as a starting point.

## Phase 7: Extras (later)
- Background image upload (splash art, etc.) with fit/fill options. Uploaded images are stored as data URLs so export still works.
- Upload my own images/logos into a "My assets" tab.
- Copy PNG to clipboard.
- Trait icons with tier-colored hexagon backgrounds (bronze/silver/gold/prismatic).
- Install as a PWA (offline use, own window).

---

## Non-goals
- No hex board.
- No accounts or backend.
- No live data from the Riot API at runtime.

## Notes
- This is a free fan tool. Add a small footer disclaimer in line with Riot's "Legal Jibber Jabber" policy (not endorsed by Riot Games, etc.).
- When a new TFT set comes out: re-run `npm run fetch-data` and rebuild. No code changes should be needed.

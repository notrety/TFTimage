# TFT Graphics Editor

A browser-based canvas editor for making Teamfight Tactics graphics (comp guides, tier lists, meta posts) and exporting them as PNG images. Think "mini Canva with a built-in TFT asset library."

The full spec and build phases are in `PLAN.md`. Read it before starting any phase, and only work on the phase you are asked to do.

## Stack
- React 18 + Vite + TypeScript (strict mode)
- `react-konva` / `konva` for the canvas
- Tailwind CSS for all UI outside the canvas
- `zustand` for app state (canvas objects, selection, history)
- No backend. Everything runs in the browser and is deployable as a static site.

## Project structure
```
scripts/fetch-tft-data.ts   # downloads current-set data + icons from Riot's Data Dragon
public/assets/tft/          # downloaded icons (generated, do not hand-edit)
src/data/tft.json           # normalized game data (generated)
src/components/             # UI: Sidebar, Toolbar, PropertiesPanel, Canvas
src/canvas/                 # Konva node components (ImageNode, TextNode, TierListNode...)
src/store/                  # zustand stores
src/lib/                    # export, save/load, helpers
src/types/                  # shared types
```

## Rules
- **All images must be served from our own origin** (`public/assets/tft/`). Never load icons from a remote URL at runtime: cross-origin images taint the canvas and break PNG export.
- **The artboard size is separate from the zoom level.** Export always uses the artboard's real size at `pixelRatio: 2`, regardless of zoom or pan.
- **Load fonts before drawing text** (`document.fonts.load(...)`), and redraw after they load.
- Canvas objects are plain serializable data in the store (id, type, x, y, width, height, rotation, props). Konva components render from that data. This keeps undo/redo and save/load simple.
- Generated game data is kept separate from the code. A new TFT set should only require re-running the fetch script.
- Keep components small. Prefer one component per file.
- Don't add dependencies without a clear reason. Say which ones you added and why.

## Workflow
- After making changes, run `npm run build` and `npm run lint`, and fix all errors before saying you are done.
- At the end of each phase, list what was built, anything left out, and how to test it manually.
- Don't start the next phase until asked.

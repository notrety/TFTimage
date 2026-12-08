# TFT Graphics Editor

A browser-based editor for making Teamfight Tactics graphics (comp guides, tier lists, meta posts) and exporting them as PNG images. Think "mini Canva with a built-in TFT asset library."

Everything runs in the browser. There is no backend, so it can be deployed as a static site.

## Features

- **Asset library** with the current set's champions, items, augments and traits. Search, filter champions by cost and augments by tier, then drag onto the canvas or click to add.
- **Champion icons** with cost-colored borders (prismatic for 7-cost), rounded corners and star levels.
- **Text** with self-hosted display fonts, outline and drop shadow. Double-click to edit in place.
- **Tier lists**: drop icons straight into rows, drag them between rows, and edit labels, colors, icon size and fonts.
- **Shapes** (rectangles with fill, stroke, corner radius and opacity), handy as panels behind text.
- **Editing tools**: undo/redo, copy/paste/duplicate, layers with lock and hide, snapping guides, align and distribute, and arrow-key nudging.
- **PNG export** at 2× the artboard size, whatever the zoom level. Presets: 1920×1080, 1080×1080, 1080×1350, 1280×720.
- **Projects** autosave in the browser. You can also export and import them as `.json` files and save layouts as templates.

## Getting started

Requires **Node.js 22.18 or newer** (the data script runs TypeScript directly with Node).

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run fetch-data` | Download the current set's data and icons (see below) |

## Updating for a new TFT set or patch

The game data and icons are generated and committed, so the app works without running the script. When a new set or patch comes out, run:

```bash
npm run fetch-data
npm run build
```

No code changes should be needed. The script:

- downloads the latest data from Riot's [Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon) and writes `src/data/tft.json`;
- saves icons to `public/assets/tft/{champions,items,augments,traits}/`;
- reads augment tiers (silver, gold, prismatic) from the icon colors, since Data Dragon doesn't list them;
- looks up support items using [Community Dragon](https://www.communitydragon.org/)'s item tags, with a built-in list as a fallback;
- removes icons left over from the previous set;
- prints counts per category, and any icons that failed to download.

Options: `-- --force` re-downloads every icon, and `-- --version 16.23.1` pins a Data Dragon version.

## How it works

- **Stack:** React 18, TypeScript (strict), Vite, Tailwind CSS, [Konva](https://konvajs.org/) via `react-konva` for the canvas, and `zustand` for state.
- **Document model:** canvas objects are plain, serializable data (position, size, rotation, props), and the Konva components render from that data. This keeps undo/redo, save/load and import/export simple.
- **Same-origin assets:** all images and fonts are served from this site. A cross-origin image would taint the canvas and break PNG export, so imported projects that reference remote images have those objects skipped.
- **Artboard vs. zoom:** the artboard size is independent of zoom and pan. Export always renders the artboard at its real size at `pixelRatio: 2`.

```
scripts/fetch-tft-data.ts   # downloads current-set data + icons
public/assets/tft/          # downloaded icons (generated)
public/fonts/               # self-hosted fonts + their licenses
src/data/tft.json           # normalized game data (generated)
src/canvas/                 # Konva nodes (images, text, tier lists...)
src/components/             # UI: toolbar, sidebar, properties panel, dialogs
src/store/                  # zustand stores (document, view, projects)
src/lib/                    # export, snapping, alignment, storage, helpers
src/types/                  # shared types
```

## Data and assets

- Game data and icons come from Riot Games via Data Dragon. Support item tags come from Community Dragon.
- The fonts are Inter, Bebas Neue, Anton and Oswald, all under the SIL Open Font License. The license files are in `public/fonts/`.

## Legal

TFT Graphics Editor isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.

# AGENTS.md

Instructions for AI coding agents working on the Soaring Symbols Penpot plugin. Human-facing docs live in `README.md`.

## Project

A [Penpot](https://penpot.app) plugin that searches the [Soaring Symbols](https://github.com/soaring-symbols/soaring-symbols) airlines and alliances and inserts their logos, icons and tails as vector layers. Penpot works like Figma (a main thread that owns the document, a UI in an iframe), but loads plugins from a URL, as Miro does, so the plugin follows both: `src/data.ts`, `src/ui.ts`, the panel and their tests started as copies of the [Figma plugin](https://github.com/soaring-symbols/figma)'s, the page's light and dark styles and the hosting as copies of the [Miro app](https://github.com/soaring-symbols/miro)'s, so a fix to one usually belongs in the others.

- `src/manifest.json` — what users install, by its URL (`https://penpot.soaringsymbols.org/manifest.json`): `"version": 2`, so `code` (`plugin.js`) and `icon` (`icon.png`) are read next to it, and the permissions `content:read`, `content:write` (`createShapeFromSvg`, the selection) and `allow:localstorage` (`penpot.localStorage`, for the settings). Adding a permission makes Penpot ask every user again.
- `src/plugin.ts` — the main thread, which owns the document: opens the UI (`penpot.ui.open`, relative to the manifest, with `?theme=` set to Penpot's theme), inserts a mark (`createShapeFromSvg`, resized to the size; into the single selected board, centered unless it has a flex or grid layout, else at the viewport center) and selects it, keeps the settings in `penpot.localStorage`, and passes theme changes and errors to the UI. It never touches the network.
- `src/ui.ts` + `src/index.html` — the UI iframe: the list and search (alliances with marks first, then airlines), the marks of an airline or alliance (a row per mark type, a column per file: color, mono, dark background), the column names as pills, and under them the size and the mono color (a picker, and the primary color in one click), a status line for errors (Penpot has no notifications for plugins) and a footer whose tip changes with the view. It sends `ready` when loaded and gets the settings back in `init`, since a message sent before the page loads is lost.
- `src/messages.ts` — the message types between the UI and the main thread, the default settings and `parseSettings`, which keeps only values the plugin offers.
- `src/data.ts` — pure helpers shared by the UI and the tests: data URLs (`DATA_LINE`), search ranking, asset tiles for an airline or an alliance, older marks from `history`, tinting mono SVGs.
- `src/_headers` — the response headers, copied into `dist/` for Workers static assets: `Access-Control-Allow-Origin: *`, without which Penpot can't fetch the manifest and `plugin.js`, and no `X-Frame-Options`, since Penpot shows the UI in a frame.
- `scripts/build.js` — esbuild: `src/plugin.ts` → `dist/plugin.js` and `src/ui.ts` → `dist/ui.js`, with the page, manifest, icon and headers copied next to them; `--serve` rebuilds on change and serves `dist/` at `http://localhost:4400` behind a small proxy that adds the CORS header esbuild's server lacks.
- `wrangler.jsonc` — the Cloudflare Worker (`soaring-symbols-penpot`) that serves `dist/` as static assets at `penpot.soaringsymbols.org`. Workers Builds runs `npm run build` and `npx wrangler deploy` on every push to `main`, and `wrangler deploy` replaces the Worker's settings with the file. Pushing to `main` reaches every user the next time they open the plugin, so it is the release.
- `store/` — `LISTING.md` (what to fill in on Penpot Hub's submission form), `PUBLISHING.md` (deploying and submitting, step by step), and the Hub's `cover.png` and `screenshot-1.png` to `screenshot-3.png`, copied from `exports/penpot/` in [soaring-symbols/brand](https://github.com/soaring-symbols/brand), where they are rendered, as is `src/icon.png` (`exports/penpot/icon.png`, 400 × 400, which the form takes too); change them there first. Update `LISTING.md` when a feature changes, and the images when the panel does.
- `test/` — unit tests for `src/data.ts` and `src/messages.ts`, run by Node's test runner with type stripping.

### Where the data comes from

As in the Figma plugin: `airlines.json`, `alliances.json` and the SVGs come from the published `soaring-symbols` npm package through jsDelivr, pinned to one release line (`DATA_LINE`, `"0.<minor>"`, in `src/data.ts`), read from the exact release the line points at (`RESOLVE_URL`, `setDataVersion`), with the lists bundled from the `soaring-symbols` dependency as the fallback.

The plugin's own versions follow the package release they were built against (`version` in `package.json`, e.g. `0.6.1`).

When the library releases a new minor line, update the plugin in one change: set `DATA_LINE`, move the `soaring-symbols` dependency to the line (`npm install soaring-symbols@^0.<minor>.0`), adapt the code, and push it to `main`, which deploys it.

## Commands

| Command             | What it does                                                                    |
| :------------------ | :------------------------------------------------------------------------------ |
| `npm run build`     | Build `dist/` (git-ignored), the folder to host.                                |
| `npm run dev`       | Rebuild on change and serve `dist/` at `http://localhost:4400` with CORS.       |
| `npm run preview`   | Build, then serve `dist/` with `wrangler dev` on port 4400, as the Worker does. |
| `npm run typecheck` | `tsc --noEmit`, with Penpot's API types from `@penpot/plugin-types`.            |
| `npm run lint`      | ESLint, then Prettier in check mode.                                            |
| `npm run format`    | Prettier.                                                                       |
| `npm test`          | `node --test` on `test/**/*.test.ts` (Node 22.18+).                             |

Dependencies are tracked in `package-lock.json` (npm).

## Gotchas

- Mono SVGs are drawn in `currentColor`, which Penpot would turn into black, so the UI replaces it with the chosen color (`tintSvg`) before sending a mark.
- Marks are square (a `64` viewBox for logos, `24` for icons and tails), so `plugin.ts` resizes the group to the size on both sides; resizing a group scales what it holds.
- Penpot has no drag and drop from a plugin's UI onto the canvas and no notifications: a click inserts, and errors show in the UI's status line.
- Penpot fires `themechange` only when its own theme setting changes: set to follow the system, it changes with the system's without a word to plugins. So the UI listens for `prefers-color-scheme` changes and asks the main thread, which answers with `penpot.theme`, read when asked (Penpot resolves the system's theme each time); `init` carries the theme too.
- With `"version": 2` in the manifest, Penpot moves the UI URL's query into its hash (`/#/?theme=dark`), so the UI reads the theme from either (`themeFromUrl`), never from `location.search` alone.
- `penpot.ui.open` takes a URL relative to the manifest: `./?theme=…` is the page at the root, which Workers assets serve as `index.html` (a link to `/index.html` would be redirected).
- The UI accepts messages only from `parent`, the Penpot window the plugin runs in.
- The main thread can only be tried inside Penpot. The UI can be checked in a browser at `http://localhost:4400/?theme=dark` (or `light`) while `npm run dev` runs: it lists airlines and shows their marks, and a click does nothing, since nothing answers its messages.
- In the UI, a key handler that moves focus to a button must `preventDefault()`, or the same key press clicks that button.
- The size and mono color row (`#controls`) moves into the detail view's marks while an airline is shown, and leaves the document when the list replaces them; `ui.ts` keeps references to it and its parts, so never look them up by id after the first airline.

## Conventions

- Prettier (4 spaces, single quotes, no semicolons, trailing commas, width 80) and ESLint with `typescript-eslint`, including a blank line before `return`, as in the library repo.
- Commits follow Conventional Commits, e.g. `feat: insert marks into the selected board`.

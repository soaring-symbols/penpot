# Soaring Symbols for Penpot

A [Penpot](https://penpot.app) plugin to search airlines by name, IATA or ICAO code and insert their [Soaring Symbols](https://github.com/soaring-symbols/soaring-symbols) logos, icons and tails into your designs as vector layers, along with the marks of airline alliances.

- Search 180+ airlines by name, other names they go by (SWISS), IATA or ICAO code, callsign or slug, and alliances (oneworld, SkyTeam, Star Alliance) by name. Cargo airlines are marked "Cargo", and searching "cargo" lists them.
- Click a mark to insert it at the center of your view, or into the board you have selected.
- Marks are inserted as groups named after the airline (e.g. "Vietnam Airlines logo"), at the size you pick, and the color of monochrome marks is yours to pick too, or the airline's primary color. Both are remembered.
- Each mark type gets a row with its color, mono and dark-background versions in columns.
- Airlines that changed their logo also list their earlier marks, under the years each was used.
- Follows Penpot's light or dark theme.

## Install

1. In a Penpot file, open the **Plugin Manager** (`Ctrl` + `Alt` + `P`, or **Plugins** in the main menu).
2. Paste `https://penpot.soaringsymbols.org/manifest.json`, choose **Install** and allow what it asks for: reading and changing the file's content, and keeping your size and color.
3. Open **Soaring Symbols** from the list.

## Development

Node 22.18 or newer.

```bash
npm install
npm run dev
```

`npm run dev` rebuilds on change and serves the plugin at `http://localhost:4400`. In Penpot, install `http://localhost:4400/manifest.json` from the Plugin Manager; Penpot loads it from your computer while `npm run dev` runs. To try only the UI, open `http://localhost:4400/?theme=dark` (or `light`) in a browser.

| Command             | What it does                                               |
| :------------------ | :--------------------------------------------------------- |
| `npm run build`     | Build the plugin into `dist/` with esbuild, ready to host. |
| `npm run dev`       | Rebuild on every change and serve the plugin on port 4400. |
| `npm run preview`   | Build, then serve it on port 4400 as the Worker does.      |
| `npm run typecheck` | Type-check with TypeScript.                                |
| `npm run lint`      | ESLint and Prettier.                                       |
| `npm test`          | Unit tests for the helpers in `src/` (Node test runner).   |

## Deploying and publishing

The plugin is a Cloudflare Worker that serves `dist/` as static assets, set up in [`wrangler.jsonc`](wrangler.jsonc), at `https://penpot.soaringsymbols.org`. How it is deployed and submitted to Penpot Hub is in [`store/PUBLISHING.md`](store/PUBLISHING.md).

## License

The plugin's code is [MIT](LICENSE). The airline marks are trademarks of their owners; read the package's [Disclaimer](https://github.com/soaring-symbols/soaring-symbols/blob/main/DISCLAIMER.md) before using them.

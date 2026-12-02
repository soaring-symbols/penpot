# Publishing the Penpot plugin

How the plugin reaches Penpot users: deployed from `main` to penpot.soaringsymbols.org, installed by its manifest URL, and listed on [Penpot Hub](https://penpot.app/penpothub/plugins). What to fill in there is in [`LISTING.md`](LISTING.md).

New airlines and fixed marks need no deploy: the plugin loads them from the soaring-symbols package on jsDelivr. A deploy is for the plugin's own code, or for a new release line of the package (see "Where the data comes from" in `AGENTS.md`).

## Deploy

Every push to `main` builds and deploys the Worker (Workers Builds), and every user gets the new version the next time they open the plugin. So, before pushing:

1. Run the checks:

    ```bash
    npm run typecheck && npm run lint && npm test
    ```

2. Try the change in Penpot with `npm run dev` and `http://localhost:4400/manifest.json` (see "Development" in `README.md`): insert a mark on the page and into a selected board, in color, mono and dark, in both themes.
3. Set `version` in `package.json` to the soaring-symbols release the plugin is built against (e.g. `0.6.1`).

### Set the Worker up

Once, in the Cloudflare dashboard: **Workers & Pages → Create → Import a repository**, pick soaring-symbols/penpot, keep the name `soaring-symbols-penpot`, and set the build command to `npm run build` and the deploy command to `npx wrangler deploy`. The first deploy adds the custom domain from `wrangler.jsonc`. Then check the manifest is served with the CORS header from `src/_headers`:

```bash
curl -sI https://penpot.soaringsymbols.org/manifest.json
```

## Submit to Penpot Hub

1. Fill in the form at <https://penpot.app/penpothub/plugins/create-plugin> from `LISTING.md`.
2. Once it is listed, add it to the website's ecosystem page and the roadmap in the library's `README.md`.

## After publishing

- If the update brings a change users notice, add a line for it under `### Ecosystem` in the release notes of the soaring-symbols release that shipped the feature (`docs/RELEASING.md` in the library repo says how).
- Keep `LISTING.md` in step with what is live.

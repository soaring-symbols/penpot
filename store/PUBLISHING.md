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

### Put the repository on GitHub

Once: create the empty public repository soaring-symbols/penpot on GitHub (no README or license, the repository has them), then push `main` to it:

```bash
git remote add origin git@github.com:soaring-symbols/penpot.git
git push -u origin main
```

### Set the Worker up

Once, in the Cloudflare dashboard: **Workers & Pages → Create → Import a repository**, pick soaring-symbols/penpot, keep the name `soaring-symbols-penpot`, and set the build command to `npm run build` and the deploy command to `npx wrangler deploy`. The first deploy adds the custom domain from `wrangler.jsonc`. Then check the manifest is served with the CORS header from `src/_headers`:

```bash
curl -sI https://penpot.soaringsymbols.org/manifest.json
```

## Submit to Penpot Hub

Penpot publishes only plugins that work, so submit once the hosted manifest installs and inserts marks in Penpot (<https://design.penpot.app>), not the development one.

1. Install `https://penpot.soaringsymbols.org/manifest.json` from the Plugin Manager (`Ctrl` + `Alt` + `P`) and insert a few marks, in both themes.
2. Open <https://penpot.app/penpothub/plugins/create-plugin> and fill in each field from `LISTING.md`, in the form's order: the texts from its code blocks, `src/icon.png` as the icon, `store/cover.png` as the cover, and the three screenshots in their order.
3. Tick the terms (<https://penpot.app/terms>) and choose **Submit plugin**. Penpot's team reviews it and writes to the contact email if needed; the form says nothing of how long it takes.
4. Once it is listed, copy its Penpot Hub address into `README.md` ("Install") and `LISTING.md`, and in soaring-symbols/website drop its `status` and `install` in `app/data/ecosystem.ts` for a link to the Hub page, drop the sentence on installing it from its manifest URL from its launch in `content/changelog/penpot.md` (the launch keeps its date, and shows as Landed once the `status` is gone), and in the library's `README.md` tick its roadmap item off and link the Hub page from the Ecosystem table.

## After publishing

- If the update brings a change users notice, add a `## <date>` section for it to `content/changelog/penpot.md` in soaring-symbols/website, dated the day users could have it (`content/changelog/README.md` there says how).
- Keep `LISTING.md` in step with what is live.

// Builds the plugin into dist/, the folder that is hosted: plugin.js (the
// main thread, src/plugin.ts) next to manifest.json and the icon, and the
// UI (index.html, src/ui.ts bundled into ui.js) with the response headers
// (_headers). With --serve it rebuilds on change and serves dist/ at
// http://localhost:4400, whose manifest.json Penpot can load.
import { copyFile, mkdir, rm } from 'node:fs/promises'
import * as esbuild from 'esbuild'

const serve = process.argv.includes('--serve')
const OUT = 'dist'
const PORT = 4400
const FILES = ['index.html', 'manifest.json', 'icon.png', '_headers']

const copyFiles = {
    name: 'copy-files',
    setup(build) {
        build.onEnd(async (result) => {
            if (result.errors.length) return
            await mkdir(OUT, { recursive: true })
            for (const file of FILES) {
                await copyFile(`src/${file}`, `${OUT}/${file}`)
            }
        })
    },
}

// A fresh dist/ for the hosted build, without the source maps --serve writes
if (!serve) await rm(OUT, { recursive: true, force: true })

const ctx = await esbuild.context({
    entryPoints: { plugin: 'src/plugin.ts', ui: 'src/ui.ts' },
    outdir: OUT,
    bundle: true,
    minify: !serve,
    sourcemap: serve,
    target: 'es2020',
    format: 'iife',
    logLevel: 'info',
    plugins: [copyFiles],
})

if (serve) {
    await ctx.watch()
    // esbuild's server sends no CORS headers, which Penpot needs to fetch
    // the manifest, so it runs behind a small proxy that adds them
    const { port } = await ctx.serve({ servedir: OUT, port: PORT + 1 })
    const http = await import('node:http')
    http.createServer((req, res) => {
        const upstream = http.request(
            { port, path: req.url, method: req.method, headers: req.headers },
            (proxied) => {
                res.writeHead(proxied.statusCode ?? 502, {
                    ...proxied.headers,
                    'access-control-allow-origin': '*',
                })
                proxied.pipe(res)
            },
        )
        req.pipe(upstream)
    }).listen(PORT, () =>
        console.log(`Penpot manifest: http://localhost:${PORT}/manifest.json`),
    )
} else {
    await ctx.rebuild()
    await ctx.dispose()
}

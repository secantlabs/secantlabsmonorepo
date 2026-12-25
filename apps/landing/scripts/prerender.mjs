// Runs after `vite build`. Renders the page to HTML inside the built #root, so
// its text is in the file itself: link scrapers, AI crawlers and any search
// engine that skips JavaScript would otherwise see an empty <div>.
import { readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { renderToString } from "react-dom/server";
import { build } from "vite";

const OUT = resolve("node_modules/.prerender");
const FILE = resolve("dist/index.html");
const EMPTY_ROOT = '<div id="root"></div>';

await build({
  logLevel: "error",
  build: {
    ssr: "src/main.tsx",
    outDir: OUT,
    copyPublicDir: false,
    rollupOptions: { output: { entryFileNames: "page.mjs" } },
  },
});
const { page } = await import(pathToFileURL(resolve(OUT, "page.mjs")).href);
const html = renderToString(page);

const shell = await readFile(FILE, "utf8");
if (!shell.includes(EMPTY_ROOT)) throw new Error("dist/index.html: no empty #root");
await writeFile(FILE, shell.replace(EMPTY_ROOT, () => `<div id="root">${html}</div>`));
await rm(OUT, { recursive: true, force: true });
console.log(`prerendered / (${html.replace(/<[^>]+>/g, " ").split(/\s+/).length} words)`);

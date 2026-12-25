// Runs after `vite build`. Renders each page to HTML inside its built #root, so
// its text is in the file itself: link scrapers, AI crawlers and any search
// engine that skips JavaScript would otherwise see an empty <div>.
import { readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { renderToString } from "react-dom/server";
import { build } from "vite";

const OUT = resolve("node_modules/.prerender");
const EMPTY_ROOT = '<div id="root"></div>';
const PAGES = { main: "index.html", teachers: "teachers/index.html" };

await build({
  logLevel: "error",
  build: {
    ssr: true,
    outDir: OUT,
    copyPublicDir: false,
    rollupOptions: {
      input: Object.keys(PAGES).map((name) => `src/${name}.tsx`),
      output: { entryFileNames: "[name].mjs" },
    },
  },
});

for (const [name, path] of Object.entries(PAGES)) {
  const { page } = await import(pathToFileURL(resolve(OUT, `${name}.mjs`)).href);
  const html = renderToString(page);
  const file = resolve("dist", path);
  const shell = await readFile(file, "utf8");
  if (!shell.includes(EMPTY_ROOT)) throw new Error(`dist/${path}: no empty #root`);
  await writeFile(file, shell.replace(EMPTY_ROOT, () => `<div id="root">${html}</div>`));
  console.log(`prerendered ${path} (${html.replace(/<[^>]+>/g, " ").split(/\s+/).length} words)`);
}
await rm(OUT, { recursive: true, force: true });

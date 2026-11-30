import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { transformSync } from "esbuild";
import { defineConfig, type Plugin } from "vitest/config";

// Themes are imported as text, the same way the build does it (tsup `loader: { ".css": "text" }`).
const cssAsText: Plugin = {
  name: "css-as-text",
  enforce: "pre",
  resolveId(source, importer) {
    if (source.endsWith(".css") && importer) return `\0css-text:${resolve(dirname(importer), source)}.js`;
  },
  load(id) {
    if (id.startsWith("\0css-text:")) return `export default ${JSON.stringify(readFileSync(id.slice(10, -3), "utf8"))};`;
  },
};

export default defineConfig({
  plugins: [cssAsText],
  define: { __CODELIGHT_THEME__: JSON.stringify(transformSync(readFileSync("src/styles/default.css", "utf8"), { loader: "css", minify: true }).code) },
  test: { environment: "node" },
});

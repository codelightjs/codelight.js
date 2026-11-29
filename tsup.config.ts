import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { transformSync } from "esbuild";
import { defineConfig, type Options } from "tsup";

const { version } = JSON.parse(readFileSync("./package.json", "utf8")) as { version: string };
const banner = `/*! codelight.js ${version} | MIT License | https://github.com/codelightjs/codelight.js */`;
const shared: Options = { target: "es2020", loader: { ".css": "text" }, banner: { js: banner } };

/** build/styles/<theme>.css plus a minified <theme>.min.css. */
function buildStyles() {
  mkdirSync("build/styles", { recursive: true });
  for (const file of readdirSync("src/styles")) {
    const css = readFileSync(`src/styles/${file}`, "utf8");
    writeFileSync(`build/styles/${file}`, css);
    writeFileSync(`build/styles/${file.replace(/\.css$/, ".min.css")}`, transformSync(css, { loader: "css", minify: true }).code);
  }
}

export default defineConfig([
  // es/: ES modules for bundlers. lib/: CommonJS for require().
  { ...shared, entry: { codelight: "src/codelight.ts", react: "src/react.ts" }, format: ["esm"], outDir: "es", dts: true, splitting: true, platform: "neutral", external: ["react"], clean: true },
  { ...shared, entry: { codelight: "src/codelight.ts", react: "src/react.ts" }, format: ["cjs"], outDir: "lib", dts: true, splitting: true, platform: "neutral", external: ["react"], clean: true },
  // build/: files for <script> tags and CDNs, exposing a global `codelight`.
  { ...shared, entry: { codelight: "src/codelight.ts" }, format: ["iife"], globalName: "codelight", outDir: "build", platform: "browser", outExtension: () => ({ js: ".js" }), clean: true },
  {
    ...shared,
    entry: { "codelight.min": "src/codelight.ts" },
    format: ["iife"],
    globalName: "codelight",
    outDir: "build",
    platform: "browser",
    minify: true,
    outExtension: () => ({ js: ".js" }),
    onSuccess: async () => buildStyles(),
  },
]);

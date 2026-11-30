import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { transformSync } from "esbuild";
import { defineConfig, type Options } from "tsup";

const { version } = JSON.parse(readFileSync("./package.json", "utf8")) as { version: string };
const banner = `/*! codelight.js ${version} | MIT License | https://github.com/codelightjs/codelight.js */`;

/** The default theme, minified, for injectTheme() and themeCss. */
const themeCss = transformSync(readFileSync("src/styles/default.css", "utf8"), { loader: "css", minify: true }).code;
const shared: Options = { target: "es2020", loader: { ".css": "text" }, banner: { js: banner }, define: { __CODELIGHT_THEME__: JSON.stringify(themeCss) } };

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
  { ...shared, entry: { codelight: "src/codelight.ts", react: "src/react.ts", detect: "src/detect.ts" }, format: ["esm"], outDir: "es", dts: true, splitting: true, platform: "neutral", external: ["react"], clean: true },
  { ...shared, entry: { codelight: "src/codelight.ts", react: "src/react.ts", detect: "src/detect.ts" }, format: ["cjs"], outDir: "lib", dts: true, splitting: true, platform: "neutral", external: ["react"], clean: true },
  // build/detect.min.js: the detection add-on for <script> tags, plugging into the global `codelight`.
  { ...shared, entry: { detect: "src/detect.browser.ts" }, format: ["iife"], outDir: "build", platform: "browser", outExtension: () => ({ js: ".js" }) },
  { ...shared, entry: { "detect.min": "src/detect.browser.ts" }, format: ["iife"], outDir: "build", platform: "browser", minify: true, outExtension: () => ({ js: ".js" }) },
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

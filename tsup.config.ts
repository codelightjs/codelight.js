import { writeFileSync } from "node:fs";
import { defineConfig } from "tsup";
import { themeCss } from "./src/theme";

export default defineConfig([
  {
    entry: { index: "src/index.ts", react: "src/react.ts" },
    format: ["esm", "cjs"],
    dts: true,
    target: "es2020",
    platform: "neutral",
    external: ["react"],
    splitting: true,
    clean: true,
  },
  {
    // For <script src="https://cdn.jsdelivr.net/npm/codelight.js"></script>: a global `codelight`.
    entry: { "codelight.min": "src/index.ts" },
    format: ["iife"],
    globalName: "codelight",
    target: "es2020",
    platform: "browser",
    minify: true,
    outExtension: () => ({ js: ".js" }),
    onSuccess: async () => writeFileSync("dist/theme.css", themeCss),
  },
]);

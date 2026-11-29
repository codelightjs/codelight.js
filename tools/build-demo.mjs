// Copies the browser files from build/ into docs/, which GitHub Pages serves (Settings → Pages → main, /docs).
// Usage: npm run demo   (builds first). Runs automatically on `npm version`, so releases update the live demo.
import { cpSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
copyFileSync(root + "build/codelight.min.js", root + "docs/codelight.min.js");
cpSync(root + "build/styles", root + "docs/styles", { recursive: true });
console.log("Demo updated in docs/");

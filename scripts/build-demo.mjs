// Copies the browser build and theme into docs/, which GitHub Pages serves (Settings → Pages → main /docs).
// Usage: npm run demo   (builds first). Commit docs/ afterwards so the live demo uses the new build.
import { copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
copyFileSync(root + "dist/codelight.min.js", root + "docs/codelight.min.js");
copyFileSync(root + "dist/theme.css", root + "docs/theme.css");
console.log("Demo updated in docs/");

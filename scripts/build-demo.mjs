// Builds the demo site into site/: the page plus the browser build and theme from dist/.
// Usage: npm run build && node scripts/build-demo.mjs   (GitHub Pages publishes site/)
import { copyFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
mkdirSync(root + "site", { recursive: true });
copyFileSync(root + "demo/index.html", root + "site/index.html");
copyFileSync(root + "dist/codelight.min.js", root + "site/codelight.min.js");
copyFileSync(root + "dist/theme.css", root + "site/theme.css");
console.log("Demo built in site/");

// Copies the browser files from build/ into demo/ so demo/index.html works.
// Usage: npm run demo (builds first), then open demo/index.html. The Pages workflow does the same.
import { cpSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
copyFileSync(root + "build/codelight.min.js", root + "demo/codelight.min.js");
cpSync(root + "build/styles", root + "demo/styles", { recursive: true });
console.log("Demo ready: demo/index.html");

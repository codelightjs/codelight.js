// Builds the demo site: demo/index.html plus the browser files from build/.
//   npm run demo                         → into demo/, to open locally
//   npm run demo -- ../codelightjs.github.io → into the website repo (https://codelightjs.github.io)
import { cpSync, copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = process.argv[2] ? resolve(process.argv[2]) : root + "demo";
mkdirSync(out, { recursive: true });
if (out !== resolve(root + "demo")) {
  copyFileSync(root + "demo/index.html", out + "/index.html");
  writeFileSync(out + "/.nojekyll", ""); // serve files as they are
}
copyFileSync(root + "build/codelight.min.js", out + "/codelight.min.js");
cpSync(root + "build/styles", out + "/styles", { recursive: true });
console.log(`Demo built in ${out}`);

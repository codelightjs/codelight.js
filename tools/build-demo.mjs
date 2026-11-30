// Builds the demo site: the pages in demo/ plus the browser files from build/.
//   npm run demo                         → into demo/, to open locally
//   npm run demo -- ../codelightjs.github.io → into the website repo (https://codelightjs.github.io)
// It also refreshes the "Supported languages" list from SUPPORTED_LANGUAGES.md, and puts the
// shared header and footer (demo/partials/) into every page.
import { cpSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = process.argv[2] ? resolve(process.argv[2]) : root + "demo";

/* ── Supported languages list, from the table in SUPPORTED_LANGUAGES.md ── */
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rows = readFileSync(root + "SUPPORTED_LANGUAGES.md", "utf8")
  .split("\n")
  .map((line) => /^\| ([^|]+?) \| `([^`]+)` \|(.*)\|\s*$/.exec(line))
  .filter(Boolean)
  .map(([, label, name, rest]) => ({ label, names: [name, ...[...rest.matchAll(/`([^`]+)`/g)].map((m) => m[1])] }));
const list = [
  '    <ul class="lang-list">',
  ...rows.map(
    ({ label, names }) =>
      `      <li data-search="${esc([label, ...names].join(" ").toLowerCase())}"><b>${esc(label)}</b><span>${esc(names.join(", "))}</span></li>`,
  ),
  "    </ul>",
].join("\n");
const START = "<!--LANGUAGES:START (generated from SUPPORTED_LANGUAGES.md by tools/build-demo.mjs)-->";
const END = "<!--LANGUAGES:END-->";
const page = readFileSync(root + "demo/index.html", "utf8");
const a = page.indexOf(START);
const b = page.indexOf(END);
if (a < 0 || b < a) throw new Error("demo/index.html is missing the LANGUAGES:START/END markers");
writeFileSync(root + "demo/index.html", page.slice(0, a + START.length) + "\n" + list + "\n    " + page.slice(b));

/* ── Shared header and footer, from demo/partials/, into every page ── */
const PAGES = ["index.html", "about.html", "compare.html", "benchmark.html"];
const { version } = JSON.parse(readFileSync(root + "package.json", "utf8"));
const partial = (name) => readFileSync(root + `demo/partials/${name}.html`, "utf8").replaceAll("{{version}}", version).trimEnd();
const parts = { HEADER: partial("header"), FOOTER: partial("footer") };
for (const file of PAGES) {
  let html = readFileSync(root + "demo/" + file, "utf8");
  for (const [key, body] of Object.entries(parts)) {
    const start = html.match(new RegExp(`<!--${key}:START[^>]*-->`));
    const end = html.indexOf(`<!--${key}:END-->`);
    if (!start || end < start.index) throw new Error(`demo/${file} is missing the ${key}:START/END markers`);
    html = html.slice(0, start.index + start[0].length) + "\n" + body + "\n" + html.slice(end);
  }
  writeFileSync(root + "demo/" + file, html);
}

/* ── Copy the site ── */
mkdirSync(out, { recursive: true });
if (out !== resolve(root + "demo")) {
  for (const file of [...PAGES, "site.css", "site.js"]) copyFileSync(root + "demo/" + file, out + "/" + file);
  writeFileSync(out + "/.nojekyll", ""); // serve files as they are
}
copyFileSync(root + "build/codelight.min.js", out + "/codelight.min.js");
copyFileSync(root + "build/detect.min.js", out + "/detect.min.js");
copyFileSync(root + "assets/social-preview.png", out + "/og.png"); // link previews (og:image)
if (out !== resolve(root + "demo")) copyFileSync(root + "demo/llms.txt", out + "/llms.txt"); // for AI assistants
cpSync(root + "build/styles", out + "/styles", { recursive: true });
console.log(`Demo built in ${out} (${rows.length} languages listed)`);

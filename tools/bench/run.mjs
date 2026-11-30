// Benchmark: codelight.js against highlight.js, Prism and Shiki, in a real browser.
// Usage: npm run bench   (needs Edge or Chrome; set BROWSER_PATH for another browser)
//
// Input: a real TypeScript file (src/lib/engine.ts) arriving a few characters at a time, like code from
// an AI assistant or a live editor. After every update each highlighter updates the page, then the
// browser lays out the page. Also measured: highlighting the finished file once, and download size.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { cpus, totalmem } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const root = fileURLToPath(new URL("../../", import.meta.url));
const here = fileURLToPath(new URL("./", import.meta.url));
const require = createRequire(root + "package.json");
const puppeteer = require("puppeteer-core");
const EDGE = process.env.BROWSER_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

const CHUNK = 4; // characters per update: about one LLM token
const QUICK = !!process.env.BENCH_QUICK; // a fast end-to-end check of the script, not real numbers
const RUNS = QUICK ? 1 : 3; // timed runs per highlighter; the median is reported
const ONCE_RUNS = QUICK ? 3 : 30;
const input = readFileSync(root + "src/lib/engine.ts", "utf8").slice(0, QUICK ? 600 : undefined);
const version = (p) => JSON.parse(readFileSync(p === "." ? root + "package.json" : `${root}node_modules/${p}/package.json`, "utf8")).version;

/* ── Bundle the page ── */
mkdirSync(here + ".out", { recursive: true });
await build({
  stdin: {
    contents: `
      import { createRunners } from "./runners.ts";
      window.runBench = async (code, chunkSize, runs, onceRuns) => {
        const runners = await createRunners();
        const chunks = [];
        for (let i = 0; i < code.length; i += chunkSize) chunks.push(code.slice(i, i + chunkSize));
        const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
        const results = [];
        for (const r of runners) {
          const fresh = () => document.body.appendChild(Object.assign(document.createElement("pre"), { className: "host" }));
          // Warm up (lets the JIT compile the hot paths), then time full runs.
          let host = fresh(); await r.stream(host, chunks.slice(0, Math.floor(chunks.length / 5))); host.remove(); console.log("bench: " + r.name);
          const totals = [], lastTenth = [], slowest = [];
          let correct = true;
          for (let k = 0; k < runs; k++) {
            host = fresh();
            const stamps = [];
            const t0 = performance.now();
            await r.stream(host, chunks, () => stamps.push(performance.now()));
            totals.push(performance.now() - t0);
            const steps = stamps.map((t, i) => t - (i ? stamps[i - 1] : t0));
            const tail = steps.slice(Math.floor(steps.length * 0.9));
            lastTenth.push(tail.reduce((a, b) => a + b, 0) / tail.length);
            slowest.push(Math.max(...steps));
            if (host.textContent !== code) correct = false;
            host.remove();
          }
          const once = [];
          for (let k = 0; k < onceRuns; k++) {
            host = fresh();
            const t0 = performance.now();
            await r.once(host, code);
            once.push(performance.now() - t0);
            if (host.textContent !== code) correct = false;
            host.remove();
          }
          results.push({ name: r.name, updates: chunks.length, total: median(totals), lastTenth: median(lastTenth), slowest: median(slowest), once: median(once), correct });
        }
        return results;
      };`,
    resolveDir: here,
    loader: "ts",
  },
  bundle: true,
  format: "iife",
  platform: "browser",
  target: "es2022",
  outfile: here + ".out/bench.js",
  loader: { ".css": "text" },
  logLevel: "error",
});
writeFileSync(
  here + ".out/index.html",
  `<!doctype html><meta charset="utf-8"><style>pre{font:13px/1.5 monospace;white-space:pre;margin:0;height:400px;overflow:hidden}</style><body><script src="bench.js"></script>`,
);

/* ── Run it ── */
const browser = await puppeteer.launch({ executablePath: EDGE, headless: true, protocolTimeout: 0 });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 800 });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.text().startsWith("bench:") && console.log(m.text()));
await page.goto(pathToFileURL(here + ".out/index.html").href);
const browserVersion = await browser.version();
const results = await page.evaluate((code, c, r, o) => window.runBench(code, c, r, o), input, CHUNK, RUNS, ONCE_RUNS);
await browser.close();
writeFileSync(here + "raw.json", JSON.stringify(results, null, 2));
if (errors.length) throw new Error(errors.join("\n"));

/* ── Download size: each library with only what's needed for TypeScript, minified and gzipped ── */
async function gzipped(contents) {
  const out = await build({ stdin: { contents, resolveDir: here, loader: "ts" }, bundle: true, minify: true, format: "iife", platform: "browser", write: false, logLevel: "error" });
  return gzipSync(out.outputFiles[0].contents).length;
}
const sizes = {
  "codelight.js": gzipSync(readFileSync(root + "build/codelight.min.js")).length,
  "highlight.js": await gzipped(`import h from "highlight.js/lib/core"; import t from "highlight.js/lib/languages/typescript"; h.registerLanguage("typescript", t); window.x = h;`),
  Prism: await gzipped(`import P from "prismjs"; import "prismjs/components/prism-typescript"; window.x = P;`),
  Shiki: await gzipped(`import { createHighlighterCore } from "shiki/core"; import { createJavaScriptRegexEngine } from "shiki/engine/javascript"; import l from "@shikijs/langs/typescript"; import th from "@shikijs/themes/github-dark"; window.x = [createHighlighterCore, createJavaScriptRegexEngine, l, th];`),
  "Shiki + @shikijs/stream": await gzipped(`import { createHighlighterCore } from "shiki/core"; import { createJavaScriptRegexEngine } from "shiki/engine/javascript"; import l from "@shikijs/langs/typescript"; import th from "@shikijs/themes/github-dark"; import { ShikiStreamTokenizer } from "@shikijs/stream"; window.x = [createHighlighterCore, createJavaScriptRegexEngine, l, th, ShikiStreamTokenizer];`),
};
for (const r of results) r.size = sizes[r.name] ?? null;

/* ── Report ── */
let cpu = cpus()[0]?.model?.trim() ?? "unknown CPU";
try {
  cpu = execFileSync("powershell", ["-NoProfile", "-Command", "(Get-CimInstance Win32_Processor).Name"], { encoding: "utf8" }).trim() || cpu;
} catch {}
const machine = `${cpu}, ${Math.round(totalmem() / 2 ** 30)} GB RAM, ${browserVersion} (headless), ${new Date().toISOString().slice(0, 10)}`;
const ms = (n) => (n >= 100 ? Math.round(n).toLocaleString("en-US") : n >= 10 ? n.toFixed(1) : n.toFixed(2)) + " ms";
const kb = (n) => (n == null ? "same as above" : `${(n / 1024).toFixed(1)} KB`);
const fastest = Math.min(...results.map((r) => r.total));
const rows = results.map(
  (r) => `| ${r.name} | ${ms(r.total)} | ${(r.total / fastest).toFixed(1)}× | ${ms(r.lastTenth)} | ${ms(r.slowest)} | ${ms(r.once)} | ${kb(r.size)} |`,
);
const versions = `codelight.js ${version(".")}, highlight.js ${version("highlight.js")}, Prism ${version("prismjs")}, Shiki ${version("shiki")} with its JavaScript regex engine, @shikijs/stream ${version("@shikijs/stream")}`;

writeFileSync(here + "results.json", JSON.stringify({ machine, versions, input: "src/lib/engine.ts", chars: input.length, lines: input.split("\n").length, chunk: CHUNK, runs: RUNS, results }, null, 2) + "\n");
const table = [
  "| Highlighter | Whole file, as it arrives | Compared with fastest | Per update, last 10% of the file | Slowest update | Finished file, once | Size (gzipped) |",
  "|---|---|---|---|---|---|---|",
  ...rows,
].join("\n");
writeFileSync(here + "table.md", table + "\n");
console.log(machine);
console.log(table);
if (results.some((r) => !r.correct)) {
  console.error("A highlighter's output didn't match the input text:", results.filter((r) => !r.correct).map((r) => r.name));
  process.exit(1);
}

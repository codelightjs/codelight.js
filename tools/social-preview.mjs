// Renders assets/social-preview.png (1280×640): the image GitHub, X, LinkedIn and Slack show for repo links.
// Usage: npm run build && node tools/social-preview.mjs. Upload it in the repo's Settings → General → Social preview.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const puppeteer = createRequire(root + "package.json")("puppeteer-core");
const EDGE = process.env.BROWSER_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const { highlight } = await import(new URL("../es/codelight.js", import.meta.url).href);

const code = `const view = codelight.mount(codeEl, { lang: "ts" });

for await (const chunk of reply) {
  view.write(chunk); // each line highlighted once
}`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${readFileSync(root + "build/styles/dark.css", "utf8")}
*{box-sizing:border-box}
body{margin:0;width:1280px;height:640px;background:#0b0d12;color:#e4e7ee;font-family:"Segoe UI",system-ui,sans-serif;
  display:flex;flex-direction:column;justify-content:center;padding:0 96px;
  background-image:radial-gradient(circle at 85% 15%,rgba(255,122,168,.16),transparent 45%),radial-gradient(circle at 10% 90%,rgba(255,184,107,.10),transparent 40%)}
.brand{display:flex;align-items:center;gap:22px;font-size:64px;font-weight:700;letter-spacing:-1.5px}
.brand b{color:#ff7aa8}
.tag{font-size:34px;color:#aab1bd;margin:18px 0 40px;max-width:1000px;line-height:1.3}
pre{margin:0;border:1px solid #262b36;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.45)}
pre code.cl{font:27px/1.55 "Cascadia Code",Consolas,monospace;padding:28px 34px}
.cursor{display:inline-block;width:14px;height:30px;background:#ff7aa8;vertical-align:-5px;margin-left:2px}
.facts{margin-top:34px;display:flex;gap:14px;font-size:24px;color:#aab1bd}
.facts span{border:1px solid #2b3140;border-radius:999px;padding:6px 18px}
</style></head><body>
<div class="brand">${readFileSync(root + "assets/icon.svg", "utf8").replace(/width="\d+" height="\d+"/, 'width="78" height="78"')}<span>codelight<b>.js</b></span></div>
<div class="tag">Syntax highlighting that keeps up with live code. No flicker, no dependencies.</div>
<pre><code class="cl">${highlight(code, "ts")}<span class="cursor"></span></code></pre>
<div class="facts"><span>8.4 KB</span><span>19 languages</span><span>React · script tag · Node</span></div>
</body></html>`;

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 640 });
await page.setContent(html);
await page.screenshot({ path: root + "assets/social-preview.png" });
await browser.close();
console.log("Saved assets/social-preview.png");

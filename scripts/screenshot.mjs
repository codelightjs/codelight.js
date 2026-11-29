// Screenshots of the real demo page (site/), mid-stream and finished, light and dark.
// Usage: npm run demo && node scripts/screenshot.mjs
import { createRequire } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const puppeteer = createRequire(root + "package.json")("puppeteer-core");
const EDGE = process.env.BROWSER_PATH ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const url = pathToFileURL(root + "site/index.html").href;

const browser = await puppeteer.launch({ executablePath: EDGE, headless: true });
const errors = [];
for (const scheme of ["dark", "light"]) {
  const page = await browser.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: scheme }]);
  await page.setViewport({ width: 1100, height: 900, deviceScaleFactor: 2 });
  await page.goto(url);
  await page.evaluate(() => { document.getElementById("speed").value = "10"; });
  // Mid-stream: a code block half written, with the caret.
  await page.waitForFunction(() => document.querySelectorAll(".block .cl-line").length >= 9, { timeout: 30000 });
  const chat = await page.$(".chat");
  await chat.screenshot({ path: `${root}assets/streaming${scheme === "dark" ? "-dark" : ""}.png` });
  // Finished.
  await page.waitForFunction(() => !document.querySelector(".caret"), { timeout: 60000 });
  const stats = await page.evaluate(() => ["s-cl", "s-naive", "s-x"].map((id) => document.getElementById(id).textContent));
  console.log(scheme, "stats:", stats.join(" / "));
  await page.close();
}
await browser.close();
if (errors.length) {
  console.error("Page errors:\n" + errors.join("\n"));
  process.exit(1);
}
console.log("Saved assets/streaming.png and assets/streaming-dark.png, no page errors.");

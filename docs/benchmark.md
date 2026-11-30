# Benchmark

How codelight.js compares with highlight.js, Prism and Shiki when code arrives a little at a time, and when it's finished.

## Results

A real TypeScript file (`src/lib/engine.ts`, 282 lines, 10,151 characters) arriving 4 characters at a time, about one LLM token: 2,538 updates. After every update, each highlighter updates the page and the browser lays it out.

| Highlighter | Whole file, as it arrives | Compared with codelight.js | Per update, late in the file | Slowest update | Finished file, once | Size, gzipped |
|---|---|---|---|---|---|---|
| **codelight.js** | **7,644 ms** | 1.0× | **6.0 ms** | **32 ms** | **21.3 ms** | 11.8 KB, all 27 languages |
| highlight.js | 33,932 ms | 4.4× slower | 24.3 ms | 134 ms | 23.1 ms | 11.1 KB, TypeScript only |
| Prism | 35,320 ms | 4.6× slower | 29.6 ms | 98.5 ms | 23.4 ms | 7.7 KB, TypeScript only |
| Shiki | 218,029 ms | 28.5× slower | 190 ms | 585 ms | 175 ms | 71.6 KB, TypeScript only |
| Shiki + `@shikijs/stream` | 8,982 ms | 1.2× slower | 7.0 ms | 70.9 ms | 174 ms | 72.2 KB, TypeScript only |
| codelight.js, re-highlighting everything | 31,236 ms | 4.1× slower | 24.9 ms | 109 ms | 21.8 ms | |

Medians of 3 runs, after a warm-up. "Per update, late in the file" is the average over the last 10% of updates, when the file is longest. Every highlighter's final output was checked to contain exactly the input text.

**Machine:** Intel Core i3-10110U (a 2020 laptop), 8 GB RAM, Microsoft Edge 158, headless, 30 Nov 2026. Faster machines give smaller numbers; the ratios are what to compare.

**Versions:** codelight.js 1.3.0, highlight.js 11.12.0, Prism 1.30.0, Shiki 4.6.0 with its JavaScript regex engine, `@shikijs/stream` 4.6.0.

## What it shows

- **On code that's arriving, codelight.js is about 4.5× faster than highlight.js and Prism, and 28× faster than Shiki.** They re-highlight the whole file on every update, so each update gets slower as the file grows. Near the end of this file, each of their updates takes 24 to 190 ms, which is more than a frame at 60 fps (16.7 ms), so the page stutters.
- **The approach matters more than the engine.** codelight.js re-highlighting everything is as slow as highlight.js. The speed comes from highlighting each finished line once.
- **Shiki's own streaming package is close: 1.2× codelight.js on live code.** It's the strongest alternative for streaming, with the most accurate colours. It's also about six times bigger, and Shiki is about eight times slower on finished files.
- **On finished files, codelight.js, highlight.js and Prism are about equal,** at 21 to 23 ms for this file. Shiki takes 175 ms.
- **Not yet perfect:** codelight.js's own cost per update still grows slowly with the file's length (6 ms near the end), because the browser re-lays out the whole code block after each update. Putting each line in its own block could keep that flat; that's on the roadmap.

## How it's measured

- Each highlighter runs in the same page in a real browser, doing its normal job:
  - codelight.js: `mount()` once, then `write(chunk)` for each update.
  - highlight.js, Prism, Shiki: highlight the whole text so far and replace the HTML, the usual way to show changing code with them.
  - Shiki + `@shikijs/stream`: its `ShikiStreamTokenizer`, adding stable tokens once and replacing unstable ones as it reports.
- After each update, the page is laid out (`offsetHeight`), as the browser would before the next frame, so rendering cost is included, not just tokenizing.
- Sizes are each library with only what's needed for TypeScript, bundled with esbuild, minified and gzipped. codelight.js can't be split by language yet, so its size includes all 27.
- Shiki uses its JavaScript regex engine, which its docs recommend for browsers. Its default WebAssembly engine may perform differently.

## Run it yourself

```sh
git clone https://github.com/codelightjs/codelight.js
cd codelight.js
npm install
npm run bench
```

It needs Microsoft Edge or Chrome; set `BROWSER_PATH` to use another Chromium-based browser. The full run takes about 30 minutes on the machine above, almost all of it spent on the libraries that re-highlight everything. `BENCH_QUICK=1 npm run bench` runs a short version in about a minute to check that everything works. The code is in [`tools/bench/`](../tools/bench/), and the raw numbers from this run are in [`tools/bench/results.json`](../tools/bench/results.json).

If you find something unfair in the method, please [open an issue](https://github.com/codelightjs/codelight.js/issues).

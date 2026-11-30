<p align="center">
  <a href="https://codelightjs.github.io/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/codelightjs/codelight.js/main/assets/logo-dark.svg">
      <img src="https://raw.githubusercontent.com/codelightjs/codelight.js/main/assets/logo.svg" alt="codelight.js" width="330">
    </picture>
  </a>
</p>

# codelight.js

**Syntax highlighting that keeps up with live code.** Each line highlighted once, no flicker, no dependencies.

Very fast and lightweight. Only the line being written gets updated, so it stays fast even when the code is long. You can still select and copy text while it changes. It also works for code that's already on the page.

[![npm version](https://img.shields.io/npm/v/codelight.js.svg)](https://www.npmjs.com/package/codelight.js)
[![CI](https://github.com/codelightjs/codelight.js/actions/workflows/ci.yml/badge.svg)](https://github.com/codelightjs/codelight.js/actions/workflows/ci.yml)
[![gzip size](https://img.shields.io/badge/gzip-16%20KB-blue)](https://www.npmjs.com/package/codelight.js)
[![license](https://img.shields.io/npm/l/codelight.js.svg)](https://github.com/codelightjs/codelight.js/blob/main/LICENSE)

**[Live demo](https://codelightjs.github.io/)** · **[Documentation](https://github.com/codelightjs/codelight.js/blob/main/docs/README.md)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/codelightjs/codelight.js/main/assets/streaming-dark.png">
  <img alt="A TypeScript code block being highlighted line by line as it arrives" src="https://raw.githubusercontent.com/codelightjs/codelight.js/main/assets/streaming.png">
</picture>

- **Keeps up with live code.** Each update costs one short line of work, however long the code already is. Re-highlighting the whole block on every update, the usual approach, gets slower as the code grows.
- **Copes with half-finished Markdown.** Finds code blocks in Markdown that's still arriving, including a fence that hasn't closed and a closing fence that's only half there.
- **Lightweight, no dependencies.** 16 KB gzipped with 50+ languages.
- **Works anywhere.** Two files from a CDN, an npm package for bundlers, or a React component.
- **Line numbers, highlighted lines and a copy button,** built in. Copying never includes the line numbers.
- **Light and dark themes.** Every colour is a CSS variable, and every colour meets WCAG AA contrast.

## How fast?

A real 282-line TypeScript file arriving 4 characters at a time (2,538 updates), in Edge on a 2020 laptop. After each update the page is updated and laid out.

| | Whole file, as it arrives | Per update, late in the file | Finished file, once | Size, gzipped |
|---|---|---|---|---|
| **codelight.js** | **7.6 s** | **6.0 ms** | **21 ms** | 16.3 KB, 50+ languages |
| highlight.js | 33.9 s | 24 ms | 23 ms | 11.1 KB, 1 language |
| Prism | 35.3 s | 30 ms | 23 ms | 7.7 KB, 1 language |
| Shiki | 218 s | 190 ms | 175 ms | 71.6 KB, 1 language |
| Shiki + `@shikijs/stream` | 9.0 s | 7.0 ms | 174 ms | 72.2 KB, 1 language |

About 4.5× faster than highlight.js and Prism on code that's arriving, and about as fast on finished code. Shiki's streaming package comes close on live code, at six times the size. Method, raw numbers and how to run it yourself: [docs/benchmark.md](https://github.com/codelightjs/codelight.js/blob/main/docs/benchmark.md).

## Quick start

### On a web page

Add the stylesheet and the script, then highlight the page. Code blocks need a `language-xxx` class (what Markdown renderers already produce) or a `data-lang` attribute.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/styles/default.min.css">
<script src="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/codelight.min.js"></script>

<pre><code class="language-python">print("hello")</code></pre>

<script>codelight.highlightAll();</script>
```

For code that's streaming in, mount a view once and write each chunk as it arrives:

```html
<pre><code id="answer"></code></pre>
<script>
  const view = codelight.mount(document.getElementById("answer"), { lang: "ts" });
  view.write(chunk); // call as each chunk arrives
</script>
```

See [README.CDN.md](https://github.com/codelightjs/codelight.js/blob/main/README.CDN.md) for every browser file and theme.

### With npm

```sh
npm install codelight.js
```

```js
import codelight from "codelight.js";
import "codelight.js/styles/default.css";

codelight.highlightAll();
```

### React

```tsx
import { CodeLight } from "codelight.js/react";
import "codelight.js/styles/default.css";

<CodeLight code={partialCode} lang="ts" />
```

Pass the whole code so far on every update. Only the new part is highlighted. It renders highlighted HTML on the server too.

## A streaming chat reply

LLMs send Markdown. `splitFences` splits a reply into text and code blocks at any point mid-stream, and each block's code only grows, so a view never has to start over:

```js
import { mount, splitFences } from "codelight.js";

const views = [];

function onChunk(replySoFar) {
  let i = 0;
  for (const part of splitFences(replySoFar)) {
    if (part.type === "text") {
      // render part.text with your Markdown renderer
      continue;
    }
    // part.lang is "" until the ```lang line is complete; part.closed is false while it streams
    if (!views[i] || views[i].lang !== part.lang) views[i] = mount(codeElementFor(i), { lang: part.lang });
    views[i].set(part.code);
    i++;
  }
}
```

**With react-markdown**, use `CodeLight` for code blocks:

```tsx
<ReactMarkdown
  components={{
    code({ className, children }) {
      const lang = /language-(\w+)/.exec(className ?? "")?.[1];
      return lang ? <CodeLight code={String(children)} lang={lang} /> : <code>{children}</code>;
    },
  }}
>
  {replySoFar}
</ReactMarkdown>
```

## API

Everything is available as a named import, on the default export (`import codelight from "codelight.js"`), and on the global `codelight` in the browser build.

| Function | What it does |
|---|---|
| `highlightAll(root?, options?)` | Highlights every `<pre><code>` on the page, or inside `root`, that isn't highlighted yet. Waits for the page to load if needed. |
| `highlightElement(code, lang?, options?)` | Highlights one `<code>` element. |
| `mount(element, { lang, … })` | Shows highlighted code in an element and keeps it up to date. Returns a view with `write(chunk)`, `set(fullText)` and `reset(lang?)`. |
| `addCopyButton(code)` | Adds a Copy button to the code's `<pre>`. |
| `createStream(lang)` | The streaming core, without the DOM. `push(chunk)` returns `{ lines, tail }`: lines finished by this chunk, and the line still being written. |
| `highlight(code, lang, options?)` | HTML for finished code, to put inside `<pre><code class="cl">`. |
| `tokenize(code, lang)` | Tokens for each line: `[{ type: "keyword", text: "const" }, …]`. |
| `splitFences(markdown)` | Text and code blocks from Markdown that may still be streaming. |
| `registerLanguage(name, language, aliases?)` | Adds a language. Build one with `defineLanguage({ keywords, lineComment, strings, … })`. |
| `listLanguages()`, `getLanguage(name)` | The languages available. |
| `highlightAuto(code)`, `detectLanguage(code)` | Detect the language of code with no tag. Needs the optional [detection add-on](https://github.com/codelightjs/codelight.js/blob/main/docs/detection.md); `"auto"` then works as a language everywhere. |
| `injectTheme()` | Adds the default theme without a `<link>`. |
| `<CodeLight code lang />` | React component, from `codelight.js/react`. Also takes `lineNumbers`, `highlightLines` and `copyButton`. Other props go on the `<pre>`. |

**Options:** `lineNumbers: true` numbers the lines; `highlightLines: "2,5-7"` highlights lines; `copyButton: true` adds a Copy button (`highlightAll` and `highlightElement`; React has its own prop). On a page, `data-line-numbers` and `data-highlight-lines="2,5-7"` on the `<pre>` or `<code>` do the same.

```js
codelight.highlightAll({ lineNumbers: true, copyButton: true });
```

Coming from highlight.js or Prism? Your markup and `highlightAll()` keep working: [switching guide](https://github.com/codelightjs/codelight.js/blob/main/docs/migrating.md).

Full details: [API reference](https://github.com/codelightjs/codelight.js/blob/main/docs/api.md) · [Streaming guide](https://github.com/codelightjs/codelight.js/blob/main/docs/streaming.md) · [Writing a language](https://github.com/codelightjs/codelight.js/blob/main/docs/languages.md) · [How it works](https://github.com/codelightjs/codelight.js/blob/main/docs/how-it-works.md)

## Languages

50+ languages, including JavaScript, TypeScript, Python, Bash, SQL, HTML, CSS, Kotlin, Swift, Dart, Lua, R, Terraform, Dockerfile, HTTP, Mermaid and LaTeX, plus terminal sessions. See [SUPPORTED_LANGUAGES.md](https://github.com/codelightjs/codelight.js/blob/main/SUPPORTED_LANGUAGES.md) for the full list and every alias. An unknown language shows as plain text, safely escaped.

No language tag? Add the optional [detection add-on](https://github.com/codelightjs/codelight.js/blob/main/docs/detection.md) (`build/detect.min.js`, or `import "codelight.js/detect"`, 8.9 KB). It gets 91% of unseen snippets right and shows plain text rather than guessing wrong.

## Themes

| Theme | File |
|---|---|
| Default: light or dark to match the system | `styles/default.css` |
| Light | `styles/light.css` |
| Dark | `styles/dark.css` |

Each has a `.min.css` version. With the default theme, force a mode by adding `cl-light` or `cl-dark` (or `light` / `dark`, or `data-theme="light"` / `"dark"`) to the code or any parent.

Colours are CSS variables, so your own theme is a few lines:

```css
.cl {
  --cl-bg: #1e1e2e;
  --cl-fg: #cdd6f4;
  --cl-keyword: #cba6f7;
  --cl-string: #a6e3a1;
  --cl-comment: #6c7086;
  --cl-function: #89b4fa;
}
```

Tokens are `<span class="cl-keyword">`, or `cl-string`, `cl-regex`, `cl-comment`, `cl-number`, `cl-function`, `cl-type`, `cl-constant`, `cl-variable`, `cl-property`, `cl-operator`, `cl-punctuation`, `cl-tag`, `cl-attr`, `cl-meta`, `cl-inserted`, `cl-deleted`.

## Project layout

| Folder | What's in it |
|---|---|
| `src/codelight.ts` | The entry point |
| `src/lib/` | The tokenizer engine, streaming, DOM views, Markdown fences, themes |
| `src/languages/` | One file per language |
| `src/styles/` | Themes |
| `src/react.ts` | The React component |
| `build/` | Browser files: `codelight.js`, `codelight.min.js`, `styles/` (made by `npm run build`) |
| `es/`, `lib/` | ES module and CommonJS builds for bundlers and Node |
| `docs/` | Documentation |
| `demo/` | The demo page, published at [codelightjs.github.io](https://codelightjs.github.io/) |
| `tools/` | Build, demo and screenshot scripts |
| `test/` | Tests |

## When to use something else

codelight.js is built for code that's still arriving. For other jobs there are better tools:

- **Docs sites and blogs** with finished code: [Shiki](https://shiki.style) gives VS Code-accurate colours for 200+ languages, and [highlight.js](https://highlightjs.org) or [Prism](https://prismjs.com) cover far more languages.
- **A React chat app that already uses Shiki**: [Streamdown](https://streamdown.ai) renders streaming Markdown with Shiki highlighting, and [`@shikijs/stream`](https://shiki.style/packages/stream) streams Shiki itself.

codelight.js is the small option: no dependencies, no WebAssembly, any framework, and accurate enough for the 50+ languages people write most. Its highlighting is rule-based, so unusual syntax can be coloured less precisely than in Shiki.

## Contributing

See [CONTRIBUTING.md](https://github.com/codelightjs/codelight.js/blob/main/CONTRIBUTING.md). Security issues: [SECURITY.md](https://github.com/codelightjs/codelight.js/blob/main/SECURITY.md).

## Sponsors

**Free and open source, MIT-licensed.** If this project saves you or your team time, sponsoring is the best way to give back. It funds maintenance, security fixes and new features across all my open-source packages, so they stay reliable, independent and free for everyone.

<p>
  <a href="https://github.com/sponsors/ckgiri"><img src="https://img.shields.io/badge/Sponsor-ckgiri-ea4aaa?logo=githubsponsors&logoColor=white" alt="Sponsor ckgiri on GitHub"></a>
</p>

| Sponsor as | You get |
|---|---|
| **A company** | Your logo here, with a link to your site, and early answers on issues that affect you |
| **An individual** | Your name here, and my thanks |

Thank you to everyone who supports this work. Your logo or name could be the first one here: [become a sponsor](https://github.com/sponsors/ckgiri).

## License

MIT

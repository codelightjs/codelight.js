# codelight.js

**Syntax highlighting for code that streams in, like AI chat replies.** Each line is highlighted once, when it's finished. Only the line still being written is redrawn, so long answers don't flicker, don't slow down, and text stays selectable while the reply arrives.

[![npm version](https://img.shields.io/npm/v/codelight.js.svg)](https://www.npmjs.com/package/codelight.js)
[![CI](https://github.com/ckgiri/codelight.js/actions/workflows/ci.yml/badge.svg)](https://github.com/ckgiri/codelight.js/actions/workflows/ci.yml)
[![gzip size](https://img.shields.io/badge/gzip-8%20KB-blue)](https://www.npmjs.com/package/codelight.js)
[![license](https://img.shields.io/npm/l/codelight.js.svg)](https://github.com/ckgiri/codelight.js/blob/main/LICENSE)

**[Live demo](https://ckgiri.github.io/codelight.js/)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ckgiri/codelight.js/main/assets/streaming-dark.png">
  <img alt="An AI chat reply streaming in, with a TypeScript code block highlighted line by line as it arrives" src="https://raw.githubusercontent.com/ckgiri/codelight.js/main/assets/streaming.png">
</picture>

- **Made for streaming.** Each token costs one short line of work, however long the code already is. Re-highlighting the whole block on every token, the usual approach, gets slower as the reply grows.
- **Copes with half-finished Markdown.** Finds code blocks in a reply that's cut off mid-stream, including a fence that hasn't closed and a closing fence that's only half there.
- **Tiny, no dependencies.** About 8 KB gzipped with all 20 languages and the theme.
- **Works anywhere.** React component, plain JavaScript, or one `<script>` tag for Vue, Svelte, or a page with no build step.
- **Light and dark.** Follows the system setting or your site's dark mode class. Every colour is a CSS variable.

## Quick start

**React**

```sh
npm install codelight.js
```

```tsx
import { CodeLight } from "codelight.js/react";
import "codelight.js/theme.css";

<CodeLight code={partialCode} lang="ts" />
```

Pass the whole code so far on every update. Only the new part is highlighted. It renders highlighted HTML on the server too.

**Any page, no build step**

```html
<script src="https://cdn.jsdelivr.net/npm/codelight.js"></script>
<pre id="code"></pre>
<script>
  codelight.injectTheme();
  const view = codelight.mount(document.getElementById("code"), { lang: "python" });
  view.write(chunk); // call as each chunk arrives
</script>
```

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

| Function | What it does |
|---|---|
| `mount(element, { lang })` | Streams highlighted code into an element. Returns a view with `write(chunk)`, `set(fullText)` and `reset(lang?)`. |
| `createStream(lang)` | The core, without the DOM. `push(chunk)` returns `{ lines, tail }`: lines finished by this chunk, and the line still being written. |
| `highlight(code, lang)` | HTML for finished code, to put inside `<pre class="cl">`. |
| `tokenize(code, lang)` | Tokens for each line: `[{ type: "keyword", text: "const" }, …]`. |
| `splitFences(markdown)` | Text and code blocks from Markdown that may still be streaming. |
| `injectTheme()` | Adds the default theme to the page. With a bundler, import `codelight.js/theme.css` instead. |
| `registerLanguage(name, language, aliases)` | Adds a language. Build one with `defineLanguage({ keywords, lineComment, strings, … })`. |
| `listLanguages()`, `getLanguage(name)` | The languages available. |
| `<CodeLight code lang />` | React component, from `codelight.js/react`. Any other props go on the `<pre>`. |

## Languages

JavaScript, TypeScript, JSX, TSX, JSON, Python, Bash, Ruby, PHP, Go, Rust, Java, C, C++, C#, SQL, CSS, YAML, HTML/XML (with `<script>` and `<style>` highlighted inside), and diff.

Common aliases work: `js`, `ts`, `py`, `sh`, `shell`, `zsh`, `console`, `yml`, `rs`, `golang`, `c++`, `cs`, `rb`, `xml`, `svg`, `jsonc`, `postgres`, `scss`, `patch` and more. An unknown language shows as plain text, safely escaped.

## Themes

The default theme follows the system's light or dark setting. To force one, add `cl-dark` or `cl-light` (or `dark`, or `data-theme="dark"`) to the code or any parent. Colours are CSS variables, so a theme is a few lines:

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

Every token is a `<span class="cl-keyword">` (or `cl-string`, `cl-comment`, `cl-number`, `cl-function`, `cl-type`, `cl-constant`, `cl-variable`, `cl-property`, `cl-operator`, `cl-punctuation`, `cl-tag`, `cl-attr`, `cl-meta`, `cl-inserted`, `cl-deleted`).

## When to use something else

codelight.js is built for code that's still arriving. For other jobs there are better tools:

- **Docs sites and blogs** with finished code: [Shiki](https://shiki.style) gives VS Code-accurate colours for 200+ languages, and [highlight.js](https://highlightjs.org) or [Prism](https://prismjs.com) cover more languages.
- **A React chat app that already uses Shiki**: [Streamdown](https://streamdown.ai) renders streaming Markdown with Shiki highlighting, and [`@shikijs/stream`](https://shiki.style/packages/stream) streams Shiki itself.

codelight.js is the small option: no dependencies, no WebAssembly, any framework, and accurate enough for the 20 languages chat assistants write most. Its highlighting is rule-based, so unusual syntax can be coloured less precisely than in Shiki.

## License

MIT

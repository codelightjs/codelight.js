# Changes

## 1.6.1

- Smaller: the theme CSS embedded for `injectTheme()` and `themeCss` is now minified. `codelight.min.js` goes from 17.1 KB to 16.9 KB gzipped. Nothing else changes.

## 1.6.0

- **Automatic language detection,** as an optional add-on so the main file stays small. Load `build/detect.min.js` after `codelight.min.js`, or `import "codelight.js/detect"` (8.9 KB gzipped). Then:
  - `highlightAll()` detects the language of blocks that don't name one. `highlightAll({ detect: false })` turns it off.
  - `"auto"` works as a language everywhere: `highlight(code, "auto")`, `mount(el, { lang: "auto" })`, `<CodeLight lang="auto">`, `class="language-auto"`. While code streams in, it switches language once, as soon as the language is clear.
  - `highlightAuto(code)` returns `{ lang, html, confidence }`, and `detectLanguage(code)` returns `{ lang, confidence, secondBest }`. Both take `{ subset: [...] }`.
- When it isn't sure, it answers plain text instead of guessing. On 158 held-out snippets it was right 91% of the time and never wrong. See [docs/detection.md](docs/detection.md).
- Without the add-on, nothing changes: unlabelled code stays plain text.
- Fix: `highlightAll()` no longer takes over a block that `mount()` is streaming into. Before, calling `highlightAll()` while the page was still loading and then `mount()` (as in the CodePen example) replaced the live code, and each later `write()` threw an error.

## 1.5.1

- The docs, demo and examples use the standard names again: `highlightAll()`, `highlightElement()`, `registerLanguage()` and `listLanguages()`, the same as highlight.js and Prism.
- `lightUp()`, `addLanguage()` and `languages()` from 1.5.0 keep working.
- Each release now refreshes the jsDelivr cache, so `@1.x` links get it straight away.

## 1.5.0

- **New names:** `lightUp()` highlights code on the page: every block, the blocks inside an element, or one `<code>` element (`lightUp(code, { lang })`). `addLanguage()` and `languages()` are the codelight.js names for `registerLanguage()` and `listLanguages()`.
- **The standard names stay:** `highlightAll()`, `highlightElement()`, `registerLanguage()` and `listLanguages()` keep working permanently, so code written for highlight.js or Prism runs unchanged.
- **Easier switching:** `lang-xxx` classes work as well as `language-xxx`, and `nohighlight`, `no-highlight` and `language-none` skip a block, as in highlight.js and Prism. New guide: docs/migrating.md.
- Demo site: a Get started section with a tab for each way to use codelight.js (each with its own link, like #cdn), a searchable list of every language and alias, a "Try it on CodePen" button, link previews for X, LinkedIn and Slack, and llms.txt so AI assistants describe the API correctly.
- Each release now gets a GitHub release with its notes.
- "50+ languages" and `@1.x` CDN links in the docs.

## 1.4.0

- **23 new languages, 50 in all:** Lua, Dart, Elixir, R, Zig, Scala, Haskell, Julia, nginx, Makefile, INI / .env / .properties, Protocol Buffers, Solidity, Groovy / Gradle, Nix, CMake, Prisma, shell sessions, HTTP, SCSS, Mermaid, LaTeX and VBA / VB.NET.
- **Shell sessions:** `console` and `terminal` blocks now highlight commands after a prompt (`$ `, `user@host:~$ `, `PS C:\> `) and leave output plain, as GitHub does. They used to be coloured entirely as Bash; `sh`, `bash` and `shell` still are.
- **SCSS:** `scss`, `sass` and `less` now get `//` comments, `$variables`, mixins and nesting. They used to use the plain CSS rules.
- Code inside strings is highlighted in the new languages too: `${…}` in Dart, Scala, Groovy and Nix; `#{…}` in Elixir and SCSS; `$(…)` in Julia.
- nginx: `http` in a URL is no longer coloured as the `http` block.
- Size: 16.3 KB gzipped with all 50 languages.

## 1.3.1

- Benchmark against highlight.js, Prism and Shiki: docs/benchmark.md, and npm run bench to run it yourself.
- CDN links use @1, so they always load the latest 1.x release.
- Demo: side by side with highlight.js.

## 1.3.0

- **8 new languages:** Kotlin, Swift, Dockerfile, TOML, Markdown, GraphQL, PowerShell and Terraform/HCL. 27 in all.
- **Code inside strings is highlighted as code:** `${…}` in JavaScript, TypeScript, Kotlin and Terraform; `{…}` in Python f-strings and C# `$"…"` strings; `\(…)` in Swift; `$(…)` in PowerShell.
- **JavaScript regex literals** are recognised, without mistaking division for a regex.
- **Bash and Terraform heredocs** (`<<EOF` … `EOF`) are recognised.
- **Line numbers and highlighted lines:** `lineNumbers` and `highlightLines` options, or `data-line-numbers` and `data-highlight-lines` attributes. They work while code streams in, too.
- **Copy button:** `addCopyButton()`, the `copyButton` option, and a `copyButton` prop in React.
- `highlightAll(options)` can take options without a root.
- Themes: new `regex`, `line-number`, `mark-bg` and `border` colours. Every colour still meets 4.5:1 contrast, now also on highlighted lines.
- Size: 12 KB gzipped with all 27 languages.

## 1.2.0

- README: new introduction in simpler words: syntax highlighting that keeps up with live code.

## 1.1.1

- npm homepage link now goes to the website, https://codelightjs.github.io/.

## 1.1.0

- New npm description and keywords.
- README: codelight.js logo, light and dark.

## 1.0.0

First release.

- Streaming highlighting: `createStream` and `mount` highlight each finished line once and redraw only the line being written.
- `highlightAll` and `highlightElement` for code that's already on the page.
- `splitFences` finds code blocks in Markdown that's still streaming, including unclosed and half-typed fences.
- `<CodeLight>` React component, with server rendering.
- 19 languages: JavaScript, TypeScript, JSX/TSX, JSON, Python, Bash, Ruby, PHP, Go, Rust, Java, C, C++, C#, SQL, CSS, YAML, HTML/XML and diff.
- Themes: default (follows the system), light and dark. Every colour is a CSS variable and meets WCAG AA contrast.
- Browser files `build/codelight.js` and `build/codelight.min.js` with a global `codelight`; ES module (`es/`) and CommonJS (`lib/`) builds.
- No dependencies, 8.4 KB gzipped.

# Coming from highlight.js or Prism

Most pages work after swapping the two files. codelight.js reads the same markup, and the familiar function names work too.

## 1. Swap the files

**From highlight.js**

```html
<!-- before -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release/build/styles/default.min.css">
<script src="https://cdn.jsdelivr.net/gh/highlightjs/cdn-release/build/highlight.min.js"></script>
<script>hljs.highlightAll();</script>

<!-- after -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/styles/default.min.css">
<script src="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/codelight.min.js"></script>
<script>codelight.lightUp();</script>
```

**From Prism**

```html
<!-- before -->
<link rel="stylesheet" href="prism.css">
<script src="prism.js"></script>

<!-- after -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/styles/default.min.css">
<script src="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/codelight.min.js"></script>
<script>codelight.lightUp();</script>
```

Prism highlights the page by itself when it loads; codelight.js waits for you to call `lightUp()`, so add that one line.

## 2. Your markup stays the same

| Markup | highlight.js | Prism | codelight.js |
|---|---|---|---|
| `<pre><code class="language-js">` | ✅ | ✅ | ✅ |
| `<pre><code class="lang-js">` | ✅ | ✅ | ✅ |
| `language-xxx` on the `<pre>` instead | | ✅ | ✅ |
| `nohighlight` / `no-highlight` to skip a block | ✅ | | ✅ |
| `language-none` to skip a block | | ✅ | ✅ |
| `data-lang="js"` | | | ✅ |

Common language names and aliases (`js`, `ts`, `py`, `sh`, `yml`, `html`, `cs`, `rb`…) work as you'd expect. See the [full list](../SUPPORTED_LANGUAGES.md).

## 3. Function names

The standard names work, so existing code keeps running. The codelight.js names are shorter, and the docs use them.

| highlight.js | Prism | codelight.js | Also works in codelight.js |
|---|---|---|---|
| `hljs.highlightAll()` | `Prism.highlightAll()` | `codelight.lightUp()` | `codelight.highlightAll()` |
| | `Prism.highlightAllUnder(el)` | `codelight.lightUp(el)` | `codelight.highlightAll(el)` |
| `hljs.highlightElement(el)` | `Prism.highlightElement(el)` | `codelight.lightUp(el)` | `codelight.highlightElement(el)` |
| `hljs.highlight(code, { language: "js" }).value` | `Prism.highlight(code, Prism.languages.js, "js")` | `codelight.highlight(code, "js")` | |
| `hljs.registerLanguage(name, fn)` | `Prism.languages[name] = …` | `codelight.addLanguage(name, language)` | `codelight.registerLanguage(…)` |
| `hljs.listLanguages()` | `Object.keys(Prism.languages)` | `codelight.languages()` | `codelight.listLanguages()` |

`highlight()` returns the HTML string directly, not an object.

## 4. Plugins you can drop

| You used | In codelight.js |
|---|---|
| highlightjs-line-numbers.js, Prism Line Numbers | `lightUp({ lineNumbers: true })` or `data-line-numbers` |
| Prism Line Highlight | `data-highlight-lines="2,4-6"` or `highlightLines` |
| Prism Toolbar + Copy to Clipboard, highlightjs-copy | `lightUp({ copyButton: true })` |
| Prism Autoloader | Not needed: every language is in the one 16 KB file |
| react-syntax-highlighter, prism-react-renderer | `<CodeLight>` from `codelight.js/react` |

## 5. What's different

- **Themes:** highlight.js and Prism themes don't apply, because codelight.js uses its own class names (`cl-keyword`, `cl-string`…). Use the built-in light, dark or default theme, or set a few [CSS variables](themes.md).
- **No automatic language detection yet.** A block with no language is shown as plain text in the theme's colours. Add a `language-xxx` class.
- **Fewer languages:** 50+ against highlight.js's 190+ and Prism's 297. Check the [list](../SUPPORTED_LANGUAGES.md) before switching a site with unusual languages.
- **What you gain:** code that streams in (AI replies, live editors) is highlighted without flicker, about 4.4× faster than re-highlighting with highlight.js. See [Streaming](streaming.md) and the [benchmark](benchmark.md).

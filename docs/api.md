# API

Every function is a named export, a property of the default export (`import codelight from "codelight.js"`), and a property of the global `codelight` in the browser build.

## Code on the page

### `highlightAll(root?, options?)`

Highlights every `<pre><code>` that isn't highlighted yet: on the whole page, or inside `root`. If the page is still loading, it waits for `DOMContentLoaded`. Options can also come first on their own: `highlightAll({ lineNumbers: true })`.

The language comes from `data-lang` on the code or its `<pre>`, or a `language-xxx` (or `lang-xxx`) class. Blocks marked `nohighlight` or `language-none` are skipped. Each highlighted block gets the `cl` class and `data-cl="<lang>"`, so calling `highlightAll()` again skips it.

### `highlightElement(code, lang?, options?)`

Highlights one `<code>` element in place, from its text, even if it was highlighted before. `lang` overrides the language on the element.

Options for both:

| Option | |
|---|---|
| `lineNumbers` | Number the lines. Same as a `data-line-numbers` attribute on the `<pre>` or `<code>`. |
| `highlightLines` | Lines to highlight: `"3"`, `"1,4-6"`, `5` or `[1, 4]`. Same as `data-highlight-lines="1,4-6"`. |
| `copyButton` | Add a Copy button to each `<pre>`. |
| `detect` | Detect the language of blocks that don't name one, when the [detection add-on](detection.md) is loaded. On by default; `false` turns it off. |

```js
codelight.highlightAll({ lineNumbers: true, copyButton: true });
codelight.highlightAll(document.querySelector("#comments"));
codelight.highlightElement(codeElement, "python");
```

These are the same names highlight.js and Prism use. `lightUp()` is another name for both: `lightUp()`, `lightUp(root)`, or `lightUp(code, { lang })`.

### `addCopyButton(code, { label?, copiedLabel? }?)`

Adds a Copy button to the `<pre>` around `code`, once. It copies the code's text (never the line numbers) and shows "Copied" for a moment. Adds the `cl-has-copy` class to the `<pre>`.

## Streaming

### `mount(element, options?) → CodeView`

Makes `element` a view for code that keeps changing. Options: `lang`, `lineNumbers` and `highlightLines`. Lines are numbered as they arrive. Adds the `cl` class.

| `CodeView` | |
|---|---|
| `write(chunk)` | Appends text. |
| `set(text)` | Shows `text`. Writes only the new part if `text` starts with what's shown; otherwise starts over. |
| `reset(lang?)` | Clears the view, optionally changing language. |
| `text` | Everything written so far. |
| `lang` | The current language. |

### `createStream(lang?) → Stream`

The streaming core, without the DOM.

| `Stream` | |
|---|---|
| `push(chunk) → { lines, tail }` | `lines`: tokens for each line finished by this chunk, reported once. `tail`: tokens for the unfinished last line. |
| `text` | Everything pushed so far. |

### `splitFences(markdown) → Segment[]`

Splits Markdown that may still be streaming into text and fenced code blocks.

```ts
type Segment =
  | { type: "text"; text: string }
  | { type: "code"; lang: string; code: string; closed: boolean };
```

See [Streaming](streaming.md) for how it handles partial fences.

## Finished code

### `highlight(code, lang?, options?) → string`

HTML for the code, without a wrapper. Put it inside `<pre><code class="cl">`. With `lineNumbers` or `highlightLines`, each line is wrapped in `<span class="cl-line" data-line="n">`.

### `tokenize(code, lang?) → Line[]`

Tokens for each line. A `Line` is an array of `{ type?: TokenType; text: string }`; plain text has no `type`.

### `renderLine(line) → string`

HTML for one line of tokens.

### `escapeHtml(text) → string`

Escapes `&`, `<`, `>` and `"`.

`lang` can be a name, an alias, or a `Language` object. An unknown name gives plain, escaped text.

## Automatic language detection

These need the detection add-on: `import "codelight.js/detect"`, or `build/detect.min.js` after `codelight.min.js`. Without it, detection always answers `"plaintext"`. See [Automatic language detection](detection.md).

### `highlightAuto(code, options?) → { lang, html, confidence }`

Detects the language and highlights the code. `options`: `subset` (languages to choose from) plus `lineNumbers` and `highlightLines`.

### `detectLanguage(code, options?) → { lang, confidence, secondBest? }`

Only the detection. `lang` is `"plaintext"` when no language is clearly ahead. `confidence` is from 0 to 1.

### `"auto"` as a language

`highlight(code, "auto")`, `tokenize(code, "auto")`, `mount(el, { lang: "auto" })`, `<CodeLight lang="auto">` and `class="language-auto"` all detect the language. `highlightAll()` detects blocks that don't name a language; `highlightAll({ detect: false })` turns that off.

### `setDetector(detector)`

Used by the add-on to plug in its rules. You don't need to call it.

## Languages

### `getLanguage(name) → Language | undefined`

The language for a name or alias.

### `listLanguages() → string[]`

The names of every language, built-in and added.

### `registerLanguage(name, language, aliases?)`

Adds a language, or replaces a built-in one. `aliases` are other names for it, such as `["py"]`.

### `defineLanguage(def) → Language`

Builds a language from keyword lists and comment and string rules. See [Writing a language](languages.md).

### `createMarkup(embeds?) → Language`

Builds an HTML-like language. `embeds` maps tag names to languages for their content, such as `{ script: javascript }`.

## Themes

### `injectTheme(document?)`

Adds the default theme to the page in a `<style id="codelight-theme">`, once.

### `themeCss`

The default theme's CSS as a string.

## React (`codelight.js/react`)

### `<CodeLight code lang? {...preProps} />`

See [React](react.md).

## Types

`Language`, `Line`, `Token`, `TokenType`, `State`, `LanguageDef`, `StringDef`, `Rule`, `Stream`, `StreamUpdate`, `CodeView`, `MountOptions`, `LightUpOptions`, `LineOptions`, `CopyButtonOptions` and `Segment` are exported for TypeScript.

## Other names

codelight.js uses the same names as highlight.js and Prism, so code written for them (or suggested by an AI assistant) runs unchanged. Version 1.5 also added shorter names, which keep working:

| Name used in these docs | Also works |
|---|---|
| `highlightAll(root?, options?)` | `lightUp(root?, options?)` |
| `highlightElement(code, lang, options)` | `lightUp(code, { lang, ...options })` |
| `registerLanguage(name, language, aliases)` | `addLanguage(name, language, aliases)` |
| `listLanguages()` | `languages()` |

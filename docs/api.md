# API

Every function is a named export, a property of the default export (`import codelight from "codelight.js"`), and a property of the global `codelight` in the browser build.

## Code on the page

### `lightUp(target?, options?)`

Highlights finished code on the page. One function for every case:

| Call | Highlights |
|---|---|
| `lightUp()` | Every `<pre><code>` on the page that isn't highlighted yet. If the page is still loading, it waits for `DOMContentLoaded`. |
| `lightUp(element)` | The `<pre><code>` blocks inside `element`, such as content added after the page loaded. |
| `lightUp(codeElement)` | That one `<code>` element, highlighted again even if it was before. |
| `lightUp(options)` | Every block on the page, with these options. |

The language comes from `data-lang` on the code or its `<pre>`, or a `language-xxx` class. Each highlighted block gets the `cl` class and `data-cl="<lang>"`, so calling `lightUp()` again skips it.

| Option | |
|---|---|
| `lang` | Use this language instead of the one on the element. |
| `lineNumbers` | Number the lines. Same as a `data-line-numbers` attribute on the `<pre>` or `<code>`. |
| `highlightLines` | Lines to highlight: `"3"`, `"1,4-6"`, `5` or `[1, 4]`. Same as `data-highlight-lines="1,4-6"`. |
| `copyButton` | Add a Copy button to each `<pre>`. |

```js
codelight.lightUp({ lineNumbers: true, copyButton: true });
codelight.lightUp(document.querySelector("#comments"));
codelight.lightUp(codeElement, { lang: "python" });
```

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

## Languages

### `getLanguage(name) → Language | undefined`

The language for a name or alias.

### `languages() → string[]`

The names of every language, built-in and added.

### `addLanguage(name, language, aliases?)`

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

## Standard names

The names used by highlight.js and Prism also work, permanently, so code written for them (or suggested by an AI assistant) runs unchanged. The docs use the codelight.js names:

| Standard name | codelight.js name |
|---|---|
| `highlightAll(root?, options?)` | `lightUp(root?, options?)` |
| `highlightElement(code, lang, options)` | `lightUp(code, { lang, ...options })` |
| `registerLanguage(name, language, aliases)` | `addLanguage(name, language, aliases)` |
| `listLanguages()` | `languages()` |

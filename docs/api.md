# API

Every function is a named export, a property of the default export (`import codelight from "codelight.js"`), and a property of the global `codelight` in the browser build.

## Code on the page

### `highlightAll(root?)`

Highlights every `<pre><code>` inside `root` (default: the whole document) that doesn't have a `data-cl` attribute yet. If the document is still loading, it waits for `DOMContentLoaded`. The language comes from `data-lang` on the code or its `<pre>`, or a `language-xxx` class.

### `highlightElement(code, lang?)`

Highlights one element in place from its text. Adds the `cl` class and `data-cl="<lang>"`.

## Streaming

### `mount(element, options?) → CodeView`

Makes `element` a view for streaming code. `options.lang` is the language. Adds the `cl` class.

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

### `highlight(code, lang?) → string`

HTML for the code, without a wrapper. Put it inside `<pre><code class="cl">`.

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

### `listLanguages() → string[]`

The names of every registered language.

### `registerLanguage(name, language, aliases?)`

Adds a language, or replaces a built-in one.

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

`Language`, `Line`, `Token`, `TokenType`, `State`, `LanguageDef`, `StringDef`, `Rule`, `Stream`, `StreamUpdate`, `CodeView` and `Segment` are exported for TypeScript.

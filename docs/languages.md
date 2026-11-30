# Writing a language

A language tokenizes one line at a time and passes a state to the next line. Most languages don't need to deal with that directly: `defineLanguage()` builds one from a description.

## defineLanguage

```js
import { defineLanguage, registerLanguage } from "codelight.js";

const gleam = defineLanguage({
  lineComment: ["//"],
  strings: [{ open: '"', multiline: true }],
  keywords: "as assert case const fn if import let opaque panic pub todo type use",
  constants: "True False Nil",
  rules: [{ match: /@[a-z_]\w*/, type: "meta" }],
  classNames: true,
});

registerLanguage("gleam", gleam);
```

The built-in languages in [`src/languages/`](../src/languages/) are written the same way, so they're good examples to copy.

### Options

| Option | Type | What it does |
|---|---|---|
| `lineComment` | `string[]` | Markers that start a comment to the end of the line. |
| `blockComment` | `[open, close][]` | Comments that can span lines. |
| `strings` | `StringDef[]` | String delimiters, below. |
| `keywords` | `string` | Space-separated words coloured as `keyword`. |
| `types` | `string` | Words coloured as `type`. |
| `constants` | `string` | Words coloured as `constant`. |
| `builtins` | `string` | Words coloured as `function`, such as built-in functions or shell commands. |
| `variables` | `string` | Words coloured as `variable`, such as `self`. |
| `caseInsensitive` | `boolean` | Match words in any case, as SQL does. |
| `rules` | `Rule[]` | Extra patterns, tried first at every position. |
| `identifier` | `RegExp` | What a word looks like. Default: letters, digits, `_` and `$`. |
| `classNames` | `boolean` | Colour `Capitalised` words as types. |
| `calls` | `boolean` | Colour a word followed by `(` as a function. Default `true`. |
| `numbers` | `boolean` | Colour numbers. Default `true`; Markdown turns it off so digits in prose stay plain. |
| `operators` | `boolean` | Colour operators like `=` and `&&`. Default `true`. |
| `heredoc` | `boolean` | Recognise shell-style heredocs: `<<EOF`, `<<-EOF`, `<<'EOF'`. |

### StringDef

| Field | Default | |
|---|---|---|
| `open` | | The opening delimiter, such as `"` or `"""`. |
| `close` | same as `open` | The closing delimiter. |
| `escape` | `true` | A backslash escapes the next character. |
| `multiline` | `false` | The string can continue onto the next lines. |
| `type` | `"string"` | The token type, for example `"property"` for quoted identifiers. |
| `interpolate` | | Code inside the string, as `[open, close]`: `["${", "}"]` for template literals, `["{", "}"]` for f-strings (`{{` stays literal), `["\\(", ")"]` for Swift. The code inside is highlighted with the same language, and nested brackets are tracked. |

Longer delimiters are tried first, so `"""` wins over `"`.

```js
// A template string with ${…} highlighted as code:
strings: [{ open: "`", multiline: true, interpolate: ["${", "}"] }]
```

### Rules

A rule is a regular expression and a token type. Rules run before everything else, so they're the place for anything special:

```js
rules: [
  { match: /@[A-Za-z_]\w*/, type: "meta" },          // decorators
  { match: /(?<=^\s*)#\s*[A-Za-z]+/, type: "meta" }, // a # directive at the start of a line
]
```

Lookbehind works, so a rule can depend on what comes before it on the line.

### Token types

`keyword`, `string`, `comment`, `number`, `function`, `type`, `constant`, `variable`, `property`, `operator`, `punctuation`, `tag`, `attr`, `meta`, `inserted`, `deleted`. See [Themes](themes.md) for what each is used for.

## Tags and embedded languages

`createMarkup()` builds an HTML-like language. Pass languages to highlight inside particular tags:

```js
import { createMarkup, getLanguage, registerLanguage } from "codelight.js";

registerLanguage("astro", createMarkup({ script: getLanguage("ts"), style: getLanguage("css") }));
```

## Writing one from scratch

Any object with a `tokenizeLine` function is a language:

```ts
import type { Language } from "codelight.js";

const csv: Language = {
  tokenizeLine(line, state) {
    const tokens = line.split(/(,)/).map((text) => (text === "," ? { type: "punctuation" as const, text } : { text }));
    return { tokens, state: null };
  },
};
```

The rules:

- Return every character of the line in order, in the tokens.
- `state` is whatever your language needs to remember at the end of a line (for example "inside a block comment"), or `null`.
- **Never change a state object after returning it.** Create a new one instead. A line can be tokenized again from the same state while it streams in, so the state must stay as it was.

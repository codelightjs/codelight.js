# Automatic language detection

For code that doesn't say what language it is. Detection is an optional add-on, so the main file stays small: add it only if you need it.

## Turn it on

**On a web page,** load `detect.min.js` after `codelight.min.js`:

```html
<script src="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/codelight.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/detect.min.js"></script>
<script>codelight.highlightAll();</script>
```

**With a bundler,** import it once, anywhere in your app:

```js
import "codelight.js/detect";
```

It adds 8.9 KB gzipped. Without it, everything works as before: code with no language is shown as plain text.

## What it does

- **`highlightAll()`** detects the language of blocks that don't name one. Blocks with a `language-xxx` class or `data-lang` keep their language. Turn detection off with `highlightAll({ detect: false })`.
- **`"auto"` as a language** works everywhere a language name does:

  ```js
  codelight.highlight(code, "auto");
  codelight.mount(element, { lang: "auto" }); // code that streams in
  ```

  ```html
  <pre><code class="language-auto">…</code></pre>
  ```

  ```jsx
  <CodeLight code={code} lang="auto" />
  ```

- **`highlightAuto(code)`** returns `{ lang, html, confidence }`. It's the same name highlight.js uses.
- **`detectLanguage(code)`** returns `{ lang, confidence, secondBest }` without highlighting.

Both take `{ subset: ["js", "ts", "python"] }` to choose only among some languages, which makes short snippets more accurate.

## When it isn't sure, it says plain text

A wrong guess (Python coloured as Ruby) looks worse than no colours at all. So the detector only answers when one language is clearly ahead; otherwise it answers `"plaintext"`. Very short code like `x = 1` stays plain text.

## How well it works

Measured on four sets of code in the test suite:

| Set | Right | Wrong guess | Plain text instead |
|---|---|---|---|
| **Held-out snippets**, written without seeing the rules and never used to tune them | **143 of 158 (91%)** | **0** | 15 |
| Language samples from the demo site | 50 of 50 | 0 | 0 |
| Samples from the tokenizer tests | 49 of 49 | 0 | 0 |
| Short everyday snippets | 86 of 86 | 0 | 0 |

The held-out set is the honest number. The other three were used while writing the rules, so they show what it was tuned for, not what to expect on new code. The test suite requires the held-out set to stay at 85% or better with no wrong guesses.

The 15 misses in the held-out set were short or generic snippets where no language was clearly ahead, so they were shown as plain text.

## How it works

1. **Sure signs first.** The first line can settle it: a shebang (`#!/usr/bin/env python3`), `<?php`, `<?xml`, `<!doctype html>`, `diff --git` or an `@@` hunk, an HTTP request or response line, `pragma solidity`, `syntax = "proto3"`, a Mermaid diagram type. Valid JSON is JSON.
2. **Scores.** Otherwise each language scores points for patterns typical of it, in the first 100 lines: `def name():` for Python, `let mut` and `println!` for Rust, `:=` and `err != nil` for Go, `#include <vector>` and `std::` for C++… A pattern counts at most three times.
3. **A clear winner.** The top language needs enough points, at least two different patterns (or one very distinctive one), and a lead of 30% over the best language from another family. TypeScript must earn points of its own to beat JavaScript, and the same goes for C++ over C and SCSS over CSS. JSX in TypeScript gives `tsx`.

It reads at most the first 100 lines or 5,000 characters, so it takes well under a millisecond on typical code.

### While code streams in

With `mount(element, { lang: "auto" })`, the code shows as plain text until the language is clear from the finished lines, usually after one to three lines. Then it's redrawn once in that language, and continues line by line as usual. If nothing is clear after 20 lines or 2,000 characters, it stays plain text.

In AI replies, code fences usually name their language. Use detection for the ones that don't:

```js
for (const part of splitFences(reply)) {
  if (part.type === "code") mount(element, { lang: part.lang || "auto" });
}
```

## Limits

- It covers the built-in languages. Languages you add with `registerLanguage()` are never detected; name them on the block.
- Similar languages in short snippets are the hardest: Groovy and Java, Kotlin and Scala, INI and TOML. Use `subset` if you know the choices.

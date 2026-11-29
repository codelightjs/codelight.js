# Streaming

## One code block

`mount()` turns an element into a view you write to as text arrives:

```js
import { mount } from "codelight.js";

const view = mount(document.querySelector("#answer"), { lang: "python" });

for await (const chunk of response) {
  view.write(chunk);
}
```

Each finished line is added to the page once and never touched again. Only the last, unfinished line is redrawn on each write. That means:

- no flicker, however fast the chunks come;
- text in finished lines can be selected and copied while the reply is still arriving;
- the work per chunk stays the same as the code gets longer.

Mount on a `<code>` inside a `<pre>` so the theme's block styles apply.

### When you have the whole text, not chunks

Many chat apps keep the full reply in state and re-render with it. Use `set()`: if the new text starts with what's already shown, only the new part is written. If it doesn't (the user edited it, or a new reply started), the view starts over.

```js
view.set(replySoFar); // call on every update
```

### Switching language

```js
view.reset("ts"); // clears the code and changes language
```

## A Markdown reply

Chat models reply in Markdown, with code in fenced blocks. `splitFences()` splits the reply into text and code at any point while it streams:

```js
import { mount, splitFences } from "codelight.js";

splitFences("Try this:\n```py\nprint('hi')\nx = ");
// [
//   { type: "text", text: "Try this:" },
//   { type: "code", lang: "py", code: "print('hi')\nx = ", closed: false },
// ]
```

It handles the awkward moments of streaming Markdown:

| Moment | What you get |
|---|---|
| The opening line is still arriving (```` ```pyth ````) | A code block with `lang: ""`. The language appears once the line is complete. |
| The closing fence hasn't arrived | `closed: false`, and the code so far. |
| Half a fence has arrived (```` `` ````) | It's held back, so stray backticks never flash up as text or code. |
| A longer fence contains a shorter one | Treated as code, following CommonMark. |

While a reply streams, each block's `code` only grows, so you can pass it straight to `view.set()` without the view ever starting over:

```js
const views = [];

function render(replySoFar) {
  let i = 0;
  for (const part of splitFences(replySoFar)) {
    if (part.type === "text") {
      // render part.text with your Markdown renderer
      continue;
    }
    if (!views[i] || views[i].lang !== part.lang) views[i] = mount(codeElementFor(i), { lang: part.lang });
    views[i].set(part.code);
    i++;
  }
}
```

## Without the DOM

`createStream()` is the core that `mount()` uses. It's useful for a custom renderer, a terminal, or a framework with its own rendering:

```js
import { createStream, renderLine } from "codelight.js";

const stream = createStream("ts");
const { lines, tail } = stream.push("const a = 1;\nconst b");
// lines: tokens for "const a = 1;" (finished, never changes)
// tail:  tokens for "const b" (replaced on the next push)

renderLine(lines[0]); // '<span class="cl-keyword">const</span> a …'
```

Each line in `lines` is reported exactly once. `stream.text` is everything pushed so far.

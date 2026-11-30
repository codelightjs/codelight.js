# How it works

## The problem with streaming

A chat reply arrives a few characters at a time, often 20 to 50 updates a second. The usual way to show highlighted code is to highlight the whole block again on every update. The cost of each update then grows with the length of the code, so a long answer gets slower and slower, and the browser replaces the whole block each time, which causes flicker and drops any text selection.

## Line by line, with state

codelight.js tokenizes code one line at a time. Each language is a function:

```ts
tokenizeLine(line: string, state: State) → { tokens, state }
```

The state is what the language needs to remember at the end of a line, such as "inside a block comment" or "inside a template string". It's `null` most of the time. For languages built with `defineLanguage`, it's a small stack, so code inside a string inside code works across lines: in `` `Total: ${items.map((i) => `<${i}>`)}` ``, the outer string, the code inside `${…}`, and the inner string are each tracked.

Two rules make streaming cheap:

1. **A finished line never changes.** Once a newline arrives, the line before it is complete. Its tokens and its end state are final.
2. **States are never modified.** A language always returns a new state object instead of changing the old one. So the unfinished last line can be tokenized again from the same starting state as many times as needed.

## What happens on each chunk

```
push("cons")             → tail: "cons"
push("t a = 1;\nlet b")  → the unfinished text is now "const a = 1;\nlet b"

  1. "const a = 1;" is finished: tokenized once, reported in `lines`, its end state saved
  2. "let b" is unfinished: tokenized from that state, reported as `tail`
```

On the next chunk, only the tail and any newly finished lines are tokenized. Lines that were already reported are never looked at again. The work per chunk is about the length of the current line, not the length of the code.

## In the DOM

`mount()` keeps one element per line. Finished lines are appended once. The element for the unfinished line is the only one updated on each chunk. Nothing above it changes, so there's no flicker, and a selection in a finished line survives.

## Markdown

`splitFences()` re-reads the reply on each update, which is cheap compared with highlighting. It's written so that each code block's text only ever grows while the reply streams: half-arrived fences are held back, and the language is only reported once its line is complete. A view can then always take the new text with `set()` and write just the difference.

## Accuracy

The languages are rule-based: keyword lists, comment and string delimiters, and a few patterns per language. That's fast and small, and accurate for everyday code, including the trickier cases: regex literals in JavaScript, code inside template strings and f-strings, and heredocs in Bash. It isn't a full parser, so unusual syntax (for example Ruby's `%w[]` literals, or a regex right after a `}`) can be coloured less precisely than in a grammar-based highlighter.

The tests check that streaming any sample in any chunk sizes, down to one character at a time, gives exactly the same tokens as highlighting it at once, and that every character of the input appears in the output in order.

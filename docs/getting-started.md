# Getting started

## On a web page

Add a theme and the script, then call `highlightAll()`:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/styles/default.min.css">
<script src="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/codelight.min.js"></script>

<pre><code class="language-js">const greeting = "hello";</code></pre>

<script>codelight.highlightAll();</script>
```

`highlightAll()` finds every `<pre><code>` that isn't highlighted yet. It reads the language from:

1. a `data-lang` attribute on the `<code>` or its `<pre>`, or
2. a `language-xxx` class on the `<code>`, which is what Markdown renderers produce.

Code with no language is still given the theme's colours and background, as plain text. To detect its language instead, add the [detection add-on](detection.md). Each highlighted element gets the `cl` class and a `data-cl` attribute (set to its language), so calling `highlightAll()` again skips it.

To highlight only part of the page, for example after adding new content, pass a root element:

```js
codelight.highlightAll(document.getElementById("comments"));
```

To highlight a single element, optionally with a language:

```js
codelight.highlightElement(codeElement, "python");
```

## Line numbers, highlighted lines and a copy button

For every block on the page:

```js
codelight.highlightAll({ lineNumbers: true, copyButton: true });
```

Or per block, with attributes on the `<pre>` (or `<code>`):

```html
<pre data-line-numbers data-highlight-lines="2,4-5"><code class="language-py">…</code></pre>
```

Line numbers are added with CSS, so copying the code never includes them. The Copy button copies the whole block and shows "Copied" for a moment.

## With a bundler

```sh
npm install codelight.js
```

```js
import codelight from "codelight.js";
import "codelight.js/styles/default.css";

codelight.highlightAll();
```

Named imports work too: `import { highlightAll, mount } from "codelight.js"`. CommonJS (`require("codelight.js")`) is supported.

## In Node or on a server

`highlight()` returns HTML, with no DOM needed:

```js
import { highlight } from "codelight.js";

const html = `<pre><code class="cl">${highlight(source, "ts")}</code></pre>`;
```

Include a theme stylesheet on the page that shows it.

## Code that streams in

For an AI reply or any code that arrives in pieces, use `mount()` instead of `highlightAll()`. See [Streaming](streaming.md).

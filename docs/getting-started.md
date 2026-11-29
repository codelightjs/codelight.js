# Getting started

## On a web page

Add a theme and the script, then call `highlightAll()`:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/codelight.js@0.1.0/build/styles/default.min.css">
<script src="https://cdn.jsdelivr.net/npm/codelight.js@0.1.0/build/codelight.min.js"></script>

<pre><code class="language-js">const greeting = "hello";</code></pre>

<script>codelight.highlightAll();</script>
```

`highlightAll()` finds every `<pre><code>` that isn't highlighted yet. It reads the language from:

1. a `data-lang` attribute on the `<code>` or its `<pre>`, or
2. a `language-xxx` class on the `<code>`, which is what Markdown renderers produce.

Code with no language is still given the theme's colours and background, as plain text. Each highlighted element gets the `cl` class and a `data-cl` attribute (set to its language), so calling `highlightAll()` again skips it.

To highlight only part of the page, for example after adding new content, pass a root element:

```js
codelight.highlightAll(document.getElementById("comments"));
```

To highlight a single element, optionally with a language:

```js
codelight.highlightElement(codeElement, "python");
```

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

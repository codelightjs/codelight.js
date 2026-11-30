# codelight.js from a CDN

Every npm release is on jsDelivr and unpkg. No build step, no install.

## Files

| File | Use |
|---|---|
| `build/codelight.min.js` | The script for production. Defines a global `codelight`. 16 KB gzipped, 50+ languages. |
| `build/codelight.js` | The same, unminified, for reading and debugging. |
| `build/detect.min.js` | Optional: [automatic language detection](docs/detection.md) for code with no language tag. Load it after `codelight.min.js`. 8.9 KB gzipped. |
| `build/styles/default.min.css` | Default theme: light or dark to match the system. |
| `build/styles/light.min.css` | Light theme. |
| `build/styles/dark.min.css` | Dark theme. |

Unminified `.css` versions of each theme are next to them.

## jsDelivr

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/styles/default.min.css">
<script src="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/codelight.min.js"></script>
```

## unpkg

```html
<link rel="stylesheet" href="https://unpkg.com/codelight.js@1.x/build/styles/default.min.css">
<script src="https://unpkg.com/codelight.js@1.x/build/codelight.min.js"></script>
```

`@1.x` always serves the newest 1.x release, which never has breaking changes. To lock an exact version, use it instead, for example `@1.4.0`. `https://cdn.jsdelivr.net/npm/codelight.js@1.x` with no path also serves `build/codelight.min.js`.

## ES module

```html
<script type="module">
  import codelight from "https://cdn.jsdelivr.net/npm/codelight.js@1.x/es/codelight.js";
  codelight.highlightAll();
</script>
```

## Using it

To detect the language of blocks without a `language-xxx` class, add the detection add-on:

```html
<script src="https://cdn.jsdelivr.net/npm/codelight.js@1.x/build/detect.min.js"></script>
```

Highlight code that's already on the page:

```html
<pre><code class="language-js">const answer = 42;</code></pre>
<script>codelight.highlightAll();</script>
```

Highlight code as it streams in:

```html
<pre><code id="answer"></code></pre>
<script>
  const view = codelight.mount(document.getElementById("answer"), { lang: "python" });
  // for each chunk from your API:
  view.write(chunk);
</script>
```

# Themes

## Built-in themes

| Theme | npm import | CDN file |
|---|---|---|
| Default: light or dark to match the system | `codelight.js/styles/default.css` | `build/styles/default.min.css` |
| Light | `codelight.js/styles/light.css` | `build/styles/light.min.css` |
| Dark | `codelight.js/styles/dark.css` | `build/styles/dark.min.css` |

Every text colour in the built-in themes has a contrast ratio of at least 4.5:1 against its background (WCAG AA).

### Forcing light or dark with the default theme

The default theme follows the system setting. If your site has its own dark mode switch, the theme follows any of these on the code or a parent element:

- `class="cl-dark"` or `class="cl-light"`
- `class="dark"` or `class="light"`
- `data-theme="dark"` or `data-theme="light"`

### Without a stylesheet

`injectTheme()` adds the default theme in a `<style>` tag, once. `themeCss` is the same CSS as a string.

## Making your own theme

Every colour is a CSS variable on `.cl`. Load a built-in theme, then override what you want:

```css
.cl {
  --cl-bg: #1e1e2e;
  --cl-fg: #cdd6f4;
  --cl-keyword: #cba6f7;
  --cl-string: #a6e3a1;
  --cl-comment: #6c7086;
  --cl-function: #89b4fa;
}
```

| Variable | Used for |
|---|---|
| `--cl-bg`, `--cl-fg` | Background and plain text |
| `--cl-keyword` | `if`, `return`, `class`, `SELECT` |
| `--cl-string` | Strings |
| `--cl-regex` | JavaScript regex literals |
| `--cl-comment` | Comments (also italic) |
| `--cl-number` | Numbers, CSS colours and units |
| `--cl-function` | Function calls and definitions, shell commands |
| `--cl-type` | Types, class names, CSS selectors |
| `--cl-constant` | `true`, `null`, `None`, Ruby symbols, HTML entities |
| `--cl-variable` | `self`, `$vars`, `@ivars`, YAML anchors |
| `--cl-property` | JSON keys, CSS properties, YAML keys |
| `--cl-operator` | `=`, `=>`, `&&` |
| `--cl-punctuation` | Brackets, commas, semicolons |
| `--cl-tag` | HTML and JSX tags |
| `--cl-attr` | HTML attributes, command-line flags, CSS pseudo-classes |
| `--cl-meta` | Decorators, annotations, `#include`, doctypes |
| `--cl-line-number` | Line numbers |
| `--cl-mark-bg` | Background of highlighted lines |
| `--cl-border` | Border of the Copy button |
| `--cl-inserted`, `--cl-inserted-bg` | Added lines in a diff |
| `--cl-deleted`, `--cl-deleted-bg` | Removed lines in a diff |

## Token classes

Highlighted code is plain HTML. Each token is a span with a `cl-` class:

```html
<code class="cl"><span class="cl-keyword">const</span> a <span class="cl-operator">=</span> <span class="cl-number">1</span></code>
```

The classes are `cl-keyword`, `cl-string`, `cl-regex`, `cl-comment`, `cl-number`, `cl-function`, `cl-type`, `cl-constant`, `cl-variable`, `cl-property`, `cl-operator`, `cl-punctuation`, `cl-tag`, `cl-attr`, `cl-meta`, `cl-inserted` and `cl-deleted`. You can style them directly instead of using the variables.

Lines are wrapped in `<span class="cl-line">` by `mount()`, and by everything else when line options are used. Numbered lines also have `cl-ln` (the number is a `::before` showing `data-line`) and highlighted lines have `cl-mark`. The Copy button is `.cl-copy`, and its `<pre>` gets `cl-has-copy`. Set `--cl-gutter` to widen the line-number column for very long files.

Every colour in the built-in themes has at least 4.5:1 contrast on both the normal background and a highlighted line. The themes are generated, with that check, by `tools/build-themes.mjs`.

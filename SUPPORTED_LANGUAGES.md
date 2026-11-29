# Supported languages

All 20 are in every build. Use the name or any alias as the `lang` option, a `data-lang` attribute, or a `language-xxx` class. Names and aliases aren't case-sensitive.

| Language | Name | Aliases |
|---|---|---|
| Bash, shell | `bash` | `sh`, `shell`, `zsh`, `shellscript`, `console`, `terminal` |
| C | `c` | `h` |
| C++ | `cpp` | `c++`, `cc`, `cxx`, `hpp` |
| C# | `csharp` | `cs`, `c#` |
| CSS, SCSS, Less | `css` | `scss`, `less` |
| Diff, patch | `diff` | `patch` |
| Go | `go` | `golang` |
| HTML, XML, SVG | `xml` | `html`, `xhtml`, `svg`, `vue`, `svelte` |
| Java | `java` | |
| JavaScript, JSX | `javascript` | `js`, `jsx`, `mjs`, `cjs`, `node` |
| JSON | `json` | `jsonc`, `json5` |
| PHP | `php` | |
| Plain text | `plaintext` | `text`, `txt`, `plain` |
| Python | `python` | `py`, `python3` |
| Ruby | `ruby` | `rb` |
| Rust | `rust` | `rs` |
| SQL | `sql` | `postgres`, `postgresql`, `mysql`, `sqlite`, `plsql` |
| TypeScript | `typescript` | `ts`, `mts`, `cts` |
| TypeScript with JSX | `tsx` | |
| YAML | `yaml` | `yml` |

HTML highlights JavaScript inside `<script>` and CSS inside `<style>`. Vue and Svelte files are highlighted as HTML, so their templates, scripts and styles all get colour.

An unknown language shows as plain, escaped text.

## Adding a language

```js
import { defineLanguage, registerLanguage } from "codelight.js";

registerLanguage(
  "ini",
  defineLanguage({
    lineComment: [";", "#"],
    strings: [{ open: '"' }],
    rules: [{ match: /^\[[^\]]*\]/, type: "tag" }],
  }),
  ["cfg", "conf"],
);
```

To add one to codelight.js itself, see [CONTRIBUTING.md](CONTRIBUTING.md).

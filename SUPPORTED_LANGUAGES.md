# Supported languages

All 27 are in every build. Use the name or any alias as the `lang` option, a `data-lang` attribute, or a `language-xxx` class. Names and aliases aren't case-sensitive.

| Language | Name | Aliases |
|---|---|---|
| Bash, shell | `bash` | `sh`, `shell`, `zsh`, `shellscript`, `console`, `terminal` |
| C | `c` | `h` |
| C++ | `cpp` | `c++`, `cc`, `cxx`, `hpp` |
| C# | `csharp` | `cs`, `c#` |
| CSS, SCSS, Less | `css` | `scss`, `less` |
| Diff, patch | `diff` | `patch` |
| Dockerfile | `dockerfile` | `docker`, `containerfile` |
| Go | `go` | `golang` |
| GraphQL | `graphql` | `gql` |
| HTML, XML, SVG | `xml` | `html`, `xhtml`, `svg`, `vue`, `svelte` |
| Java | `java` | |
| JavaScript, JSX | `javascript` | `js`, `jsx`, `mjs`, `cjs`, `node` |
| JSON | `json` | `jsonc`, `json5` |
| Kotlin | `kotlin` | `kt`, `kts` |
| Markdown | `markdown` | `md`, `mdx` |
| PHP | `php` | |
| Plain text | `plaintext` | `text`, `txt`, `plain` |
| PowerShell | `powershell` | `ps1`, `pwsh`, `ps` |
| Python | `python` | `py`, `python3` |
| Ruby | `ruby` | `rb` |
| Rust | `rust` | `rs` |
| SQL | `sql` | `postgres`, `postgresql`, `mysql`, `sqlite`, `plsql` |
| Swift | `swift` | |
| Terraform, HCL | `hcl` | `terraform`, `tf`, `tfvars`, `opentofu` |
| TOML | `toml` | |
| TypeScript | `typescript` | `ts`, `mts`, `cts` |
| TypeScript with JSX | `tsx` | |
| YAML | `yaml` | `yml` |

**Code inside strings is highlighted as code:** `${…}` in JavaScript, TypeScript, Kotlin and Terraform; `{…}` in Python f-strings and C# `$"…"` strings; `\(…)` in Swift; `$(…)` in PowerShell.

**Other details:**
- HTML highlights JavaScript inside `<script>` and CSS inside `<style>`. Vue and Svelte files are highlighted as HTML, so their templates, scripts and styles all get colour.
- JavaScript regex literals are recognised.
- Bash and Terraform heredocs (`<<EOF` … `EOF`) are recognised.
- Dockerfile instructions are only coloured at the start of a line, so `RUN npm run build` doesn't colour `run`.
- In Markdown, the structure (headings, emphasis, links, code) is coloured, and prose stays plain.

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

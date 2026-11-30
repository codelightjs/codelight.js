# Supported languages

All 50 are in every build, and aliases cover dialects like JSX, Vue, Svelte, Sass, Less, MySQL and VB.NET. Use the name or any alias as the `lang` option, a `data-lang` attribute, or a `language-xxx` class. Names and aliases aren't case-sensitive.

| Language | Name | Aliases |
|---|---|---|
| Bash, shell scripts | `bash` | `sh`, `shell`, `zsh`, `shellscript` |
| C | `c` | `h` |
| C++ | `cpp` | `c++`, `cc`, `cxx`, `hpp` |
| C# | `csharp` | `cs`, `c#` |
| CMake | `cmake` | `cmakelists.txt` |
| CSS | `css` | |
| Dart | `dart` | |
| Diff, patch | `diff` | `patch` |
| Dockerfile | `dockerfile` | `docker`, `containerfile` |
| Elixir | `elixir` | `ex`, `exs`, `heex` |
| Go | `go` | `golang` |
| GraphQL | `graphql` | `gql` |
| Groovy, Gradle | `groovy` | `gradle`, `gvy`, `jenkinsfile` |
| Haskell | `haskell` | `hs`, `lhs` |
| HTML, XML, SVG | `xml` | `html`, `xhtml`, `svg`, `vue`, `svelte` |
| HTTP requests and responses | `http` | `https`, `rest`, `rest-client` |
| INI, .env, .properties | `ini` | `cfg`, `env`, `dotenv`, `properties`, `editorconfig`, `gitconfig` |
| Java | `java` | |
| JavaScript, JSX | `javascript` | `js`, `jsx`, `mjs`, `cjs`, `node` |
| JSON | `json` | `jsonc`, `json5` |
| Julia | `julia` | `jl` |
| Kotlin | `kotlin` | `kt`, `kts` |
| LaTeX, TeX | `latex` | `tex`, `context` |
| Lua | `lua` | `luau` |
| Makefile | `makefile` | `make`, `mk`, `mak`, `gnumakefile` |
| Markdown | `markdown` | `md`, `mdx` |
| Mermaid diagrams | `mermaid` | `mmd` |
| nginx | `nginx` | `nginx.conf` |
| Nix | `nix` | |
| PHP | `php` | |
| Plain text | `plaintext` | `text`, `txt`, `plain` |
| PowerShell | `powershell` | `ps1`, `pwsh`, `ps` |
| Prisma | `prisma` | |
| Protocol Buffers | `protobuf` | `proto`, `proto3` |
| Python | `python` | `py`, `python3` |
| R | `r` | `rscript` |
| Ruby | `ruby` | `rb` |
| Rust | `rust` | `rs` |
| Scala | `scala` | `sc` |
| SCSS, Sass, Less | `scss` | `sass`, `less` |
| Shell session (commands and output) | `shellsession` | `console`, `terminal`, `shell-session`, `sh-session` |
| Solidity | `solidity` | `sol` |
| SQL | `sql` | `postgres`, `postgresql`, `mysql`, `sqlite`, `plsql` |
| Swift | `swift` | |
| Terraform, HCL | `hcl` | `terraform`, `tf`, `tfvars`, `opentofu` |
| TOML | `toml` | |
| TypeScript | `typescript` | `ts`, `mts`, `cts` |
| TypeScript with JSX | `tsx` | |
| VBA, VB.NET, VBScript | `vba` | `vb`, `vbnet`, `vb.net`, `vbscript`, `vbs`, `visual-basic` |
| YAML | `yaml` | `yml` |
| Zig | `zig` | |

**Code inside strings is highlighted as code:** `${…}` in JavaScript, TypeScript, Kotlin and Terraform; `{…}` in Python f-strings and C# `$"…"` strings; `\(…)` in Swift; `$(…)` in PowerShell.

**Other details:**
- Shell sessions highlight lines after a prompt (`$ `, `user@host:~$ `, `(venv) $ `, `PS C:> `) as Bash, and leave the output plain. A command ending in `` continues on the next line.
- HTTP highlights the request or status line and headers, then the body as JSON. `###` separates requests, as in `.http` files.
- In SCSS, the `//` inside `url(https://…)` isn't treated as a comment.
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
  "gleam",
  defineLanguage({
    lineComment: ["//"],
    strings: [{ open: '"', multiline: true }],
    keywords: "as assert case const fn if import let opaque panic pub todo type use",
    constants: "True False Nil",
    classNames: true,
  }),
);
```

To add one to codelight.js itself, see [CONTRIBUTING.md](CONTRIBUTING.md).

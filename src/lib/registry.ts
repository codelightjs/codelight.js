import { LANGUAGES } from "../languages/index.js";
import type { Language } from "./types.js";

const registry = new Map<string, Language>(Object.entries(LANGUAGES));

const aliases = new Map<string, string>(
  Object.entries({
    js: "javascript",
    jsx: "javascript",
    mjs: "javascript",
    cjs: "javascript",
    node: "javascript",
    ts: "typescript",
    mts: "typescript",
    cts: "typescript",
    jsonc: "json",
    json5: "json",
    py: "python",
    python3: "python",
    sh: "bash",
    shell: "bash",
    zsh: "bash",
    shellscript: "bash",
    rb: "ruby",
    golang: "go",
    rs: "rust",
    h: "c",
    "c++": "cpp",
    cc: "cpp",
    cxx: "cpp",
    hpp: "cpp",
    cs: "csharp",
    "c#": "csharp",
    postgres: "sql",
    postgresql: "sql",
    mysql: "sql",
    sqlite: "sql",
    plsql: "sql",
    yml: "yaml",
    html: "xml",
    xhtml: "xml",
    svg: "xml",
    vue: "xml",
    svelte: "xml",
    patch: "diff",
    kt: "kotlin",
    kts: "kotlin",
    docker: "dockerfile",
    containerfile: "dockerfile",
    md: "markdown",
    mdx: "markdown",
    gql: "graphql",
    ps1: "powershell",
    pwsh: "powershell",
    ps: "powershell",
    terraform: "hcl",
    tf: "hcl",
    tfvars: "hcl",
    opentofu: "hcl",
    luau: "lua",
    ex: "elixir",
    exs: "elixir",
    heex: "elixir",
    rscript: "r",
    jl: "julia",
    sc: "scala",
    hs: "haskell",
    lhs: "haskell",
    "nginx.conf": "nginx",
    make: "makefile",
    mk: "makefile",
    mak: "makefile",
    gnumakefile: "makefile",
    cfg: "ini",
    properties: "ini",
    env: "ini",
    dotenv: "ini",
    editorconfig: "ini",
    gitconfig: "ini",
    proto: "protobuf",
    proto3: "protobuf",
    sol: "solidity",
    gradle: "groovy",
    gvy: "groovy",
    jenkinsfile: "groovy",
    cmakelists: "cmake",
    "cmakelists.txt": "cmake",
    console: "shellsession",
    terminal: "shellsession",
    "shell-session": "shellsession",
    "sh-session": "shellsession",
    pwshsession: "shellsession",
    https: "http",
    rest: "http",
    "rest-client": "http",
    sass: "scss",
    less: "scss",
    mmd: "mermaid",
    tex: "latex",
    context: "latex",
    vb: "vba",
    vbnet: "vba",
    "vb.net": "vba",
    vbscript: "vba",
    vbs: "vba",
    "visual-basic": "vba",
    visualbasic: "vba",
    text: "plaintext",
    txt: "plaintext",
    plain: "plaintext",
    "": "plaintext",
  }),
);

/** The language for a name or alias (`ts`, `py`, `sh`, `html`…), or undefined if it isn't known. */
export function getLanguage(name: string | undefined): Language | undefined {
  const key = (name ?? "").trim().toLowerCase();
  return registry.get(key) ?? registry.get(aliases.get(key) ?? "");
}

/** Adds a language, or replaces a built-in one. `aliases` are other names for it, like `["py"]`. */
export function addLanguage(name: string, language: Language, alias: string[] = []): void {
  registry.set(name.toLowerCase(), language);
  for (const a of alias) aliases.set(a.toLowerCase(), name.toLowerCase());
}

/** The names of every language, built-in and added. */
export function languages(): string[] {
  return [...registry.keys()];
}

/** The same as {@link addLanguage}, under the standard name used by highlight.js. Kept permanently. */
export const registerLanguage = addLanguage;

/** The same as {@link languages}, under the standard name used by highlight.js. Kept permanently. */
export const listLanguages = languages;

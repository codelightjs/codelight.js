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
    console: "bash",
    terminal: "bash",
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
    scss: "css",
    less: "css",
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

/** Adds a language, or replaces a built-in one. */
export function registerLanguage(name: string, language: Language, alias: string[] = []): void {
  registry.set(name.toLowerCase(), language);
  for (const a of alias) aliases.set(a.toLowerCase(), name.toLowerCase());
}

/** The names of every registered language. */
export function listLanguages(): string[] {
  return [...registry.keys()];
}

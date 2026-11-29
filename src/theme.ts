const LIGHT = `
  --cl-fg:#1f2328;--cl-bg:#f6f8fa;--cl-keyword:#cf222e;--cl-string:#0a3069;--cl-comment:#6e7781;
  --cl-number:#0550ae;--cl-function:#8250df;--cl-type:#953800;--cl-constant:#0550ae;--cl-variable:#953800;
  --cl-property:#0550ae;--cl-operator:#cf222e;--cl-punctuation:#1f2328;--cl-tag:#116329;--cl-attr:#0550ae;
  --cl-meta:#6639ba;--cl-inserted:#116329;--cl-inserted-bg:#dafbe1;--cl-deleted:#82071e;--cl-deleted-bg:#ffebe9;`;

const DARK = `
  --cl-fg:#e6edf3;--cl-bg:#0d1117;--cl-keyword:#ff7b72;--cl-string:#a5d6ff;--cl-comment:#8b949e;
  --cl-number:#79c0ff;--cl-function:#d2a8ff;--cl-type:#ffa657;--cl-constant:#79c0ff;--cl-variable:#ffa657;
  --cl-property:#79c0ff;--cl-operator:#ff7b72;--cl-punctuation:#e6edf3;--cl-tag:#7ee787;--cl-attr:#79c0ff;
  --cl-meta:#d2a8ff;--cl-inserted:#aff5b4;--cl-inserted-bg:#033a16;--cl-deleted:#ffdcd7;--cl-deleted-bg:#67060c;`;

const TYPES = ["keyword", "string", "comment", "number", "function", "type", "constant", "variable", "property", "operator", "punctuation", "tag", "attr", "meta"];

/**
 * The default theme: light and dark, following the system setting. Force a mode with a `cl-dark`
 * or `cl-light` class (or `dark`, or `data-theme="dark"`) on the code or any parent. Every colour
 * is a CSS variable (`--cl-keyword`, `--cl-bg`…), so a theme is just a few lines of CSS.
 */
export const themeCss = `.cl{${LIGHT}color:var(--cl-fg);background:var(--cl-bg)}
@media (prefers-color-scheme:dark){.cl{${DARK}}}
.cl-dark .cl,.cl.cl-dark,.dark .cl,[data-theme="dark"] .cl{${DARK}}
.cl-light .cl,.cl.cl-light,.light .cl,[data-theme="light"] .cl{${LIGHT}}
${TYPES.map((t) => `.cl-${t}{color:var(--cl-${t})}`).join("\n")}
.cl-comment{font-style:italic}
.cl-inserted{color:var(--cl-inserted);background:var(--cl-inserted-bg)}
.cl-deleted{color:var(--cl-deleted);background:var(--cl-deleted-bg)}
`;

/** Adds the default theme to the page once. Handy with the `<script>` build; bundlers can import `codelight.js/theme.css` instead. */
export function injectTheme(doc: Document = document): void {
  if (doc.getElementById("codelight-theme")) return;
  const style = doc.createElement("style");
  style.id = "codelight-theme";
  style.textContent = themeCss;
  doc.head.append(style);
}

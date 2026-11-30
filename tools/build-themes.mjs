// Writes src/styles/{default,light,dark}.css from one palette, and checks every text colour against
// every background it can appear on (WCAG AA, 4.5:1). Usage: node tools/build-themes.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const out = fileURLToPath(new URL("../src/styles/", import.meta.url));

const light = {
  fg: "#1e2430", bg: "#f7f7f9", keyword: "#b4235a", string: "#1d6b45", regex: "#0b6477", comment: "#656c79",
  number: "#a35200", function: "#3a52c4", type: "#8a3ab9", constant: "#a35200", variable: "#9a3f0c",
  property: "#1f6f9a", operator: "#b4235a", punctuation: "#4b5563", tag: "#2459a8", attr: "#8a3ab9", meta: "#6b4fbb",
  inserted: "#166534", "inserted-bg": "#dcfce7", deleted: "#9f1239", "deleted-bg": "#ffe4e6",
  "line-number": "#656c79", "mark-bg": "#fdf6e1", border: "#d5d9e0",
};
const dark = {
  fg: "#e4e7ee", bg: "#11141a", keyword: "#ff7aa8", string: "#8fdba8", regex: "#67e3f2", comment: "#8a93a3",
  number: "#ffb86b", function: "#8fb4ff", type: "#d0a3ff", constant: "#ffb86b", variable: "#ffa070",
  property: "#7fd0f0", operator: "#ff7aa8", punctuation: "#aab1bd", tag: "#8fb4ff", attr: "#d0a3ff", meta: "#b49cff",
  inserted: "#a7f3c0", "inserted-bg": "#0f3a24", deleted: "#fecdd3", "deleted-bg": "#4c1020",
  "line-number": "#8a93a3", "mark-bg": "#262116", border: "#2e3440",
};

const TOKENS = ["keyword", "string", "regex", "comment", "number", "function", "type", "constant", "variable", "property", "operator", "punctuation", "tag", "attr", "meta"];

/* ── Contrast check ── */
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
let failed = false;
for (const [name, p] of Object.entries({ light, dark })) {
  // Every token and the line numbers, on the normal background and on a highlighted line.
  for (const k of [...TOKENS, "fg", "line-number"]) {
    for (const bg of ["bg", "mark-bg"]) {
      const r = ratio(p[k], p[bg]);
      if (r < 4.5) (failed = true), console.error(`${name}: ${k} ${p[k]} on ${bg} ${p[bg]} is ${r.toFixed(2)}:1`);
    }
  }
  for (const k of ["inserted", "deleted"]) {
    const r = ratio(p[k], p[`${k}-bg`]);
    if (r < 4.5) (failed = true), console.error(`${name}: ${k} is ${r.toFixed(2)}:1`);
  }
}
if (failed) process.exit(1);

/* ── CSS ── */
const vars = (p, indent) => Object.entries(p).map(([k, v]) => `${indent}--cl-${k}: ${v};`).join("\n");
// The copy button sits next to the code, not inside it, so it gets the variables too.
const base = (p) => `.cl, .cl-copy {\n${vars(p, "  ")}\n}\n.cl {\n  color: var(--cl-fg);\n  background: var(--cl-bg);\n}\n`;
const rules = `pre > code.cl {
  display: block;
  padding: 1rem 1.25rem;
  overflow: auto;
}
${TOKENS.map((t) => `.cl-${t} { color: var(--cl-${t}); }`).join("\n")}
.cl-comment { font-style: italic; }
.cl-inserted { color: var(--cl-inserted); background: var(--cl-inserted-bg); }
.cl-deleted { color: var(--cl-deleted); background: var(--cl-deleted-bg); }

/* Line numbers: from data-line, so they're never copied with the code. */
.cl-ln::before {
  content: attr(data-line);
  display: inline-block;
  min-width: var(--cl-gutter, 2.5ch);
  margin-right: 1.25em;
  text-align: right;
  color: var(--cl-line-number);
  font-style: normal;
  user-select: none;
  -webkit-user-select: none;
}
/* Highlighted lines fill the width of the block. */
.cl-mark {
  display: inline-block;
  min-width: 100%;
  min-height: 1lh;
  background: var(--cl-mark-bg);
}

/* Copy button */
.cl-has-copy { position: relative; }
.cl-copy {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  padding: 0.2rem 0.65rem;
  font: 500 12px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif;
  color: var(--cl-fg);
  background: var(--cl-bg);
  border: 1px solid var(--cl-border);
  border-radius: 6px;
  cursor: pointer;
  opacity: 0.8;
}
.cl-copy:hover, .cl-copy:focus-visible { opacity: 1; }
`;
const forced = (sel, p) => `${sel} {\n${vars(p, "  ")}\n}\n`;

writeFileSync(out + "light.css", `/*! codelight.js theme: light */\n${base(light)}${rules}`);
writeFileSync(out + "dark.css", `/*! codelight.js theme: dark */\n${base(dark)}${rules}`);
writeFileSync(
  out + "default.css",
  `/*!
  codelight.js theme: default
  Light or dark to match the system. To force one, put a cl-light or cl-dark class
  (or light / dark, or data-theme="light" / "dark") on the code or any parent.
*/
${base(light)}@media (prefers-color-scheme: dark) {
  .cl, .cl-copy {
${vars(dark, "    ")}
  }
}
${forced('.cl-dark .cl, .cl.cl-dark, .dark .cl, [data-theme="dark"] .cl, .cl-dark .cl-copy, .dark .cl-copy, [data-theme="dark"] .cl-copy', dark)}${forced('.cl-light .cl, .cl.cl-light, .light .cl, [data-theme="light"] .cl, .cl-light .cl-copy, .light .cl-copy, [data-theme="light"] .cl-copy', light)}${rules}`,
);
console.log("Themes written; every colour passes 4.5:1 on the background and on highlighted lines.");

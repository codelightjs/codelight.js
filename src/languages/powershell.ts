import { defineLanguage } from "../lib/engine.js";

/** PowerShell. The escape character is the backtick, so backslashes in Windows paths stay plain. */
export default defineLanguage({
  lineComment: ["#"],
  blockComment: [["<#", "#>"]],
  strings: [
    // Double-quoted strings run the code inside `$(…)`.
    { open: '@"', close: '"@', escape: false, multiline: true, interpolate: ["$(", ")"] },
    { open: "@'", close: "'@", escape: false, multiline: true },
    { open: '"', escape: false, multiline: true, interpolate: ["$(", ")"] },
    { open: "'", escape: false, multiline: true },
  ],
  keywords:
    "if else elseif switch foreach for while do until break continue return function filter param begin process end try catch finally throw trap in exit class enum using",
  caseInsensitive: true,
  rules: [
    { match: /\$(?:true|false|null)\b/i, type: "constant" },
    { match: /\$(?:\{[^}]+\}|[\w:]+)/, type: "variable" },
    { match: /-(?:eq|ne|gt|ge|lt|le|like|notlike|match|notmatch|contains|notcontains|in|notin|and|or|not|xor|replace|split|join|is|isnot|as)\b/i, type: "operator" },
    { match: /\[[A-Za-z][\w.]*(?:\[\])?\]/, type: "type" },
    { match: /\b[A-Z][a-z]+-[A-Z]\w+/, type: "function" },
    { match: /(?<=\s)-[A-Za-z]\w*/, type: "attr" },
  ],
  identifier: /[A-Za-z_][\w-]*/,
});

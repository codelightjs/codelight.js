import { defineLanguage } from "../lib/engine.js";

/** CMake. Commands are case-insensitive; upper-case arguments are keywords like REQUIRED or PRIVATE. */
export default defineLanguage({
  lineComment: ["#"],
  blockComment: [["#[[", "]]"]],
  strings: [{ open: '"', multiline: true }],
  keywords: "if elseif else endif foreach endforeach while endwhile function endfunction macro endmacro return break continue",
  caseInsensitive: true,
  rules: [
    { match: /\$\{[^}]*\}|\$ENV\{[^}]*\}/, type: "variable" },
    { match: /\b[A-Z][A-Z0-9_]{1,}\b/, type: "constant" },
  ],
});

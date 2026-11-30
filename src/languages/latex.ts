import { defineLanguage } from "../lib/engine.js";

/** LaTeX and TeX: commands, environments, comments and maths. Prose stays plain. */
export default defineLanguage({
  lineComment: ["%"],
  strings: [
    // Maths: $$…$$ and \[…\] can span lines; $…$ and \(…\) are inline.
    { open: "$$", multiline: true, escape: false },
    { open: "\\[", close: "\\]", multiline: true, escape: false },
    { open: "\\(", close: "\\)", escape: false },
    { open: "$", escape: false },
  ],
  rules: [
    // Escaped characters first, so \$ and \% aren't maths or a comment.
    { match: /\\[$%&#_{}]/, type: "constant" },
    { match: /(?<=\\(?:begin|end)\{)[^}]*/, type: "type" },
    { match: /\\[A-Za-z@]+\*?/, type: "keyword" },
    { match: /\\\\/, type: "operator" },
    { match: /&/, type: "operator" },
  ],
  calls: false,
  numbers: false,
  operators: false,
});

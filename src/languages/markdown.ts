import { defineLanguage } from "../lib/engine.js";

/** Markdown: headings, emphasis, links, inline code, lists, quotes and fences. Prose stays plain. */
export default defineLanguage({
  blockComment: [["<!--", "-->"]],
  rules: [
    { match: /^#{1,6}\s.*/, type: "keyword" },
    { match: /^ {0,3}(?:`{3,}|~{3,}).*/, type: "meta" },
    { match: /^\s*>.*/, type: "comment" },
    { match: /^\s*(?:[-*+]|\d+[.)])(?=\s)/, type: "punctuation" },
    { match: /^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/, type: "punctuation" },
    { match: /`[^`]+`/, type: "string" },
    { match: /!?\[[^\]]*\]\([^)\s]*(?:\s+"[^"]*")?\)/, type: "function" },
    { match: /\*\*[^*]+\*\*|__[^_]+__/, type: "type" },
    { match: /(?<![\w*])\*[^*\s][^*]*\*(?!\*)|(?<!\w)_[^_\s][^_]*_(?!\w)/, type: "attr" },
    { match: /<\/?[A-Za-z][^>]*>/, type: "tag" },
  ],
  identifier: /[A-Za-z_][\w'-]*/,
  calls: false,
  numbers: false,
  operators: false,
});

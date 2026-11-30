import { defineLanguage } from "../lib/engine.js";
import { QUOTES } from "./_common.js";

/** SCSS, also used for Sass and Less: CSS plus `//` comments, `$variables`, mixins and nesting. */
export default defineLanguage({
  lineComment: ["//"],
  blockComment: [["/*", "*/"]],
  strings: QUOTES,
  rules: [
    // A URL is text, so the `//` in `url(https://…)` isn't a comment.
    { match: /(?<=url\()[^)'"]*(?=\))/, type: "string" },
    { match: /\$[\w-]+|#\{[^}]*\}/, type: "variable" },
    { match: /@[\w-]+/, type: "keyword" },
    { match: /#[\da-fA-F]{3,8}(?![\w-])/, type: "number" },
    { match: /(?:--|-?[A-Za-z])[\w-]*(?=\s*:(?!:)(?:[^{};#]|#\{[^}]*\}|#(?!\{))*(?:[;})]|$))/, type: "property" },
    { match: /[.#%][A-Za-z_-][\w-]*/, type: "type" },
    { match: /&/, type: "operator" },
    { match: /::?[A-Za-z-]+/, type: "attr" },
    { match: /!\s*(?:important|default|global)/, type: "keyword" },
  ],
  identifier: /-?[A-Za-z_][\w-]*/,
});

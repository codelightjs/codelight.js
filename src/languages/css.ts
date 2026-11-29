import { defineLanguage } from "../lib/engine.js";
import { QUOTES } from "./_common.js";

/** CSS, also used for SCSS and Less. */
export default defineLanguage({
  blockComment: [["/*", "*/"]],
  strings: QUOTES,
  rules: [
    { match: /@[\w-]+/, type: "keyword" },
    { match: /#[\da-fA-F]{3,8}(?![\w-])/, type: "number" },
    { match: /(?:--|-?[A-Za-z])[\w-]*(?=\s*:(?!:)[^{};]*(?:[;})]|$))/, type: "property" },
    { match: /[.#][A-Za-z_-][\w-]*/, type: "type" },
    { match: /::?[A-Za-z-]+/, type: "attr" },
    { match: /!\s*important/, type: "keyword" },
  ],
  identifier: /-?[A-Za-z_][\w-]*/,
});

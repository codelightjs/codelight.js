import { defineLanguage } from "../lib/engine.js";

/** YAML. */
export default defineLanguage({
  strings: [{ open: '"' }, { open: "'", escape: false }],
  constants: "true false null yes no on off ~",
  caseInsensitive: true,
  rules: [
    { match: /(?<=^|\s)#.*/, type: "comment" },
    { match: /^(?:---|\.\.\.)(?=\s*$)/, type: "meta" },
    { match: /[^\s#:'"[\]{},-][^#:]*?(?=:(?:\s|$))|(?<=^\s*-\s+)[^\s#:'"[\]{},][^#:]*?(?=:(?:\s|$))/, type: "property" },
    { match: /[&*][\w-]+/, type: "variable" },
    { match: /!!?[\w-]+/, type: "type" },
  ],
  identifier: /[A-Za-z_][\w-]*/,
  calls: false,
});

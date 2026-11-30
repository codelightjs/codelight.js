import { defineLanguage } from "../lib/engine.js";

/** TOML, as used by Cargo, pyproject and many config files. */
export default defineLanguage({
  lineComment: ["#"],
  strings: [
    { open: '"""', multiline: true },
    { open: "'''", multiline: true, escape: false },
    { open: '"' },
    { open: "'", escape: false },
  ],
  constants: "true false inf nan",
  rules: [
    { match: /(?<=^\s*)\[\[?[^\]]*\]\]?/, type: "tag" },
    { match: /(?<=^\s*)[\w.\-"' ]+?(?=\s*=)/, type: "property" },
    { match: /\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?/, type: "number" },
  ],
  identifier: /[A-Za-z_][\w-]*/,
  calls: false,
});

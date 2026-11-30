import { defineLanguage } from "../lib/engine.js";

/** INI files, .properties, .env, .editorconfig and .gitconfig: sections, keys and values. */
export default defineLanguage({
  strings: [{ open: '"' }, { open: "'", escape: false }],
  constants: "true false yes no on off",
  caseInsensitive: true,
  rules: [
    { match: /(?<=^\s*)[;#].*/, type: "comment" },
    { match: /(?<=^\s*)\[[^\]]*\]/, type: "tag" },
    { match: /(?<=^\s*)(?:export\s+)?[^\s=:;#[][^=:]*?(?=\s*[=:])/, type: "property" },
    { match: /\$\{[^}]*\}|\$[A-Za-z_]\w*/, type: "variable" },
  ],
  identifier: /[A-Za-z_][\w.-]*/,
  calls: false,
});

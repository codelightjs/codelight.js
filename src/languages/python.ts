import { defineLanguage } from "../lib/engine.js";
import { QUOTES } from "./_common.js";

/** Python 3. */
export default defineLanguage({
  lineComment: ["#"],
  strings: [{ open: '"""', multiline: true }, { open: "'''", multiline: true }, ...QUOTES],
  keywords:
    "and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case",
  constants: "True False None",
  variables: "self cls",
  types: "int float str bool list dict set tuple bytes object Exception",
  rules: [
    { match: /(?<=^\s*)@[\w.]+/, type: "meta" },
    { match: /[rRbBuUfF]{1,2}(?=["'])/, type: "string" },
  ],
  classNames: true,
});

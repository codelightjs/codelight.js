import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS, QUOTES } from "./_common.js";

/** Java. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: [{ open: '"""', multiline: true }, ...QUOTES],
  keywords:
    "abstract assert break case catch class const continue default do else enum extends final finally for goto if implements import instanceof interface native new package private protected public return static strictfp super switch synchronized this throw throws transient try volatile while var record sealed permits yield",
  types: "boolean byte char double float int long short void",
  constants: "true false null",
  rules: [{ match: /@[A-Za-z_]\w*/, type: "meta" }],
  classNames: true,
});

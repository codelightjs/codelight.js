import { defineLanguage, type StringDef } from "../lib/engine.js";
import { QUOTES } from "./_common.js";

// f-strings, with `{…}` highlighted as code (`{{` stays a literal brace). `rf`/`fr` are raw: no escapes.
const F_STRINGS: StringDef[] = ["f", "F", "rf", "rF", "Rf", "RF", "fr", "fR", "Fr", "FR"].flatMap((prefix) =>
  ['"""', "'''", '"', "'"].map((quote) => ({
    open: prefix + quote,
    close: quote,
    escape: !/r/i.test(prefix),
    multiline: quote.length === 3,
    interpolate: ["{", "}"] as [string, string],
  })),
);

/** Python 3. */
export default defineLanguage({
  lineComment: ["#"],
  strings: [...F_STRINGS, { open: '"""', multiline: true }, { open: "'''", multiline: true }, ...QUOTES],
  keywords:
    "and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case",
  constants: "True False None",
  variables: "self cls",
  types: "int float str bool list dict set tuple bytes object Exception",
  rules: [
    { match: /(?<=^\s*)@[\w.]+/, type: "meta" },
    // r"…", b"…", u"…" prefixes (f-strings are handled above).
    { match: /[rRbBuU]{1,2}(?=["'])/, type: "string" },
  ],
  classNames: true,
});

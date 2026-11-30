import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS } from "./_common.js";

const INTERPOLATE: [string, string] = ["${", "}"];

/** Groovy, including Gradle build scripts. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: [
    { open: '"""', multiline: true, interpolate: INTERPOLATE },
    { open: "'''", multiline: true },
    { open: '"', interpolate: INTERPOLATE },
    { open: "'" },
  ],
  keywords:
    "def var class interface enum trait import package return if else for while do switch case default break continue new in as instanceof try catch finally throw throws static final abstract private protected public assert extends implements this super",
  constants: "true false null",
  types: "int long double float boolean char byte short void String Object List Map",
  rules: [{ match: /@[A-Za-z_]\w*/, type: "meta" }],
  classNames: true,
});

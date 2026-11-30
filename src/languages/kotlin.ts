import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS } from "./_common.js";

const INTERPOLATE: [string, string] = ["${", "}"];

/** Kotlin. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: [
    { open: '"""', multiline: true, escape: false, interpolate: INTERPOLATE },
    { open: '"', interpolate: INTERPOLATE },
    { open: "'" },
  ],
  keywords:
    "package import class interface object fun val var if else when for while do return break continue throw try catch finally is in as typealias this super data sealed enum open abstract override private protected public internal companion lateinit suspend inline reified by init get set where out vararg const operator infix annotation",
  constants: "true false null",
  types: "Int Long Short Byte Double Float Boolean Char String Unit Any Nothing List Map Set",
  // Annotations (`@Serializable`) and labels (`return@forEach`).
  rules: [{ match: /@[A-Za-z_]\w*(?::\w+)?/, type: "meta" }],
  classNames: true,
});

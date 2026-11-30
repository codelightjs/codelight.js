import { defineLanguage, type StringDef } from "../lib/engine.js";
import { C_COMMENTS } from "./_common.js";

const INTERPOLATE: [string, string] = ["${", "}"];
// s"…", f"…" and raw"…" interpolated strings.
const INTERPOLATED: StringDef[] = ["s", "f", "raw"].flatMap((p) => [
  { open: `${p}"""`, close: '"""', multiline: true, escape: false, interpolate: INTERPOLATE },
  { open: `${p}"`, close: '"', escape: p !== "raw", interpolate: INTERPOLATE },
]);

/** Scala 2 and 3. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: [...INTERPOLATED, { open: '"""', multiline: true, escape: false }, { open: '"' }, { open: "'" }],
  keywords:
    "abstract case catch class def do else enum export extends final finally for forSome given if implicit import lazy match new object override package private protected return sealed super then this throw trait try type using val var while with yield end",
  constants: "true false null",
  types: "Int Long Double Float Boolean String Unit Any AnyRef Nothing Option Some None List Map Seq Vector Future",
  rules: [{ match: /@[A-Za-z_]\w*/, type: "meta" }],
  classNames: true,
});

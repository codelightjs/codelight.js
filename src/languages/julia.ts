import { defineLanguage } from "../lib/engine.js";

const INTERPOLATE: [string, string] = ["$(", ")"];

/** Julia. */
export default defineLanguage({
  lineComment: ["#"],
  blockComment: [["#=", "=#"]],
  strings: [
    { open: '"""', multiline: true, interpolate: INTERPOLATE },
    { open: '"', interpolate: INTERPOLATE },
    { open: "`", type: "string" },
  ],
  keywords:
    "function end if elseif else for while return module baremodule using import export struct mutable abstract primitive type begin let do try catch finally macro quote local global const where in isa break continue",
  constants: "true false nothing missing NaN Inf pi",
  types: "Int Int8 Int16 Int32 Int64 UInt8 Float32 Float64 Bool String Char Vector Matrix Array Dict Tuple Any Nothing",
  rules: [
    { match: /@[A-Za-z_]\w*/, type: "meta" },
    { match: /'(?:[^'\\]|\\.)'/, type: "string" },
  ],
  identifier: /[A-Za-z_]\w*!?/,
  classNames: true,
});

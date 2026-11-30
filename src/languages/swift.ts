import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS } from "./_common.js";

// Swift interpolation is `\(…)`.
const INTERPOLATE: [string, string] = ["\\(", ")"];

/** Swift. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: [
    { open: '"""', multiline: true, interpolate: INTERPOLATE },
    { open: '"', interpolate: INTERPOLATE },
  ],
  keywords:
    "import let var func class struct enum protocol extension if else guard switch case default for in while repeat return break continue fallthrough throw throws rethrows try catch do defer as is init deinit self Self super static private fileprivate internal public open final override mutating nonmutating weak unowned lazy inout where async await some any typealias associatedtype subscript convenience required",
  constants: "true false nil",
  types: "Int Double Float String Bool Character Array Dictionary Set Void Optional Result Error",
  rules: [
    { match: /@[A-Za-z_]\w*/, type: "meta" },
    { match: /#(?:available|if|else|elseif|endif|selector|keyPath|warning|error)\b/, type: "meta" },
  ],
  classNames: true,
});

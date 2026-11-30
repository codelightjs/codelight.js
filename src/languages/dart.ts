import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS } from "./_common.js";

const INTERPOLATE: [string, string] = ["${", "}"];

/** Dart, as used by Flutter. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: [
    { open: "r'''", close: "'''", escape: false, multiline: true },
    { open: 'r"""', close: '"""', escape: false, multiline: true },
    { open: "'''", multiline: true, interpolate: INTERPOLATE },
    { open: '"""', multiline: true, interpolate: INTERPOLATE },
    { open: "r'", close: "'", escape: false },
    { open: 'r"', close: '"', escape: false },
    { open: "'", interpolate: INTERPOLATE },
    { open: '"', interpolate: INTERPOLATE },
  ],
  keywords:
    "abstract as assert async await base break case catch class const continue covariant default deferred do dynamic else enum export extends extension external factory final finally for get hide if implements import in interface is late library mixin new on operator part required rethrow return sealed set show static super switch sync this throw try typedef var when while with yield",
  constants: "true false null",
  types: "int double num bool String List Map Set Future Stream void Object Never Iterable Function",
  rules: [{ match: /@[A-Za-z_]\w*/, type: "meta" }],
  classNames: true,
});

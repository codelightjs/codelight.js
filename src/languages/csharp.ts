import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS, QUOTES } from "./_common.js";

const INTERPOLATE: [string, string] = ["{", "}"];

/** C#. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: [
    { open: '$@"', close: '"', escape: false, multiline: true, interpolate: INTERPOLATE },
    { open: '@$"', close: '"', escape: false, multiline: true, interpolate: INTERPOLATE },
    { open: '@"', close: '"', escape: false, multiline: true },
    { open: '$"', close: '"', interpolate: INTERPOLATE },
    ...QUOTES,
  ],
  keywords:
    "abstract as base break case catch checked class const continue default delegate do else enum event explicit extern finally fixed for foreach goto if implicit in interface internal is lock namespace new operator out override params private protected public readonly ref return sealed sizeof stackalloc static struct switch this throw try typeof unchecked unsafe using virtual volatile while async await var record get set init yield where when",
  types: "bool byte char decimal double float int long object sbyte short string uint ulong ushort void dynamic",
  constants: "true false null",
  rules: [{ match: /(?<=^\s*)\[[A-Z]\w*(?:\([^)]*\))?\]/, type: "meta" }],
  classNames: true,
});

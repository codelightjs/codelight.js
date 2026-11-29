import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS } from "./_common.js";

/** Go. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: [{ open: '"' }, { open: "'" }, { open: "`", escape: false, multiline: true }],
  keywords:
    "break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var",
  constants: "true false nil iota",
  types:
    "string int int8 int16 int32 int64 uint uint8 uint16 uint32 uint64 uintptr float32 float64 complex64 complex128 bool byte rune error any",
  builtins: "append cap close copy delete len make new panic print println recover",
});

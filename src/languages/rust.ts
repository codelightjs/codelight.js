import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS } from "./_common.js";

/** Rust. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: [{ open: '"', multiline: true }, { open: "'" }],
  keywords:
    "as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait type unsafe use where while",
  constants: "true false None",
  types: "i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 bool char str",
  rules: [
    { match: /#!?\[[^\]]*\]/, type: "meta" },
    { match: /'[A-Za-z_]\w*(?!')/, type: "keyword" },
    { match: /[A-Za-z_]\w*!(?=\s*[([{])/, type: "function" },
  ],
  classNames: true,
});

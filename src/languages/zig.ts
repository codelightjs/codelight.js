import { defineLanguage } from "../lib/engine.js";

/** Zig. */
export default defineLanguage({
  lineComment: ["//"],
  strings: [{ open: '"' }, { open: "'" }],
  keywords:
    "const var fn pub return if else while for switch struct enum union opaque error try catch defer errdefer comptime inline export extern test and or orelse unreachable break continue noreturn align packed threadlocal usingnamespace async await suspend resume nosuspend asm volatile allowzero callconv linksection noalias",
  constants: "true false null undefined",
  types: "i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f16 f32 f64 f128 bool void anyerror anytype anyopaque type comptime_int comptime_float c_int c_uint",
  rules: [
    { match: /\\\\.*/, type: "string" },
    { match: /@[A-Za-z_]\w*/, type: "function" },
  ],
  classNames: true,
});

import { defineLanguage, type Rule } from "../lib/engine.js";
import { C_COMMENTS, QUOTES } from "./_common.js";

export const C_KEYWORDS =
  "auto break case const continue default do else enum extern for goto if inline register restrict return sizeof static struct switch typedef union volatile while";
export const C_TYPES =
  "char double float int long short signed unsigned void bool size_t ssize_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t FILE";
export const PREPROCESSOR: Rule[] = [
  { match: /(?<=^\s*#\s*include\s*)<[^>]*>/, type: "string" },
  { match: /(?<=^\s*)#\s*[A-Za-z]+/, type: "meta" },
];

/** C. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: QUOTES,
  keywords: C_KEYWORDS,
  types: C_TYPES,
  constants: "NULL true false",
  rules: PREPROCESSOR,
});

import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS } from "./_common.js";

/** JSON, also allowing the comments of JSONC. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: [{ open: '"' }],
  constants: "true false null",
  rules: [{ match: /"(?:[^"\\]|\\.)*"(?=\s*:)/, type: "property" }],
  calls: false,
});

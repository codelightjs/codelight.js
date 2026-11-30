import { defineLanguage } from "../lib/engine.js";
import { QUOTES } from "./_common.js";

/** R. */
export default defineLanguage({
  lineComment: ["#"],
  strings: [...QUOTES, { open: "`", escape: false, type: "variable" }],
  keywords: "function if else for while repeat in next break return",
  constants: "TRUE FALSE NULL NA NA_integer_ NA_real_ NA_character_ Inf NaN T F",
  rules: [{ match: /<<-|->>|<-|->|%[^%\s]*%|\|>/, type: "operator" }],
  identifier: /[A-Za-z_.][\w.]*/,
});

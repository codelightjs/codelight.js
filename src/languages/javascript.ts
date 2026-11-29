import { defineLanguage, type Rule } from "../lib/engine.js";
import { C_COMMENTS, QUOTES } from "./_common.js";

export const JS_KEYWORDS =
  "break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return super switch this throw try typeof var void while with yield async await of static get set from as";
export const JS_CONSTANTS = "true false null undefined NaN Infinity";

/** A JSX tag only where an expression can start, so `a < b` stays a comparison. */
export const JSX_TAG: Rule = { match: /(?<=(?:^|[(=?:,&|{}[>;]|\breturn)\s*)<\/?[A-Za-z][\w.:-]*(?=[\s/>]|$)/, type: "tag" };
export const DECORATOR: Rule = { match: /@[A-Za-z_$][\w$.]*/, type: "meta" };

/** JavaScript, including JSX. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: [...QUOTES, { open: "`", multiline: true }],
  keywords: JS_KEYWORDS,
  constants: JS_CONSTANTS,
  rules: [JSX_TAG, DECORATOR],
  classNames: true,
});

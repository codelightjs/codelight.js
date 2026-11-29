import { defineLanguage, type LanguageDef } from "../lib/engine.js";
import { C_COMMENTS, QUOTES } from "./_common.js";
import { DECORATOR, JSX_TAG, JS_CONSTANTS, JS_KEYWORDS } from "./javascript.js";

const TS_KEYWORDS =
  " interface type enum implements namespace declare abstract readonly private protected public keyof infer is satisfies asserts module override unique";

const ts = (jsx: boolean): LanguageDef => ({
  ...C_COMMENTS,
  strings: [...QUOTES, { open: "`", multiline: true }],
  keywords: JS_KEYWORDS + TS_KEYWORDS,
  types: "string number boolean any unknown never void object symbol bigint",
  constants: JS_CONSTANTS,
  // Plain TypeScript has no JSX, so `Map<string, number>` is never mistaken for a tag.
  rules: jsx ? [JSX_TAG, DECORATOR] : [DECORATOR],
  classNames: true,
});

/** TypeScript. */
export default defineLanguage(ts(false));

/** TypeScript with JSX. */
export const tsx = defineLanguage(ts(true));

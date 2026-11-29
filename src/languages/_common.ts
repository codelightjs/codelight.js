import type { LanguageDef, StringDef } from "../lib/engine.js";

/** `//` line comments and slash-star block comments, shared by the C family. */
export const C_COMMENTS: Pick<LanguageDef, "lineComment" | "blockComment"> = { lineComment: ["//"], blockComment: [["/*", "*/"]] };

/** Single- and double-quoted strings with backslash escapes. */
export const QUOTES: StringDef[] = [{ open: '"' }, { open: "'" }];

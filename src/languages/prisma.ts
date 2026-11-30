import { defineLanguage } from "../lib/engine.js";

/** Prisma schema files. */
export default defineLanguage({
  lineComment: ["//"],
  strings: [{ open: '"' }],
  keywords: "model enum datasource generator type view",
  types: "String Int BigInt Float Decimal Boolean DateTime Json Bytes Unsupported",
  constants: "true false null",
  rules: [
    { match: /@@?[A-Za-z_][\w.]*/, type: "meta" },
    { match: /(?<=^\s*)(?!(?:model|enum|datasource|generator|type|view)\b)[a-z_]\w*(?=\s+[A-Za-z])/, type: "property" },
    { match: /(?<=^\s*)[a-z_]\w*(?=\s*=)/, type: "property" },
  ],
  classNames: true,
});

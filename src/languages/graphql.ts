import { defineLanguage } from "../lib/engine.js";

/** GraphQL queries and schemas. */
export default defineLanguage({
  lineComment: ["#"],
  strings: [{ open: '"""', multiline: true }, { open: '"' }],
  keywords:
    "query mutation subscription fragment on type interface union enum input scalar schema extend directive implements repeatable",
  constants: "true false null",
  types: "Int Float String Boolean ID",
  rules: [
    { match: /\$[A-Za-z_]\w*/, type: "variable" },
    { match: /@[A-Za-z_]\w*/, type: "meta" },
    { match: /\.\.\./, type: "operator" },
    { match: /[A-Za-z_]\w*(?=\s*:)/, type: "property" },
  ],
  classNames: true,
});

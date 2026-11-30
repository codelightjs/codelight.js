import { defineLanguage } from "../lib/engine.js";

/** nginx configuration. The first word of each statement is the directive. */
export default defineLanguage({
  lineComment: ["#"],
  strings: [{ open: '"' }, { open: "'" }],
  constants: "on off",
  rules: [
    // Block names are keywords only where a statement starts, so `proxy_pass http://…` stays plain.
    { match: /(?<=^\s*)(?:http|server|location|upstream|events|stream|map|if|include|types|geo|split_clients|limit_except)\b/, type: "keyword" },
    { match: /\$[A-Za-z_]\w*/, type: "variable" },
    { match: /(?<=^\s*)(?!(?:http|server|location|upstream|events|stream|map|if|include|types|geo|split_clients|limit_except)\b)[a-z_]\w*(?=\s)(?!\s*\{)/, type: "property" },
    { match: /(?<=location\s+)(?:[=~^*]+\s*)?[^\s{]+/, type: "string" },
  ],
  identifier: /[A-Za-z_][\w.-]*/,
  calls: false,
});

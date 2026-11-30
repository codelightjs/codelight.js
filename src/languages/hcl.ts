import { defineLanguage } from "../lib/engine.js";

/** HCL, the language of Terraform and OpenTofu. */
export default defineLanguage({
  lineComment: ["#", "//"],
  blockComment: [["/*", "*/"]],
  strings: [{ open: '"', interpolate: ["${", "}"] }],
  constants: "true false null",
  types: "string number bool list map set object tuple any",
  rules: [
    { match: /(?<=^\s*)(?:resource|data|variable|output|module|provider|locals|terraform|moved|import|check)\b/, type: "keyword" },
    { match: /\b(?:for|in|if|for_each|count|depends_on|lifecycle|dynamic|content)\b(?!\s*=)/, type: "keyword" },
    { match: /(?<=^\s*)[A-Za-z_][\w-]*(?=\s*=(?!=))/, type: "property" },
  ],
  identifier: /[A-Za-z_][\w-]*/,
  heredoc: true,
});

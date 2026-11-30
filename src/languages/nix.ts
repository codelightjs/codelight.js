import { defineLanguage } from "../lib/engine.js";

const INTERPOLATE: [string, string] = ["${", "}"];

/** Nix. */
export default defineLanguage({
  lineComment: ["#"],
  blockComment: [["/*", "*/"]],
  strings: [
    { open: "''", multiline: true, escape: false, interpolate: INTERPOLATE },
    { open: '"', multiline: true, interpolate: INTERPOLATE },
  ],
  keywords: "let in with rec inherit if then else assert or",
  constants: "true false null",
  builtins: "import builtins derivation fetchurl fetchTarball fetchGit toString map throw abort",
  rules: [
    { match: /[A-Za-z_][\w'-]*(?:\.[A-Za-z_][\w'-]*)*(?=\s*=(?!=))/, type: "property" },
    { match: /(?:\.{0,2}\/|~\/)[\w./-]+|<[\w./-]+>/, type: "string" },
  ],
  identifier: /[A-Za-z_][\w'-]*/,
  calls: false,
});

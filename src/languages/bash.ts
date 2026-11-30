import { defineLanguage } from "../lib/engine.js";

/** Bash, sh and zsh scripts and terminal commands. */
export default defineLanguage({
  strings: [{ open: '"', multiline: true }, { open: "'", escape: false, multiline: true }],
  keywords:
    "if then else elif fi for while until do done case esac in function select return exit break continue local export readonly declare unset source alias time",
  builtins:
    "echo cd printf read set shift test eval exec trap pwd ls cat grep sed awk find mkdir rm cp mv chmod chown touch curl wget tar sudo git npm npx pnpm yarn bun node deno python python3 pip pip3 docker kubectl ssh make brew apt apt-get",
  rules: [
    { match: /(?<=^|\s)#.*/, type: "comment" },
    { match: /\$(?:\{[^}]*\}|[A-Za-z_]\w*|[\d@#?$!*-])/, type: "variable" },
    { match: /(?<=^\s*(?:(?:export|local|declare|readonly)\s+)?)[A-Za-z_]\w*(?==)/, type: "variable" },
    { match: /(?<=\s)--?[A-Za-z][\w-]*/, type: "attr" },
  ],
  identifier: /[A-Za-z_][\w-]*/,
  calls: false,
  heredoc: true,
});

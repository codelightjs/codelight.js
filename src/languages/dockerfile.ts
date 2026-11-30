import { defineLanguage } from "../lib/engine.js";

const INSTRUCTIONS =
  "FROM|RUN|CMD|LABEL|EXPOSE|ENV|ADD|COPY|ENTRYPOINT|VOLUME|USER|WORKDIR|ARG|ONBUILD|STOPSIGNAL|HEALTHCHECK|SHELL|MAINTAINER";

/** Dockerfiles. Instructions are coloured at the start of a line only, so `RUN npm run build` keeps `run` plain. */
export default defineLanguage({
  strings: [{ open: '"' }, { open: "'", escape: false }],
  rules: [
    { match: /(?<=^\s*)#.*/, type: "comment" },
    { match: new RegExp(`(?<=^\\s*)(?:${INSTRUCTIONS})\\b`, "i"), type: "keyword" },
    { match: /(?<=^\s*FROM\s.*\s)AS(?=\s)/i, type: "keyword" },
    { match: /\$(?:\{[^}]*\}|[A-Za-z_]\w*)/, type: "variable" },
    { match: /(?<=\s)--[A-Za-z][\w-]*/, type: "attr" },
  ],
  identifier: /[A-Za-z_][\w.-]*/,
  calls: false,
});

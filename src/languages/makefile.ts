import { defineLanguage } from "../lib/engine.js";

/** Makefiles. Targets, variables and the shell commands under them. */
export default defineLanguage({
  strings: [{ open: '"' }, { open: "'", escape: false }],
  keywords: "include ifeq ifneq ifdef ifndef else endif define endef export unexport override vpath",
  rules: [
    { match: /(?<=^|\s)#.*/, type: "comment" },
    { match: /\$[({][^)}]*[)}]|\$[@<^?*%+]/, type: "variable" },
    { match: /^(?:\.PHONY|[\w./%${}()-]+(?:\s+[\w./%${}()-]+)*)(?=\s*::?(?!=))/, type: "function" },
    { match: /^[A-Za-z_][\w.-]*(?=\s*(?:[:?+!]?=))/, type: "property" },
  ],
  identifier: /[A-Za-z_][\w-]*/,
  calls: false,
});

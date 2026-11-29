import type { Language } from "../lib/types.js";

/** Unified diffs: added and removed lines. */
const diff: Language = {
  tokenizeLine(line) {
    if (!line) return { tokens: [], state: null };
    const type =
      line.startsWith("+++") || line.startsWith("---") || line.startsWith("@@") || line.startsWith("diff ") || line.startsWith("index ")
        ? "meta"
        : line[0] === "+"
          ? "inserted"
          : line[0] === "-"
            ? "deleted"
            : undefined;
    return { tokens: [type ? { type, text: line } : { text: line }], state: null };
  },
};

export default diff;

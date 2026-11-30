import { LineBuilder } from "../lib/engine.js";
import type { Language, State } from "../lib/types.js";
import bash from "./bash.js";

// `$ `, `# `, `% `, `❯ `, `> `, optionally after `user@host:~/dir`, or a (venv) prefix; or PowerShell's `PS C:\> `.
const PROMPT = /^(?:\([\w.-]+\)\s+)?(?:[\w.-]+@[\w.-]+(?::[^\s$#%>]*)?\s?)?[$#%❯>]\s|^PS [^>]*>\s/;

type SessionState = { bash: State; continues: boolean };

/**
 * Terminal sessions: lines starting with a prompt are commands, highlighted as Bash; other lines are
 * output and stay plain. A command ending in `\` continues on the next line.
 */
const shellsession: Language = {
  tokenizeLine(line, state) {
    const s = state as SessionState | null;
    const prompt = s?.continues ? "" : PROMPT.exec(line)?.[0];
    if (prompt === undefined) return { tokens: line ? [{ text: line }] : [], state: null };
    const out = new LineBuilder();
    out.add("meta", prompt);
    const r = bash.tokenizeLine(line.slice(prompt.length), s?.bash ?? null);
    for (const t of r.tokens) out.add(t.type, t.text);
    const continues = /\\$/.test(line) || r.state !== null;
    return { tokens: out.tokens, state: continues ? { bash: r.state, continues: true } : null };
  },
};

export default shellsession;

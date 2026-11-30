import { plain } from "./engine.js";
import { parseLines, wantsLines, wrapLine, type LineOptions } from "./lines.js";
import { getLanguage } from "./registry.js";
import type { Language, Line, State } from "./types.js";

const resolve = (lang: string | Language | undefined): Language =>
  typeof lang === "object" ? lang : (getLanguage(lang) ?? plain);

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (ch) => ESCAPES[ch]!);
}

/** One line as HTML: `<span class="cl-keyword">const</span> x`. */
export function renderLine(line: Line): string {
  let html = "";
  for (const t of line) html += t.type ? `<span class="cl-${t.type}">${escapeHtml(t.text)}</span>` : escapeHtml(t.text);
  return html;
}

/** Tokens for every line of `code`. */
export function tokenize(code: string, lang?: string | Language): Line[] {
  const language = resolve(lang);
  let state: State = null;
  return code.split("\n").map((raw) => {
    const r = language.tokenizeLine(raw.replace(/\r$/, ""), state);
    state = r.state;
    return r.tokens;
  });
}

/**
 * Highlighted HTML for finished code, to put inside `<pre><code class="cl">`. With `lineNumbers` or
 * `highlightLines`, each line is wrapped in `<span class="cl-line" data-line="n">`.
 */
export function highlight(code: string, lang?: string | Language, options?: LineOptions): string {
  const lines = tokenize(code, lang).map(renderLine);
  if (!wantsLines(options)) return lines.join("\n");
  const marked = parseLines(options!.highlightLines);
  return lines.map((html, i) => wrapLine(html, i + 1, !!options!.lineNumbers, marked)).join("\n");
}

export interface StreamUpdate {
  /** Lines finished by this chunk. They never change again. */
  lines: Line[];
  /** The line still being written. It's replaced on every push. */
  tail: Line;
}

export interface Stream {
  /** Adds text and returns only what changed. */
  push(chunk: string): StreamUpdate;
  /** Everything pushed so far. */
  readonly text: string;
}

/**
 * Highlights code as it arrives. Each finished line is tokenized exactly once; only the
 * unfinished last line is tokenized again on each push. Pushing a 500-line reply one token
 * at a time costs about the same as highlighting it once.
 */
export function createStream(lang?: string | Language): Stream {
  const language = resolve(lang);
  let state: State = null;
  let pending = "";
  let text = "";

  return {
    get text() {
      return text;
    },
    push(chunk) {
      text += chunk;
      pending += chunk;
      const lines: Line[] = [];
      let nl: number;
      while ((nl = pending.indexOf("\n")) >= 0) {
        const r = language.tokenizeLine(pending.slice(0, nl).replace(/\r$/, ""), state);
        lines.push(r.tokens);
        state = r.state;
        pending = pending.slice(nl + 1);
      }
      return { lines, tail: language.tokenizeLine(pending.replace(/\r$/, ""), state).tokens };
    },
  };
}

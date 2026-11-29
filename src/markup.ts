import { LineBuilder } from "./engine.js";
import type { Language, State } from "./types.js";

type MarkupState =
  | { m: "comment" }
  | { m: "meta" }
  | { m: "tag"; name: string; closing: boolean; quote?: string; eq?: boolean }
  | { m: "embed"; end: string; lang: Language; inner: State };

const TAG_OPEN = /<(\/?)([A-Za-z][\w:.-]*)/y;
const ENTITY = /&(?:#\d+|#[xX][\da-fA-F]+|\w+);/y;
const TEXT = /[^<&]+/y;
const ATTR = /[^\s=/>"']+/y;
const UNQUOTED = /[^\s>"']+/y;
const SPACE = /\s+/y;

const at = (re: RegExp, line: string, i: number) => {
  re.lastIndex = i;
  return re.exec(line);
};

/** HTML, XML and SVG. `embeds` highlights the inside of tags such as `<script>` and `<style>`. */
export function createMarkup(embeds: Record<string, Language> = {}): Language {
  return {
    tokenizeLine(line, state) {
      const out = new LineBuilder();
      let s = state as MarkupState | null;
      let i = 0;
      let m: RegExpExecArray | null;

      while (i < line.length) {
        if (!s) {
          if (line.startsWith("<!--", i)) {
            const end = line.indexOf("-->", i + 4);
            if (end < 0) {
              out.add("comment", line.slice(i));
              s = { m: "comment" };
              break;
            }
            out.add("comment", line.slice(i, end + 3));
            i = end + 3;
          } else if (line.startsWith("<!", i) || line.startsWith("<?", i)) {
            const end = line.indexOf(">", i);
            if (end < 0) {
              out.add("meta", line.slice(i));
              s = { m: "meta" };
              break;
            }
            out.add("meta", line.slice(i, end + 1));
            i = end + 1;
          } else if ((m = at(TAG_OPEN, line, i))) {
            out.add("punctuation", m[1] ? "</" : "<");
            out.add("tag", m[2]!);
            s = { m: "tag", name: m[2]!.toLowerCase(), closing: !!m[1] };
            i += m[0].length;
          } else if ((m = at(ENTITY, line, i))) {
            out.add("constant", m[0]);
            i += m[0].length;
          } else if ((m = at(TEXT, line, i))) {
            out.add(undefined, m[0]);
            i += m[0].length;
          } else {
            out.add(undefined, line[i]!);
            i++;
          }
          continue;
        }

        if (s.m === "comment" || s.m === "meta") {
          const close = s.m === "comment" ? "-->" : ">";
          const type = s.m === "comment" ? "comment" : "meta";
          const end = line.indexOf(close, i);
          if (end < 0) {
            out.add(type, line.slice(i));
            break;
          }
          out.add(type, line.slice(i, end + close.length));
          i = end + close.length;
          s = null;
          continue;
        }

        if (s.m === "embed") {
          const end = line.toLowerCase().indexOf(s.end, i);
          const part = end < 0 ? line.slice(i) : line.slice(i, end);
          const r = s.lang.tokenizeLine(part, s.inner);
          for (const t of r.tokens) out.add(t.type, t.text);
          if (end < 0) {
            s = { ...s, inner: r.state };
            break;
          }
          s = null;
          i = end;
          continue;
        }

        // Inside a tag: attributes until > or />.
        if (s.quote) {
          const end = line.indexOf(s.quote, i);
          if (end < 0) {
            out.add("string", line.slice(i));
            break;
          }
          out.add("string", line.slice(i, end + 1));
          i = end + 1;
          s = { ...s, quote: undefined, eq: false };
        } else if ((m = at(SPACE, line, i))) {
          out.add(undefined, m[0]);
          i += m[0].length;
        } else if (line.startsWith("/>", i) || line[i] === ">") {
          const end = line[i] === ">" ? 1 : 2;
          out.add("punctuation", line.slice(i, i + end));
          i += end;
          const lang = end === 1 && !s.closing ? embeds[s.name] : undefined;
          s = lang ? { m: "embed", end: `</${s.name}`, lang, inner: null } : null;
        } else if (line[i] === "=") {
          out.add("operator", "=");
          i++;
          s = { ...s, eq: true };
        } else if (line[i] === '"' || line[i] === "'") {
          const q = line[i]!;
          const end = line.indexOf(q, i + 1);
          if (end < 0) {
            out.add("string", line.slice(i));
            s = { ...s, quote: q };
            break;
          }
          out.add("string", line.slice(i, end + 1));
          i = end + 1;
          s = { ...s, eq: false };
        } else if (s.eq && (m = at(UNQUOTED, line, i))) {
          out.add("string", m[0]);
          i += m[0].length;
          s = { ...s, eq: false };
        } else if ((m = at(ATTR, line, i))) {
          out.add("attr", m[0]);
          i += m[0].length;
        } else {
          out.add(undefined, line[i]!);
          i++;
        }
      }
      return { tokens: out.tokens, state: s };
    },
  };
}

/** Unified diffs: added and removed lines. */
export const diff: Language = {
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

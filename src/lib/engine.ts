import type { Language, Line, TokenType } from "./types.js";

/** Collects tokens for one line, merging neighbours of the same type. */
export class LineBuilder {
  readonly tokens: Line = [];
  add(type: TokenType | undefined, text: string): void {
    if (!text) return;
    const last = this.tokens[this.tokens.length - 1];
    if (last && last.type === type) last.text += text;
    else this.tokens.push(type ? { type, text } : { text });
  }
}

export interface StringDef {
  open: string;
  /** Defaults to `open`. */
  close?: string;
  /** Backslash escapes the next character. Default true. */
  escape?: boolean;
  /** The string can continue on the next line. */
  multiline?: boolean;
  /** Default "string". */
  type?: TokenType;
  /**
   * Code inside the string, highlighted as code: `["${", "}"]` for JavaScript template literals,
   * `["{", "}"]` for Python f-strings (where `{{` stays literal), `["\\(", ")"]` for Swift.
   */
  interpolate?: [open: string, close: string];
}

export interface Rule {
  /** Tried at each position before anything else. Lookbehind works, so `(?<=^\s*)@\w+` matches at line start. */
  match: RegExp;
  type: TokenType;
}

/** Everything a typical programming language needs. Word lists are space-separated. */
export interface LanguageDef {
  lineComment?: string[];
  blockComment?: [open: string, close: string][];
  strings?: StringDef[];
  keywords?: string;
  types?: string;
  constants?: string;
  /** Built-in functions and commands. */
  builtins?: string;
  variables?: string;
  caseInsensitive?: boolean;
  rules?: Rule[];
  identifier?: RegExp;
  /** `Capitalised` names are types (classes, structs). */
  classNames?: boolean;
  /** A name followed by `(` is a function. Default true. */
  calls?: boolean;
  /** Colour numbers. Default true. Prose formats like Markdown turn this off. */
  numbers?: boolean;
  /** Colour operators such as `=` and `&&`. Default true. */
  operators?: boolean;
  /** Shell-style heredocs: `<<EOF` … `EOF`, `<<-EOF`, `<<'EOF'`. */
  heredoc?: boolean;
}

/**
 * The state between lines is a small stack, so code inside a string inside code works:
 * `const s = \`Hi ${user.name}\``.
 */
type Frame =
  | { t: "comment"; close: string }
  | { t: "string"; s: Required<Omit<StringDef, "interpolate">> & { interpolate?: [string, string] } }
  | { t: "code"; close: string; open: string; depth: number }
  | { t: "heredoc"; end: string; dash: boolean };

const words = (list: string | undefined, ci: boolean) =>
  new Set((list ?? "").split(/\s+/).filter(Boolean).map((w) => (ci ? w.toLowerCase() : w)));
const sticky = (re: RegExp) => new RegExp(re.source, re.flags.replace(/[gy]/g, "") + "y");

const NUMBER = /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*(?:\.\d[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d+)?)\w*/y;
const IDENT = /[A-Za-z_$][\w$]*/;
const SPACE = /\s+/y;
const OPERATOR = /[+\-*/%=<>!&|^~?:]+/y;
const CALL = /\s*\(/y;
const HEREDOC = /<<(-?)\s*(['"]?)([A-Za-z_]\w*)\2/y;
const PUNCTUATION = "()[]{},;.";
const PAIRS: Record<string, string> = { "}": "{", ")": "(", "]": "[" };

/** Builds a language from keyword lists and comment and string rules. */
export function defineLanguage(def: LanguageDef): Language {
  const ci = def.caseInsensitive ?? false;
  const keywords = words(def.keywords, ci);
  const constants = words(def.constants, ci);
  const types = words(def.types, ci);
  const variables = words(def.variables, ci);
  const builtins = words(def.builtins, ci);
  const rules = (def.rules ?? []).map((r) => ({ match: sticky(r.match), type: r.type }));
  const strings = [...(def.strings ?? [])]
    .sort((a, b) => b.open.length - a.open.length)
    .map((s) => ({ open: s.open, close: s.close ?? s.open, escape: s.escape ?? true, multiline: s.multiline ?? false, type: s.type ?? "string", interpolate: s.interpolate }));
  const ident = sticky(def.identifier ?? IDENT);
  const calls = def.calls ?? true;
  const numbers = def.numbers ?? true;
  const operators = def.operators ?? true;

  function classify(word: string, line: string, end: number): TokenType | undefined {
    const k = ci ? word.toLowerCase() : word;
    if (keywords.has(k)) return "keyword";
    if (constants.has(k)) return "constant";
    if (types.has(k)) return "type";
    if (variables.has(k)) return "variable";
    if (builtins.has(k)) return "function";
    if (calls) {
      CALL.lastIndex = end;
      if (CALL.test(line)) return "function";
    }
    if (def.classNames && /^[A-Z]/.test(word) && /[a-z]/.test(word)) return "type";
    return undefined;
  }

  return {
    tokenizeLine(line, state) {
      const out = new LineBuilder();
      // Frames are never changed once returned, so copy the stack and replace frames, never edit them.
      const stack: Frame[] = state ? [...(state as Frame[])] : [];
      const top = () => stack[stack.length - 1];
      let heredoc: Frame | undefined;
      let i = 0;
      let m: RegExpExecArray | null;

      // Inside a heredoc, each line is text until the terminator line.
      const doc = top();
      if (doc?.t === "heredoc") {
        if ((doc.dash ? line.replace(/^\t+/, "") : line) === doc.end) {
          out.add("meta", line);
          stack.pop();
        } else out.add("string", line);
        return { tokens: out.tokens, state: stack.length ? stack : null };
      }

      scan: while (i < line.length) {
        const f = top();

        if (f?.t === "comment") {
          const end = line.indexOf(f.close, i);
          if (end < 0) {
            out.add("comment", line.slice(i));
            break;
          }
          out.add("comment", line.slice(i, end + f.close.length));
          i = end + f.close.length;
          stack.pop();
          continue;
        }

        if (f?.t === "string") {
          const s = f.s;
          for (let j = i; j < line.length; j++) {
            if (s.interpolate && line.startsWith(s.interpolate[0], j)) {
              // `{{` is a literal brace in f-strings and C# interpolated strings.
              if (s.interpolate[0] === "{" && line[j + 1] === "{") {
                j++;
                continue;
              }
              out.add(s.type, line.slice(i, j));
              out.add("punctuation", s.interpolate[0]);
              i = j + s.interpolate[0].length;
              const close = s.interpolate[1];
              stack.push({ t: "code", close, open: PAIRS[close] ?? "", depth: 0 });
              continue scan;
            }
            if (s.escape && line[j] === "\\") {
              j++;
              continue;
            }
            if (line.startsWith(s.close, j)) {
              out.add(s.type, line.slice(i, j + s.close.length));
              i = j + s.close.length;
              stack.pop();
              continue scan;
            }
          }
          out.add(s.type, line.slice(i));
          break;
        }

        // Code: at the top level, or inside an interpolation.
        if (f?.t === "code") {
          if (f.depth === 0 && line.startsWith(f.close, i)) {
            out.add("punctuation", f.close);
            i += f.close.length;
            stack.pop();
            continue;
          }
          const ch = line[i];
          if (ch === f.open || (f.depth > 0 && ch === f.close)) {
            stack[stack.length - 1] = { ...f, depth: f.depth + (ch === f.open ? 1 : -1) };
            out.add("punctuation", ch);
            i++;
            continue;
          }
        }

        for (const r of rules) {
          r.match.lastIndex = i;
          const hit = r.match.exec(line);
          if (hit && hit[0]) {
            out.add(r.type, hit[0]);
            i += hit[0].length;
            continue scan;
          }
        }
        // Block comments first, so an opener like Lua's `--[[` wins over the `--` line comment.
        for (const [o, c] of def.blockComment ?? []) {
          if (!line.startsWith(o, i)) continue;
          out.add("comment", o);
          i += o.length;
          stack.push({ t: "comment", close: c });
          continue scan;
        }
        for (const p of def.lineComment ?? []) {
          if (line.startsWith(p, i)) {
            out.add("comment", line.slice(i));
            break scan;
          }
        }
        for (const s of strings) {
          if (!line.startsWith(s.open, i)) continue;
          out.add(s.type, s.open);
          i += s.open.length;
          stack.push({ t: "string", s });
          continue scan;
        }
        if (def.heredoc && (m = (HEREDOC.lastIndex = i, HEREDOC.exec(line)))) {
          out.add("operator", `<<${m[1]}`);
          out.add("meta", m[0].slice(2 + m[1]!.length));
          heredoc = { t: "heredoc", end: m[3]!, dash: !!m[1] };
          i += m[0].length;
          continue;
        }

        NUMBER.lastIndex = i;
        if (numbers && (m = NUMBER.exec(line))) {
          out.add("number", m[0]);
          i += m[0].length;
          continue;
        }
        ident.lastIndex = i;
        if ((m = ident.exec(line)) && m[0]) {
          out.add(classify(m[0], line, i + m[0].length), m[0]);
          i += m[0].length;
          continue;
        }
        SPACE.lastIndex = i;
        if ((m = SPACE.exec(line))) {
          out.add(undefined, m[0]);
          i += m[0].length;
          continue;
        }
        OPERATOR.lastIndex = i;
        if ((m = OPERATOR.exec(line))) {
          out.add(operators ? "operator" : undefined, m[0]);
          i += m[0].length;
          continue;
        }
        const ch = line[i]!;
        out.add(PUNCTUATION.includes(ch) ? "punctuation" : undefined, ch);
        i++;
      }

      // A string that can't span lines ends with the line, along with anything opened inside it.
      const cut = stack.findIndex((fr) => fr.t === "string" && !fr.s.multiline);
      if (cut >= 0) stack.length = cut;
      if (heredoc) stack.push(heredoc);
      return { tokens: out.tokens, state: stack.length ? stack : null };
    },
  };
}

/** No highlighting: each line is one plain token. */
export const plain: Language = {
  tokenizeLine: (line) => ({ tokens: line ? [{ text: line }] : [], state: null }),
};


import type { Language, Line, State, TokenType } from "./types.js";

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
}

interface Open {
  close: string;
  type: TokenType;
  escape: boolean;
}

const words = (list: string | undefined, ci: boolean) =>
  new Set((list ?? "").split(/\s+/).filter(Boolean).map((w) => (ci ? w.toLowerCase() : w)));
const sticky = (re: RegExp) => new RegExp(re.source, re.flags.replace(/[gy]/g, "") + "y");

const NUMBER = /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*(?:\.\d[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d+)?)\w*/y;
const IDENT = /[A-Za-z_$][\w$]*/;
const SPACE = /\s+/y;
const OPERATOR = /[+\-*/%=<>!&|^~?:]+/y;
const CALL = /\s*\(/y;
const PUNCTUATION = "()[]{},;.";

/** Index just past `close`, skipping escaped characters, or -1 if it isn't on this line. */
function findClose(line: string, from: number, close: string, escape: boolean): number {
  for (let j = from; j < line.length; j++) {
    if (escape && line[j] === "\\") {
      j++;
      continue;
    }
    if (line.startsWith(close, j)) return j + close.length;
  }
  return -1;
}

/** Builds a language from keyword lists and comment and string rules. */
export function defineLanguage(def: LanguageDef): Language {
  const ci = def.caseInsensitive ?? false;
  const keywords = words(def.keywords, ci);
  const constants = words(def.constants, ci);
  const types = words(def.types, ci);
  const variables = words(def.variables, ci);
  const builtins = words(def.builtins, ci);
  const rules = (def.rules ?? []).map((r) => ({ match: sticky(r.match), type: r.type }));
  const strings = [...(def.strings ?? [])].sort((a, b) => b.open.length - a.open.length);
  const ident = sticky(def.identifier ?? IDENT);
  const calls = def.calls ?? true;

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
      let open = state as Open | null;
      let i = 0;

      if (open) {
        const end = findClose(line, 0, open.close, open.escape);
        if (end < 0) {
          out.add(open.type, line);
          return { tokens: out.tokens, state: open };
        }
        out.add(open.type, line.slice(0, end));
        i = end;
        open = null;
      }

      scan: while (i < line.length) {
        for (const r of rules) {
          r.match.lastIndex = i;
          const m = r.match.exec(line);
          if (m && m[0]) {
            out.add(r.type, m[0]);
            i += m[0].length;
            continue scan;
          }
        }
        // Block comments first, so an opener like Lua's `--[[` wins over the `--` line comment.
        for (const [o, c] of def.blockComment ?? []) {
          if (!line.startsWith(o, i)) continue;
          const end = line.indexOf(c, i + o.length);
          if (end < 0) {
            out.add("comment", line.slice(i));
            open = { close: c, type: "comment", escape: false };
            break scan;
          }
          out.add("comment", line.slice(i, end + c.length));
          i = end + c.length;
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
          const type = s.type ?? "string";
          const close = s.close ?? s.open;
          const escape = s.escape ?? true;
          const end = findClose(line, i + s.open.length, close, escape);
          if (end < 0) {
            out.add(type, line.slice(i));
            if (s.multiline) open = { close, type, escape };
            break scan;
          }
          out.add(type, line.slice(i, end));
          i = end;
          continue scan;
        }

        let m: RegExpExecArray | null;
        NUMBER.lastIndex = i;
        if ((m = NUMBER.exec(line))) {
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
          out.add("operator", m[0]);
          i += m[0].length;
          continue;
        }
        const ch = line[i]!;
        out.add(PUNCTUATION.includes(ch) ? "punctuation" : undefined, ch);
        i++;
      }
      return { tokens: out.tokens, state: open };
    },
  };
}

/** No highlighting: each line is one plain token. */
export const plain: Language = {
  tokenizeLine: (line) => ({ tokens: line ? [{ text: line }] : [], state: null }),
};

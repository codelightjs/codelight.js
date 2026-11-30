import type { Line } from "./types.js";

export interface LineOptions {
  /** Show a number before each line. Numbers aren't part of the text, so copying code leaves them out. */
  lineNumbers?: boolean;
  /** Lines to highlight, counting from 1: `"3"`, `"1,4-6"`, `5` or `[1, 4, 5, 6]`. */
  highlightLines?: string | number | number[];
}

/** `"1,4-6"` → {1, 4, 5, 6}. Ignores anything that isn't a number or a range. */
export function parseLines(spec: LineOptions["highlightLines"]): Set<number> {
  const out = new Set<number>();
  if (spec == null) return out;
  if (typeof spec === "number") return out.add(spec);
  if (Array.isArray(spec)) return new Set(spec);
  for (const part of spec.split(/[\s,]+/)) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part);
    if (!m) continue;
    const from = Number(m[1]);
    const to = Number(m[2] ?? m[1]);
    for (let n = Math.min(from, to); n <= Math.max(from, to) && n - from < 100_000; n++) out.add(n);
  }
  return out;
}

/** True when the options need each line in its own element. */
export const wantsLines = (o: LineOptions | undefined): boolean => !!o && (!!o.lineNumbers || o.highlightLines != null);

/** The class names and data attribute for line `n`. */
export function lineClass(n: number, numbers: boolean, marked: Set<number>): string {
  return "cl-line" + (numbers ? " cl-ln" : "") + (marked.has(n) ? " cl-mark" : "");
}

/** One line wrapped in its line element, as HTML. */
export function wrapLine(html: string, n: number, numbers: boolean, marked: Set<number>): string {
  return `<span class="${lineClass(n, numbers, marked)}" data-line="${n}">${html}</span>`;
}

export type { Line };

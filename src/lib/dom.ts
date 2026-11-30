import { lineClass, parseLines, type LineOptions } from "./lines.js";
import { createStream, renderLine, type Stream } from "./stream.js";

export interface CodeView {
  /** Appends text. Finished lines are added once; only the last line is updated. */
  write(chunk: string): void;
  /**
   * Shows `text`. If it starts with what's already shown, only the new part is written,
   * so you can pass the whole text on every update, as React and most app state do.
   */
  set(text: string): void;
  /** Clears the code, optionally switching language. */
  reset(lang?: string): void;
  readonly text: string;
  readonly lang: string | undefined;
}

export interface MountOptions extends LineOptions {
  lang?: string;
}

/**
 * Shows highlighted code in an element (usually a `<code>` inside a `<pre>`) and keeps it up to date
 * as text arrives. Finished lines are never touched again, so there's no flicker, text selection keeps
 * working while it changes, and the cost doesn't grow with the length of the code.
 */
export function mount(target: Element, options: MountOptions = {}): CodeView {
  const doc = target.ownerDocument;
  const numbers = !!options.lineNumbers;
  const marked = parseLines(options.highlightLines);
  let lang = options.lang;
  let stream: Stream;
  let tail: HTMLElement;
  let done = 0; // finished lines shown so far

  const number = (el: HTMLElement, n: number) => {
    el.className = lineClass(n, numbers, marked);
    if (numbers || marked.size) el.setAttribute("data-line", String(n));
  };
  const start = () => {
    stream = createStream(lang);
    done = 0;
    tail = doc.createElement("span");
    number(tail, 1);
    target.replaceChildren(tail);
  };

  target.classList.add("cl");
  start();

  const view: CodeView = {
    get text() {
      return stream.text;
    },
    get lang() {
      return lang;
    },
    write(chunk) {
      if (!chunk) return;
      const { lines, tail: last } = stream.push(chunk);
      if (lines.length) {
        const finished = doc.createDocumentFragment();
        for (const line of lines) {
          const el = doc.createElement("span");
          number(el, ++done);
          el.innerHTML = renderLine(line);
          finished.append(el, "\n");
        }
        target.insertBefore(finished, tail);
        number(tail, done + 1);
      }
      tail.innerHTML = renderLine(last);
    },
    set(text) {
      const shown = stream.text;
      if (text === shown) return;
      if (text.startsWith(shown)) return view.write(text.slice(shown.length));
      start();
      view.write(text);
    },
    reset(next) {
      if (next !== undefined) lang = next;
      start();
    },
  };
  return view;
}

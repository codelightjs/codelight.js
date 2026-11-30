import { detectLanguage } from "./detector.js";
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
  /** Clears the code, optionally switching language (`"auto"` to detect it again). */
  reset(lang?: string): void;
  readonly text: string;
  /** The language in use. With `lang: "auto"`, it's `"plaintext"` until the language is detected. */
  readonly lang: string | undefined;
}

export interface MountOptions extends LineOptions {
  /** Language name or alias, or `"auto"` to detect it from the first few lines. */
  lang?: string;
}

/** With `lang: "auto"`, detection stops at this point and keeps whatever it found (maybe plain text). */
const AUTO_MAX_LINES = 20;
const AUTO_MAX_CHARS = 2000;

/**
 * Shows highlighted code in an element (usually a `<code>` inside a `<pre>`) and keeps it up to date
 * as text arrives. Finished lines are never touched again, so there's no flicker, text selection keeps
 * working while it changes, and the cost doesn't grow with the length of the code.
 *
 * With `lang: "auto"`, the code shows as plain text until the language is clear from the finished
 * lines, then it's redrawn once in that language. After that it works as usual.
 */
export function mount(target: Element, options: MountOptions = {}): CodeView {
  const doc = target.ownerDocument;
  const numbers = !!options.lineNumbers;
  const marked = parseLines(options.highlightLines);
  let requested: string | undefined; // the lang asked for, maybe "auto"
  let auto = false; // still looking for the language
  let lang: string | undefined;
  let stream: Stream;
  let tail: HTMLElement;
  let done = 0; // finished lines shown so far

  const number = (el: HTMLElement, n: number) => {
    el.className = lineClass(n, numbers, marked);
    if (numbers || marked.size) el.setAttribute("data-line", String(n));
  };
  const start = () => {
    // Mark it as handled, so highlightAll() (even one waiting for the page to load) leaves it alone.
    target.setAttribute("data-cl", lang ?? "");
    stream = createStream(lang);
    done = 0;
    tail = doc.createElement("span");
    number(tail, 1);
    target.replaceChildren(tail);
  };
  const choose = (next: string | undefined) => {
    requested = next;
    auto = next?.trim().toLowerCase() === "auto";
    lang = auto ? "plaintext" : next;
    start();
  };

  /** With "auto": once a line is finished, look again. Switch language at most once. */
  const detect = () => {
    const text = stream.text;
    const lines = done;
    const found = detectLanguage(text).lang;
    if (found === "plaintext" && lines < AUTO_MAX_LINES && text.length < AUTO_MAX_CHARS) return;
    auto = false;
    if (found === "plaintext") return;
    lang = found;
    start();
    view.write(text);
  };

  target.classList.add("cl");
  choose(options.lang);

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
      if (auto && lines.length) detect();
    },
    set(text) {
      const shown = stream.text;
      if (text === shown) return;
      if (text.startsWith(shown)) return view.write(text.slice(shown.length));
      choose(requested); // start again, detecting again with "auto"
      view.write(text);
    },
    reset(next) {
      choose(next === undefined ? requested : next);
    },
  };
  return view;
}

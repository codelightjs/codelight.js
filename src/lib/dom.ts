import { createStream, renderLine, type Stream } from "./stream.js";

export interface CodeView {
  /** Appends text. Finished lines are added once; only the last line is redrawn. */
  write(chunk: string): void;
  /**
   * Shows `text`. If it starts with what's already shown, only the new part is written,
   * so you can pass the whole reply on every update, as React and most chat state do.
   */
  set(text: string): void;
  /** Clears the code, optionally switching language. */
  reset(lang?: string): void;
  readonly text: string;
  readonly lang: string | undefined;
}

/**
 * Streams highlighted code into an element, usually a `<code>` inside a `<pre>`.
 * Lines that are finished are never touched again, so there's no flicker, text selection
 * keeps working while the reply streams in, and the cost doesn't grow with the length of the code.
 */
export function mount(target: Element, options: { lang?: string } = {}): CodeView {
  const doc = target.ownerDocument;
  let lang = options.lang;
  let stream: Stream;
  let tail: HTMLElement;

  const lineElement = () => {
    const el = doc.createElement("span");
    el.className = "cl-line";
    return el;
  };
  const start = () => {
    stream = createStream(lang);
    tail = lineElement();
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
        const done = doc.createDocumentFragment();
        for (const line of lines) {
          const el = lineElement();
          el.innerHTML = renderLine(line);
          done.append(el, "\n");
        }
        target.insertBefore(done, tail);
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

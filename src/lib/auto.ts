import { addCopyButton } from "./copy.js";
import type { LineOptions } from "./lines.js";
import { highlight } from "./stream.js";

export interface HighlightOptions extends LineOptions {
  /** Add a Copy button to each `<pre>`. */
  copyButton?: boolean;
}

// `language-xxx` is the class Markdown renderers put on fenced code (CommonMark, marked, markdown-it, remark).
const MARKDOWN_CLASS = /(?:^|\s)language-(\S+)/;

/** An attribute on the code element or its `<pre>`. */
const attr = (code: Element, name: string) => code.getAttribute(name) ?? code.parentElement?.getAttribute(name) ?? null;

/** `data-lang` on the code or its `<pre>`, or the Markdown `language-xxx` class. */
function languageOf(code: Element): string {
  return attr(code, "data-lang") ?? MARKDOWN_CLASS.exec(code.className)?.[1] ?? "";
}

/**
 * Highlights a finished code element in place from its text. The language comes from `data-lang`
 * or a `language-xxx` class unless you pass one. `data-line-numbers` and `data-highlight-lines="2,4-6"`
 * on the code or its `<pre>` work like the options. Marks the element with `data-cl` so it isn't done twice.
 */
export function highlightElement(code: Element, lang: string = languageOf(code), options: HighlightOptions = {}): void {
  const lineNumbers = options.lineNumbers ?? attr(code, "data-line-numbers") != null;
  const highlightLines = options.highlightLines ?? attr(code, "data-highlight-lines") ?? undefined;
  code.innerHTML = highlight(code.textContent ?? "", lang, { lineNumbers, highlightLines });
  code.classList.add("cl");
  code.setAttribute("data-cl", lang);
  if (options.copyButton) addCopyButton(code);
}

/**
 * Highlights every `<pre><code>` inside `root` (the whole page by default) that hasn't been
 * highlighted yet. For code that's already on the page; use `mount` for code that's still changing.
 * If the page is still loading, it waits for it. Options can come first: `highlightAll({ lineNumbers: true })`.
 */
export function highlightAll(root?: ParentNode | HighlightOptions, options?: HighlightOptions): void;
export function highlightAll(rootOrOptions?: ParentNode | HighlightOptions, maybeOptions: HighlightOptions = {}): void {
  const isRoot = !!rootOrOptions && typeof (rootOrOptions as ParentNode).querySelectorAll === "function";
  const root = isRoot ? (rootOrOptions as ParentNode) : undefined;
  const options = isRoot ? maybeOptions : { ...(rootOrOptions as HighlightOptions | undefined), ...maybeOptions };
  if (!root && typeof document === "undefined") return;
  const run = () => {
    for (const code of (root ?? document).querySelectorAll("pre > code:not([data-cl])")) highlightElement(code, undefined, options);
  };
  if (!root && document.readyState === "loading") document.addEventListener("DOMContentLoaded", run, { once: true });
  else run();
}

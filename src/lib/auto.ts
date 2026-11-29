import { highlight } from "./stream.js";

// `language-xxx` is the class Markdown renderers put on fenced code (CommonMark, marked, markdown-it, remark).
const MARKDOWN_CLASS = /(?:^|\s)language-(\S+)/;

/** `data-lang` on the code or its `<pre>`, or the Markdown `language-xxx` class. */
function languageOf(code: Element): string {
  return (
    code.getAttribute("data-lang") ??
    code.parentElement?.getAttribute("data-lang") ??
    MARKDOWN_CLASS.exec(code.className)?.[1] ??
    ""
  );
}

/**
 * Highlights a finished code element in place from its text. The language comes from `data-lang`
 * or a `language-xxx` class unless you pass one. Marks the element with `data-cl` so it isn't done twice.
 */
export function highlightElement(code: Element, lang: string = languageOf(code)): void {
  code.innerHTML = highlight(code.textContent ?? "", lang);
  code.classList.add("cl");
  code.setAttribute("data-cl", lang);
}

/**
 * Highlights every `<pre><code>` inside `root` (the whole page by default) that hasn't been
 * highlighted yet. For code that's already on the page; use `mount` for code that's streaming in.
 * If the page is still loading, it waits for it.
 */
export function highlightAll(root?: ParentNode): void {
  if (!root && typeof document === "undefined") return;
  const run = () => {
    for (const code of (root ?? document).querySelectorAll("pre > code:not([data-cl])")) highlightElement(code);
  };
  if (!root && document.readyState === "loading") document.addEventListener("DOMContentLoaded", run, { once: true });
  else run();
}

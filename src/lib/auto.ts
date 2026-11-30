import { addCopyButton } from "./copy.js";
import type { LineOptions } from "./lines.js";
import { highlight } from "./stream.js";

export interface LightUpOptions extends LineOptions {
  /** Add a Copy button to each `<pre>`. */
  copyButton?: boolean;
  /** Use this language instead of the one named on the element. */
  lang?: string;
}

/** @deprecated Renamed to {@link LightUpOptions}. */
export type HighlightOptions = LightUpOptions;

// `language-xxx` is the class Markdown renderers put on fenced code (CommonMark, marked, markdown-it, remark).
const MARKDOWN_CLASS = /(?:^|\s)language-(\S+)/;

/** An attribute on the code element or its `<pre>`. */
const attr = (code: Element, name: string) => code.getAttribute(name) ?? code.parentElement?.getAttribute(name) ?? null;

/** `data-lang` on the code or its `<pre>`, or the Markdown `language-xxx` class. */
const languageOf = (code: Element): string => attr(code, "data-lang") ?? MARKDOWN_CLASS.exec(code.className)?.[1] ?? "";

/** Highlights one code element in place, from its text. */
function lightBlock(code: Element, options: LightUpOptions): void {
  const lang = options.lang ?? languageOf(code);
  const lineNumbers = options.lineNumbers ?? attr(code, "data-line-numbers") != null;
  const highlightLines = options.highlightLines ?? attr(code, "data-highlight-lines") ?? undefined;
  code.innerHTML = highlight(code.textContent ?? "", lang, { lineNumbers, highlightLines });
  code.classList.add("cl");
  code.setAttribute("data-cl", lang);
  if (options.copyButton) addCopyButton(code);
}

const isNode = (x: unknown): x is ParentNode => !!x && typeof (x as ParentNode).querySelectorAll === "function";

/**
 * Highlights finished code on the page.
 *
 * - `lightUp()`: every `<pre><code>` on the page that isn't highlighted yet. Waits for the page to load if needed.
 * - `lightUp(element)`: the code blocks inside `element`, or `element` itself if it's a `<code>`.
 * - Options go last, or first on their own: `lightUp({ lineNumbers: true, copyButton: true })`.
 *
 * The language comes from `data-lang` or a `language-xxx` class unless `options.lang` is given.
 * `data-line-numbers` and `data-highlight-lines="2,4-6"` on the code or its `<pre>` work like the options.
 * Highlighted blocks get the `cl` class and `data-cl`, so calling it again skips them.
 */
export function lightUp(target?: ParentNode | Element | LightUpOptions, options?: LightUpOptions): void;
export function lightUp(target?: ParentNode | Element | LightUpOptions, maybeOptions: LightUpOptions = {}): void {
  const root = isNode(target) ? target : undefined;
  const options = root ? maybeOptions : { ...(target as LightUpOptions | undefined), ...maybeOptions };

  // One <code> element: always (re)highlight it.
  if (root && (root as Element).tagName === "CODE") return lightBlock(root as Element, options);

  if (!root && typeof document === "undefined") return;
  const run = () => {
    for (const code of (root ?? document).querySelectorAll("pre > code:not([data-cl])")) lightBlock(code, options);
  };
  if (!root && document.readyState === "loading") document.addEventListener("DOMContentLoaded", run, { once: true });
  else run();
}

/** @deprecated Use {@link lightUp}: `lightUp()` or `lightUp(root, options)`. Kept so 1.x code keeps working. */
export function highlightAll(root?: ParentNode | LightUpOptions, options?: LightUpOptions): void {
  lightUp(root, options);
}

/** @deprecated Use {@link lightUp}: `lightUp(code, { lang, ...options })`. Kept so 1.x code keeps working. */
export function highlightElement(code: Element, lang?: string, options: LightUpOptions = {}): void {
  lightBlock(code, lang === undefined ? options : { ...options, lang });
}

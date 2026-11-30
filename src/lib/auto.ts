import { addCopyButton } from "./copy.js";
import { detectLanguage } from "./detector.js";
import type { LineOptions } from "./lines.js";
import { highlight } from "./stream.js";

export interface LightUpOptions extends LineOptions {
  /** Add a Copy button to each `<pre>`. */
  copyButton?: boolean;
  /** Use this language instead of the one named on the element. `"auto"` detects it. */
  lang?: string;
  /**
   * Detect the language of blocks that don't name one. On by default. Blocks it isn't sure about stay
   * plain text. Set to `false` to show every unlabelled block as plain text, as before 1.6.
   */
  detect?: boolean;
}

/** The same as {@link LightUpOptions}, under the name used before 1.5. */
export type HighlightOptions = LightUpOptions;

// `language-xxx` is the class Markdown renderers put on fenced code (CommonMark, marked, markdown-it, remark).
// `lang-xxx` is the short form some pages use.
const LANGUAGE_CLASS = /(?:^|\s)lang(?:uage)?-(\S+)/;
// The usual ways to say "leave this block alone".
const SKIP = /(?:^|\s)(?:no-?highlight|lang(?:uage)?-none)(?:\s|$)/;

/** An attribute on the code element or its `<pre>`. */
const attr = (code: Element, name: string) => code.getAttribute(name) ?? code.parentElement?.getAttribute(name) ?? null;

/** `data-lang` on the code or its `<pre>`, or a `language-xxx` / `lang-xxx` class on the code or its `<pre>`. */
const languageOf = (code: Element): string => attr(code, "data-lang") ?? LANGUAGE_CLASS.exec(code.className)?.[1] ?? LANGUAGE_CLASS.exec(code.parentElement?.className ?? "")?.[1] ?? "";

/** True for blocks marked `nohighlight`, `no-highlight`, `language-none` or `lang-none` (on the code or its `<pre>`). */
const skipped = (code: Element): boolean => SKIP.test(code.className) || SKIP.test(code.parentElement?.className ?? "");

/** Highlights one code element in place, from its text. */
function lightBlock(code: Element, options: LightUpOptions): void {
  if (skipped(code)) return;
  const text = code.textContent ?? "";
  let lang = options.lang ?? languageOf(code);
  if (lang.toLowerCase() === "auto" || (!lang && options.detect !== false)) {
    lang = detectLanguage(text).lang;
    if (lang === "plaintext") lang = "";
  }
  const lineNumbers = options.lineNumbers ?? attr(code, "data-line-numbers") != null;
  const highlightLines = options.highlightLines ?? attr(code, "data-highlight-lines") ?? undefined;
  code.innerHTML = highlight(text, lang, { lineNumbers, highlightLines });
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
 * The language comes from `data-lang` or a `language-xxx` (or `lang-xxx`) class unless `options.lang` is given.
 * With the detection add-on (`codelight.js/detect`), blocks that name no language are detected.
 * Blocks marked `nohighlight`, `no-highlight` or `language-none` are left alone.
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

/**
 * The standard name used by highlight.js and Prism, kept permanently so code written for them works here.
 * The same as {@link lightUp}: `lightUp()` or `lightUp(root, options)`.
 */
export function highlightAll(root?: ParentNode | LightUpOptions, options?: LightUpOptions): void {
  lightUp(root, options);
}

/**
 * The standard name used by highlight.js and Prism, kept permanently so code written for them works here.
 * The same as {@link lightUp}: `lightUp(code, { lang, ...options })`.
 */
export function highlightElement(code: Element, lang?: string, options: LightUpOptions = {}): void {
  lightBlock(code, lang === undefined ? options : { ...options, lang });
}

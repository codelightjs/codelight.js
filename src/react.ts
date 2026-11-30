import { createElement, useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactElement } from "react";
import { copyText } from "./lib/copy.js";
import { mount, type CodeView } from "./lib/dom.js";
import type { LineOptions } from "./lib/lines.js";
import { highlight } from "./lib/stream.js";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface CodeLightProps extends Omit<HTMLAttributes<HTMLPreElement>, "children">, LineOptions {
  /** The code so far. Pass the whole thing on every update; only the new part is highlighted. */
  code: string;
  /** Language name or alias: `ts`, `python`, `sh`… Unknown names show plain text. */
  lang?: string;
  /** Show a Copy button. */
  copyButton?: boolean;
}

/**
 * Highlighted code that can grow while it's being written. Finished lines are never re-rendered,
 * so long code doesn't flicker or slow down. Renders highlighted HTML on the server too.
 */
export function CodeLight({ code, lang, lineNumbers, highlightLines, copyButton, className, ...rest }: CodeLightProps): ReactElement {
  const ref = useRef<HTMLElement>(null);
  const view = useRef<CodeView | null>(null);
  const [copied, setCopied] = useState(false);
  // Server and first render: plain highlighted HTML. After that the DOM is updated directly,
  // and React never touches it again because this object doesn't change.
  const [initial] = useState(() => ({ __html: highlight(code, lang, { lineNumbers, highlightLines }) }));
  const lines = `${!!lineNumbers}|${String(highlightLines ?? "")}`;

  useIsomorphicLayoutEffect(() => {
    const v = mount(ref.current!, { lang, lineNumbers, highlightLines });
    v.set(code);
    view.current = v;
    return () => {
      view.current = null;
    };
  }, [lang, lines]);

  useIsomorphicLayoutEffect(() => {
    view.current?.set(code);
  }, [code]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  const classes = [className, copyButton ? "cl-has-copy" : ""].filter(Boolean).join(" ") || undefined;
  return createElement(
    "pre",
    { ...rest, className: classes, "data-lang": lang },
    // `<pre><code class="cl">`, the same markup highlightAll() produces.
    createElement("code", { ref, className: "cl", dangerouslySetInnerHTML: initial }),
    copyButton
      ? createElement(
          "button",
          { type: "button", className: "cl-copy", "aria-label": "Copy code", onClick: () => void copyText(code).then(() => setCopied(true)) },
          copied ? "Copied" : "Copy",
        )
      : null,
  );
}

import { createElement, useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactElement } from "react";
import { mount, type CodeView } from "./lib/dom.js";
import { highlight } from "./lib/stream.js";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface CodeLightProps extends Omit<HTMLAttributes<HTMLPreElement>, "children"> {
  /** The code so far. Pass the whole thing on every update; only the new part is highlighted. */
  code: string;
  /** Language name or alias: `ts`, `python`, `sh`… Unknown names show plain text. */
  lang?: string;
}

/**
 * Highlighted code that can grow while it streams in. Finished lines are never re-rendered,
 * so long AI replies don't flicker or slow down. Renders highlighted HTML on the server too.
 */
export function CodeLight({ code, lang, className, ...rest }: CodeLightProps): ReactElement {
  const ref = useRef<HTMLElement>(null);
  const view = useRef<CodeView | null>(null);
  // Server and first render: plain highlighted HTML. After that the DOM is updated directly,
  // and React never touches it again because this object doesn't change.
  const [initial] = useState(() => ({ __html: highlight(code, lang) }));

  useIsomorphicLayoutEffect(() => {
    const v = mount(ref.current!, { lang });
    v.set(code);
    view.current = v;
    return () => {
      view.current = null;
    };
  }, [lang]);

  useIsomorphicLayoutEffect(() => {
    view.current?.set(code);
  }, [code]);

  return createElement(
    "pre",
    { ...rest, className, "data-lang": lang },
    // `<pre><code class="cl">`, the same markup highlightAll() produces.
    createElement("code", { ref, className: "cl", dangerouslySetInnerHTML: initial }),
  );
}

// The highlighters being compared, each doing its usual job. Bundled for the browser by tools/bench/run.mjs.
import hljs from "highlight.js/lib/core";
import hljsTypescript from "highlight.js/lib/languages/typescript";
import Prism from "prismjs";
import "prismjs/components/prism-typescript";
import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import shikiTypescript from "@shikijs/langs/typescript";
import shikiTheme from "@shikijs/themes/github-dark";
import { ShikiStreamTokenizer } from "@shikijs/stream";
import { highlight, mount } from "../../src/codelight";

hljs.registerLanguage("typescript", hljsTypescript);

export interface Runner {
  name: string;
  /** Show `chunks` arriving one at a time in `host`, updating the page after each. */
  stream(host: HTMLElement, chunks: string[], tick?: () => void): Promise<void>;
  /** Highlight finished code once. */
  once(host: HTMLElement, code: string): Promise<void>;
}

/** Make the browser lay out the page now, as it would before showing the next frame. */
const layout = (el: HTMLElement) => void el.offsetHeight;

/** The usual way to update highlighted code: highlight everything again and replace the HTML. */
function rehighlight(name: string, toHtml: (code: string) => string): Runner {
  return {
    name,
    async stream(host, chunks, tick) {
      const code = host.appendChild(document.createElement("code"));
      let soFar = "";
      for (const chunk of chunks) {
        soFar += chunk;
        code.innerHTML = toHtml(soFar);
        layout(host);
        tick?.();
      }
    },
    async once(host, src) {
      host.innerHTML = `<code>${toHtml(src)}</code>`;
      layout(host);
    },
  };
}

export async function createRunners(): Promise<Runner[]> {
  const shiki: HighlighterCore = await createHighlighterCore({
    themes: [shikiTheme],
    langs: [shikiTypescript],
    engine: createJavaScriptRegexEngine(),
  });
  const shikiHtml = (code: string) => shiki.codeToHtml(code, { lang: "typescript", theme: "github-dark" });

  return [
    {
      name: "codelight.js",
      async stream(host, chunks, tick) {
        const view = mount(host.appendChild(document.createElement("code")), { lang: "ts" });
        for (const chunk of chunks) {
          view.write(chunk);
          layout(host);
          tick?.();
        }
      },
      async once(host, src) {
        host.innerHTML = `<code class="cl">${highlight(src, "ts")}</code>`;
        layout(host);
      },
    },
    rehighlight("codelight.js, re-highlighting everything", (c) => highlight(c, "ts")),
    rehighlight("highlight.js", (c) => hljs.highlight(c, { language: "typescript" }).value),
    rehighlight("Prism", (c) => Prism.highlight(c, Prism.languages.typescript!, "typescript")),
    rehighlight("Shiki", shikiHtml),
    {
      // Shiki's own streaming package: stable tokens are final, unstable ones may be taken back.
      name: "Shiki + @shikijs/stream",
      async stream(host, chunks, tick) {
        const code = host.appendChild(document.createElement("code"));
        const spans: HTMLElement[] = [];
        const tokenizer = new ShikiStreamTokenizer({ highlighter: shiki, lang: "typescript", theme: "github-dark" });
        const add = (t: { content: string; color?: string }) => {
          const span = document.createElement("span");
          span.textContent = t.content;
          if (t.color) span.style.color = t.color;
          code.appendChild(span);
          spans.push(span);
        };
        for (const chunk of chunks) {
          const { recall, stable, unstable } = await tokenizer.enqueue(chunk);
          for (let i = 0; i < recall; i++) spans.pop()?.remove();
          stable.forEach(add);
          unstable.forEach(add);
          layout(host);
          tick?.();
        }
      },
      async once(host, src) {
        host.innerHTML = shikiHtml(src);
        layout(host);
      },
    },
  ];
}

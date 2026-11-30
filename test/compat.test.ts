// @vitest-environment happy-dom
// Pages written for highlight.js or Prism work unchanged.
import { describe, expect, it } from "vitest";
import { highlightAll, highlightElement, lightUp } from "../src/codelight";

describe("markup from highlight.js and Prism pages", () => {
  it("accepts lang-xxx as well as language-xxx, on the code or its <pre>", () => {
    document.body.innerHTML = `
      <pre><code class="lang-js">let a</code></pre>
      <pre class="language-python"><code>x = None</code></pre>
      <pre class="lang-sql"><code>SELECT 1</code></pre>`;
    lightUp();
    expect([...document.querySelectorAll("code")].map((c) => c.getAttribute("data-cl"))).toEqual(["js", "python", "sql"]);
    expect(document.querySelector(".cl-keyword")?.textContent).toBe("let");
  });

  it("leaves nohighlight, no-highlight, language-none and lang-none blocks alone", () => {
    document.body.innerHTML = `
      <pre><code class="nohighlight">let a</code></pre>
      <pre><code class="no-highlight">let b</code></pre>
      <pre><code class="language-none">let c</code></pre>
      <pre class="lang-none"><code>let d</code></pre>
      <pre><code class="language-js">let e</code></pre>`;
    lightUp();
    const codes = [...document.querySelectorAll("code")];
    expect(codes.slice(0, 4).every((c) => !c.hasAttribute("data-cl") && !c.querySelector("span"))).toBe(true);
    expect(codes[4]!.getAttribute("data-cl")).toBe("js");
  });

  it("an opted-out block stays alone even when targeted directly", () => {
    document.body.innerHTML = `<pre><code class="nohighlight">let a</code></pre>`;
    const code = document.querySelector("code")!;
    lightUp(code, { lang: "js" });
    highlightElement(code, "js");
    expect(code.querySelector("span")).toBeNull();
  });

  it("a page that calls highlightAll() the highlight.js way just works", () => {
    document.body.innerHTML = `<pre><code class="language-css">p { color: red }</code></pre>`;
    highlightAll();
    expect(document.querySelector(".cl-property")?.textContent).toBe("color");
  });
});

// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import "../src/detect";
import codelight, { addLanguage, defineLanguage, getLanguage, highlight, highlightAll, highlightAuto, highlightElement, languages, lightUp, listLanguages, registerLanguage } from "../src/codelight";

describe("lightUp", () => {
  it("with no arguments, highlights every pre > code on the page", () => {
    document.body.innerHTML = `<pre><code class="language-js">let a</code></pre><pre><code data-lang="py">x = None</code></pre>`;
    lightUp();
    expect([...document.querySelectorAll("code")].map((c) => c.getAttribute("data-cl"))).toEqual(["js", "py"]);
  });

  it("with a container, only highlights the blocks inside it", () => {
    document.body.innerHTML = `<div id="a"><pre><code class="language-js">let a</code></pre></div><pre><code class="language-js">let b</code></pre>`;
    lightUp(document.getElementById("a")!);
    const [inside, outside] = document.querySelectorAll("code");
    expect(inside!.hasAttribute("data-cl")).toBe(true);
    expect(outside!.hasAttribute("data-cl")).toBe(false);
  });

  it("with a <pre>, highlights the code inside it", () => {
    document.body.innerHTML = `<pre id="p"><code class="language-js">let a</code></pre>`;
    lightUp(document.getElementById("p")!);
    expect(document.querySelector(".cl-keyword")?.textContent).toBe("let");
  });

  it("with a <code> element, highlights that block, even again, and lang overrides the class", () => {
    document.body.innerHTML = `<pre><code class="language-js">print(1)</code></pre>`;
    const code = document.querySelector("code")!;
    lightUp(code);
    expect(code.getAttribute("data-cl")).toBe("js");
    code.textContent = "print(1)";
    lightUp(code, { lang: "python" });
    expect(code.getAttribute("data-cl")).toBe("python");
    expect(code.querySelector(".cl-function")?.textContent).toBe("print");
  });

  it("takes options on their own", () => {
    document.body.innerHTML = `<pre><code class="language-js">a\nb</code></pre>`;
    lightUp({ lineNumbers: true, highlightLines: "2", copyButton: true });
    expect(document.querySelectorAll(".cl-ln")).toHaveLength(2);
    expect(document.querySelector(".cl-mark")?.getAttribute("data-line")).toBe("2");
    expect(document.querySelector(".cl-copy")).not.toBeNull();
  });
});

describe("automatic language detection", () => {
  it("detects blocks that don't name a language, and leaves unclear ones plain", () => {
    document.body.innerHTML = [
      "<pre><code>def add(a, b):\n    return a + b</code></pre>",
      "<pre><code>Just a note.</code></pre>",
      '<pre><code class="language-auto">SELECT id FROM users WHERE active = 1;</code></pre>',
    ].join("");
    highlightAll();
    expect([...document.querySelectorAll("code")].map((c) => c.getAttribute("data-cl"))).toEqual(["python", "", "sql"]);
  });

  it("can be turned off", () => {
    document.body.innerHTML = "<pre><code>def add(a, b):\n    return a + b</code></pre>";
    highlightAll({ detect: false });
    expect(document.querySelector("code")!.getAttribute("data-cl")).toBe("");
  });

  it("highlightAuto returns the language, HTML and confidence; highlight takes 'auto'", () => {
    const r = highlightAuto("fn main() {\n    let mut n = 0;\n    println!(\"{}\", n);\n}");
    expect(r.lang).toBe("rust");
    expect(r.html).toContain('<span class="cl-keyword">fn</span>');
    expect(r.confidence).toBeGreaterThan(0.5);
    expect(highlight("#!/bin/bash\necho hi", "auto")).toBe(highlight("#!/bin/bash\necho hi", "bash"));
    expect(highlightAuto("x = 1").lang).toBe("plaintext");
  });
});

describe("addLanguage and languages", () => {
  it("adds a language with aliases, and lists it", () => {
    addLanguage("gleam-test", defineLanguage({ keywords: "fn pub let" }), ["gt"]);
    expect(languages()).toContain("gleam-test");
    expect(getLanguage("gt")).toBe(getLanguage("gleam-test"));
  });
});

describe("names from 1.0 to 1.4 still work", () => {
  it("highlightAll and highlightElement", () => {
    document.body.innerHTML = `<pre><code class="language-js">let a</code></pre><pre><code>x = None</code></pre>`;
    highlightAll();
    const [js, py] = document.querySelectorAll("code");
    expect(js!.getAttribute("data-cl")).toBe("js");
    py!.textContent = "x = None";
    highlightElement(py!, "python", { lineNumbers: true });
    expect(py!.getAttribute("data-cl")).toBe("python");
    expect(py!.querySelector(".cl-ln")).not.toBeNull();
  });

  it("registerLanguage and listLanguages", () => {
    registerLanguage("old-name-test", defineLanguage({ keywords: "x" }));
    expect(listLanguages()).toContain("old-name-test");
    expect(registerLanguage).toBe(addLanguage);
    expect(listLanguages).toBe(languages);
  });

  it("are still on the default export", () => {
    for (const name of ["highlightAll", "highlightElement", "registerLanguage", "listLanguages", "lightUp", "addLanguage", "languages"]) {
      expect(typeof (codelight as Record<string, unknown>)[name], name).toBe("function");
    }
  });
});

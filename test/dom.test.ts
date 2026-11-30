// @vitest-environment happy-dom
import { createElement } from "react";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import "../src/detect";
import { highlight, highlightAll, injectTheme, mount } from "../src/codelight";
import { CodeLight } from "../src/react";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const lines = (el: Element) => [...el.querySelectorAll(".cl-line")];

describe("mount", () => {
  it("streams highlighted code into an element", () => {
    const code = document.createElement("code");
    const view = mount(code, { lang: "ts" });
    for (const ch of "const a = 1;\nlet b = 'x';") view.write(ch);
    expect(code.classList.contains("cl")).toBe(true);
    expect(code.textContent).toBe("const a = 1;\nlet b = 'x';");
    expect(code.innerHTML).toBe(
      [
        '<span class="cl-line"><span class="cl-keyword">const</span> a <span class="cl-operator">=</span> <span class="cl-number">1</span><span class="cl-punctuation">;</span></span>',
        '<span class="cl-line"><span class="cl-keyword">let</span> b <span class="cl-operator">=</span> <span class="cl-string">\'x\'</span><span class="cl-punctuation">;</span></span>',
      ].join("\n"),
    );
  });

  it('detects the language with lang: "auto", switching once', () => {
    const code = document.createElement("code");
    const view = mount(code, { lang: "auto", lineNumbers: true });
    expect(view.lang).toBe("plaintext");
    const text = "def total(items):\n    return sum(i.price for i in items)\n\nprint(total([]))\n";
    for (const ch of text) view.write(ch);
    expect(view.lang).toBe("python");
    expect(code.getAttribute("data-cl")).toBe("python");
    expect(code.textContent).toBe(text);
    expect(code.querySelector(".cl-keyword")!.textContent).toBe("def");
    expect([...code.querySelectorAll(".cl-line")].map((l) => l.getAttribute("data-line"))).toEqual(["1", "2", "3", "4", "5"]);
    view.set("$ npm test\nok\n"); // new text: detect again
    expect(view.lang).toBe("shellsession");
  });

  it('keeps plain text with lang: "auto" when the language never becomes clear', () => {
    const code = document.createElement("code");
    const view = mount(code, { lang: "auto" });
    view.write("Shopping list:\n".repeat(30));
    expect(view.lang).toBe("plaintext");
    view.write("const a = 1;\nconsole.log(a);\n"); // too late: detection has stopped
    expect(view.lang).toBe("plaintext");
  });

  it("is left alone by a later highlightAll()", () => {
    document.body.innerHTML = '<pre><code id="live"></code></pre><pre><code class="language-js">let a</code></pre>';
    const live = document.getElementById("live")!;
    const view = mount(live, { lang: "python" });
    view.write("def f():\n");
    highlightAll(document.body);
    view.write("    return 1\n");
    expect(live.getAttribute("data-cl")).toBe("python");
    expect(live.textContent).toBe("def f():\n    return 1\n");
    expect(document.querySelector(".language-js")!.getAttribute("data-cl")).toBe("js");
    document.body.innerHTML = "";
  });

  it("never touches a finished line again", () => {
    const code = document.createElement("code");
    const view = mount(code, { lang: "js" });
    view.write("const first = 1;\n");
    const first = lines(code)[0]!;
    const html = first.innerHTML;
    const observer = new MutationObserver(() => {});
    observer.observe(first, { childList: true, subtree: true, characterData: true });
    for (const ch of "function next() {\n  return 2;\n}\n") view.write(ch);
    expect(observer.takeRecords()).toEqual([]);
    expect(lines(code)[0]).toBe(first);
    expect(first.innerHTML).toBe(html);
    expect(lines(code)).toHaveLength(5);
  });

  it("set() writes only what's new, and starts over if the text changed", () => {
    const code = document.createElement("code");
    const view = mount(code, { lang: "py" });
    view.set("x = 1\n");
    const first = lines(code)[0];
    view.set("x = 1\ny = 2");
    expect(lines(code)[0]).toBe(first);
    view.set("z = 3");
    expect(code.textContent).toBe("z = 3");
    expect(lines(code)[0]).not.toBe(first);
  });

  it("reset() can switch language", () => {
    const code = document.createElement("code");
    const view = mount(code, { lang: "text" });
    view.write("let a");
    view.reset("js");
    view.write("let a");
    expect(view.lang).toBe("js");
    expect(code.querySelector(".cl-keyword")?.textContent).toBe("let");
  });

  it("can't be used to inject HTML", () => {
    const code = document.createElement("code");
    mount(code, { lang: "html" }).write('<img src=x onerror="alert(1)">\n<script>alert(2)</script>');
    expect(code.querySelector("img")).toBeNull();
    expect(code.querySelector("script")).toBeNull();
    expect(code.textContent).toContain("<img");
  });
});

describe("injectTheme", () => {
  it("adds the theme once", () => {
    injectTheme();
    injectTheme();
    expect(document.querySelectorAll("#codelight-theme")).toHaveLength(1);
    expect(document.getElementById("codelight-theme")!.textContent).toContain("--cl-keyword");
  });
});

describe("<CodeLight> (React)", () => {
  it("renders highlighted HTML on the server", () => {
    const html = renderToString(createElement(CodeLight, { code: "const a = 1;", lang: "ts", className: "my" }));
    expect(html).toContain(`<pre class="my" data-lang="ts"><code class="cl">`);
    expect(html).toContain('data-lang="ts"');
    expect(html).toContain(highlight("const a = 1;", "ts"));
  });

  it("keeps finished lines in place as the code grows", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const reply = "function add(a, b) {\n  return a + b;\n}\nconsole.log(add(1, 2));";

    await act(() => root.render(createElement(CodeLight, { code: reply.slice(0, 22), lang: "js" })));
    const first = host.querySelector(".cl-line")!;
    expect(first.textContent).toBe("function add(a, b) {");

    for (let n = 23; n <= reply.length; n += 3) {
      await act(() => root.render(createElement(CodeLight, { code: reply.slice(0, n), lang: "js" })));
    }
    await act(() => root.render(createElement(CodeLight, { code: reply, lang: "js" })));

    expect(host.querySelector(".cl-line")).toBe(first);
    expect(host.querySelector("code")!.textContent).toBe(reply);
    expect(lines(host)).toHaveLength(4);

    await act(() => root.render(createElement(CodeLight, { code: "print(1)", lang: "python" })));
    expect(host.querySelector("code")!.textContent).toBe("print(1)");
    expect(host.querySelector(".cl-function")?.textContent).toBe("print");
    await act(() => root.unmount());
  });
});

describe("lightUp", () => {
  it("highlights finished code blocks once, by data-lang or the Markdown language-xxx class", async () => {
    const { lightUp } = await import("../src/codelight");
    document.body.innerHTML = `
      <pre><code class="language-python">def f(): return None</code></pre>
      <pre data-lang="js"><code>const a = 1</code></pre>
      <pre><code data-lang="sql">SELECT 1</code></pre>
      <pre><code>plain &lt;text&gt;</code></pre>
      <code class="language-js">const inline = 1</code>`;
    lightUp();
    const [py, js, sql, plain, inline] = [...document.querySelectorAll("code")];
    expect(py!.querySelector(".cl-keyword")?.textContent).toBe("def");
    expect(py!.classList.contains("cl")).toBe(true);
    expect(py!.getAttribute("data-cl")).toBe("python");
    expect(js!.querySelector(".cl-keyword")?.textContent).toBe("const");
    expect(sql!.querySelector(".cl-keyword")?.textContent).toBe("SELECT");
    expect(plain!.textContent).toBe("plain <text>");
    expect(plain!.getAttribute("data-cl")).toBe("");
    expect(inline!.querySelector("span")).toBeNull();
    const html = py!.innerHTML;
    lightUp();
    expect(py!.innerHTML).toBe(html);
  });

  it("can be limited to part of the page", async () => {
    const { lightUp } = await import("../src/codelight");
    document.body.innerHTML = `<div id="a"><pre><code class="language-js">let x</code></pre></div><pre><code class="language-js">let y</code></pre>`;
    lightUp(document.getElementById("a")!);
    const [inside, outside] = [...document.querySelectorAll("code")];
    expect(inside!.hasAttribute("data-cl")).toBe(true);
    expect(outside!.hasAttribute("data-cl")).toBe(false);
  });
});

describe("default export", () => {
  it("has every function", async () => {
    const codelight = (await import("../src/codelight")).default;
    for (const fn of ["highlight", "lightUp", "mount", "createStream", "splitFences", "addLanguage", "languages", "injectTheme"]) {
      expect(typeof (codelight as Record<string, unknown>)[fn], fn).toBe("function");
    }
  });
});

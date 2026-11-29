// @vitest-environment happy-dom
import { createElement } from "react";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { highlight, injectTheme, mount } from "../src/index";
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
    expect(html).toContain('class="cl my"');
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

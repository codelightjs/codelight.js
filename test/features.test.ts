// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { addCopyButton, highlight, highlightAll, highlightElement, mount } from "../src/codelight";
import { parseLines } from "../src/lib/lines";
import { CodeLight } from "../src/react";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const lineAttrs = (root: Element) =>
  [...root.querySelectorAll(".cl-line")].map((l) => `${l.getAttribute("data-line")}:${l.className}`);

describe("parseLines", () => {
  it("reads numbers, lists and ranges", () => {
    expect([...parseLines("1,4-6, 9")]).toEqual([1, 4, 5, 6, 9]);
    expect([...parseLines("6-4")]).toEqual([4, 5, 6]);
    expect([...parseLines(3)]).toEqual([3]);
    expect([...parseLines([2, 7])]).toEqual([2, 7]);
    expect([...parseLines("x, 2")]).toEqual([2]);
    expect(parseLines(undefined).size).toBe(0);
  });
});

describe("line numbers and highlighted lines", () => {
  const code = "const a = 1;\nconst b = 2;\nconst c = 3;";

  it("highlight() leaves lines unwrapped unless asked", () => {
    expect(highlight(code, "js")).not.toContain("cl-line");
  });

  it("highlight() wraps each line with its number and marks", () => {
    const html = highlight(code, "js", { lineNumbers: true, highlightLines: "2" });
    const div = document.createElement("div");
    div.innerHTML = html;
    expect(lineAttrs(div)).toEqual(["1:cl-line cl-ln", "2:cl-line cl-ln cl-mark", "3:cl-line cl-ln"]);
    // Line numbers are CSS, not text, so copying the code never includes them.
    expect(div.textContent).toBe(code);
  });

  it("highlightLines works without line numbers", () => {
    const div = document.createElement("div");
    div.innerHTML = highlight(code, "js", { highlightLines: [1, 3] });
    expect(lineAttrs(div)).toEqual(["1:cl-line cl-mark", "2:cl-line", "3:cl-line cl-mark"]);
  });

  it("mount() numbers lines as they arrive, and marks them", () => {
    const el = document.createElement("code");
    const view = mount(el, { lang: "js", lineNumbers: true, highlightLines: "2" });
    for (const ch of code) view.write(ch);
    expect(lineAttrs(el)).toEqual(["1:cl-line cl-ln", "2:cl-line cl-ln cl-mark", "3:cl-line cl-ln"]);
    expect(el.textContent).toBe(code);
    view.reset();
    view.write("x");
    expect(lineAttrs(el)).toEqual(["1:cl-line cl-ln"]);
  });

  it("highlightElement() reads data-line-numbers and data-highlight-lines", () => {
    document.body.innerHTML = `<pre data-line-numbers data-highlight-lines="1"><code class="language-py">x = 1\ny = 2</code></pre>`;
    highlightAll();
    expect(lineAttrs(document.body)).toEqual(["1:cl-line cl-ln cl-mark", "2:cl-line cl-ln"]);
  });

  it("highlightElement() options win over attributes", () => {
    document.body.innerHTML = `<pre><code data-line-numbers>a\nb</code></pre>`;
    highlightElement(document.querySelector("code")!, "text", { lineNumbers: false, highlightLines: "2" });
    expect(lineAttrs(document.body)).toEqual(["1:cl-line", "2:cl-line cl-mark"]);
  });
});

describe("copy button", () => {
  it("copies the code's text, without line numbers, and says Copied", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window.navigator, "clipboard", { value: { writeText }, configurable: true });
    document.body.innerHTML = `<pre><code class="language-js">let a = 1;\nlet b = 2;</code></pre>`;
    highlightAll({ lineNumbers: true, copyButton: true });
    const pre = document.querySelector("pre")!;
    const button = pre.querySelector("button.cl-copy") as HTMLButtonElement;
    expect(pre.classList.contains("cl-has-copy")).toBe(true);
    expect(button.textContent).toBe("Copy");
    expect(button.getAttribute("aria-label")).toBe("Copy code");
    button.click();
    await vi.waitFor(() => expect(button.textContent).toBe("Copied"));
    expect(writeText).toHaveBeenCalledWith("let a = 1;\nlet b = 2;");
  });

  it("is only added once", () => {
    document.body.innerHTML = `<pre><code>x</code></pre>`;
    const code = document.querySelector("code")!;
    expect(addCopyButton(code)).not.toBeNull();
    expect(addCopyButton(code)).toBeNull();
    expect(document.querySelectorAll(".cl-copy")).toHaveLength(1);
  });
});

describe("<CodeLight> line numbers and copy button", () => {
  it("renders them on the server", () => {
    const html = renderToString(createElement(CodeLight, { code: "a\nb", lang: "text", lineNumbers: true, highlightLines: "2", copyButton: true }));
    expect(html).toContain('class="cl-line cl-ln cl-mark" data-line="2"');
    expect(html).toContain('<pre class="cl-has-copy"');
    expect(html).toContain('class="cl-copy"');
  });

  it("keeps numbering while the code grows", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    const code = "one\ntwo\nthree";
    for (let n = 1; n <= code.length; n++) {
      await act(() => root.render(createElement(CodeLight, { code: code.slice(0, n), lang: "text", lineNumbers: true, highlightLines: 3 })));
    }
    expect(lineAttrs(host)).toEqual(["1:cl-line cl-ln", "2:cl-line cl-ln", "3:cl-line cl-ln cl-mark"]);
    await act(() => root.unmount());
  });
});

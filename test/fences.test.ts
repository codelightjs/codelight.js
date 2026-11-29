import { describe, expect, it } from "vitest";
import { splitFences, type Segment } from "../src/codelight";

const reply = "Here's the fix:\n\n```ts\nconst a = 1;\nconst b = 2;\n```\n\nThen run:\n\n~~~bash\nnpm test\n~~~\nDone.";

describe("splitFences", () => {
  it("splits text and code blocks", () => {
    expect(splitFences(reply)).toEqual([
      { type: "text", text: "Here's the fix:\n" },
      { type: "code", lang: "ts", code: "const a = 1;\nconst b = 2;\n", closed: true },
      { type: "text", text: "\nThen run:\n" },
      { type: "code", lang: "bash", code: "npm test\n", closed: true },
      { type: "text", text: "Done." },
    ]);
  });

  it("an unclosed fence is a code block that's still open", () => {
    expect(splitFences("Try:\n```py\nprint('hi')\nx = ")).toEqual([
      { type: "text", text: "Try:" },
      { type: "code", lang: "py", code: "print('hi')\nx = ", closed: false },
    ]);
  });

  it("while streaming, each block's code only grows, so a view never has to start over", () => {
    let previous: Segment[] = [];
    for (let n = 1; n <= reply.length; n++) {
      const now = splitFences(reply.slice(0, n));
      for (const seg of now) {
        if (seg.type !== "code") continue;
        const index = now.filter((s) => s.type === "code").indexOf(seg);
        const before = previous.filter((s) => s.type === "code")[index];
        if (before?.type === "code" && before.lang === seg.lang) {
          expect(seg.code.startsWith(before.code), `at ${n}: ${JSON.stringify(before.code)} -> ${JSON.stringify(seg.code)}`).toBe(true);
        }
      }
      previous = now;
    }
  });

  it("doesn't show half a fence as text or code", () => {
    expect(splitFences("Look:\n``")).toEqual([{ type: "text", text: "Look:" }]);
    expect(splitFences("```js\nlet a\n`")).toEqual([{ type: "code", lang: "js", code: "let a\n", closed: false }]);
  });

  it("the language only appears once the opening line is complete", () => {
    expect(splitFences("```pyth")).toEqual([{ type: "code", lang: "", code: "", closed: false }]);
    expect(splitFences("```python\n")).toEqual([{ type: "code", lang: "python", code: "", closed: false }]);
  });

  it("follows CommonMark fence rules", () => {
    // A longer fence can contain a shorter one.
    expect(splitFences("````md\n```js\nx\n```\n````")[0]).toEqual({ type: "code", lang: "md", code: "```js\nx\n```\n", closed: true });
    // Inline code isn't a fence.
    expect(splitFences("Use ```a``` inline")).toEqual([{ type: "text", text: "Use ```a``` inline" }]);
    // Info strings: only the first word is the language.
    expect(splitFences("```ts title=\"a.ts\"\nx\n```")[0]).toMatchObject({ lang: "ts" });
  });
});

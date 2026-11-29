import { describe, expect, it } from "vitest";
import { createStream, tokenize, type Language, type Line } from "../src/codelight";
import { SAMPLES } from "./samples";

/** Splits text into random chunks, like tokens arriving from an LLM. */
function chunks(text: string, seed: number): string[] {
  let s = seed;
  const rand = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
  const out: string[] = [];
  for (let i = 0; i < text.length; ) {
    const n = 1 + Math.floor(rand() * 8);
    out.push(text.slice(i, i + n));
    i += n;
  }
  return out;
}

function streamAll(code: string, lang: string, parts: string[]) {
  const stream = createStream(lang);
  const lines: Line[] = [];
  let tail: Line = [];
  for (const p of parts) {
    const u = stream.push(p);
    lines.push(...u.lines);
    tail = u.tail;
  }
  return { lines: [...lines, tail], text: stream.text };
}

describe("createStream", () => {
  it("gives exactly the same result as highlighting the finished code, however it's chunked", () => {
    for (const [lang, code] of Object.entries(SAMPLES)) {
      for (const seed of [1, 2, 3, 42]) {
        const { lines, text } = streamAll(code, lang, chunks(code, seed));
        expect(text).toBe(code);
        expect(lines, `${lang} seed ${seed}`).toEqual(tokenize(code, lang));
      }
      // One character at a time, the worst case.
      expect(streamAll(code, lang, [...code]).lines, `${lang} char by char`).toEqual(tokenize(code, lang));
    }
  });

  it("only reports finished lines once, and finished lines are final", () => {
    const s = createStream("ts");
    expect(s.push("const a")).toEqual({ lines: [], tail: [{ type: "keyword", text: "const" }, { text: " a" }] });
    const u = s.push(" = 1;\nlet b");
    expect(u.lines).toHaveLength(1);
    expect(u.lines[0]!.map((t) => t.text).join("")).toBe("const a = 1;");
    expect(s.push(" = 2").lines).toEqual([]);
  });

  it("a multi-line string or comment that's still open colours the next lines while they stream", () => {
    const s = createStream("js");
    s.push("const s = `first\n");
    expect(s.push("second line").tail).toEqual([{ type: "string", text: "second line" }]);
    const c = createStream("python");
    c.push('"""Doc\n');
    expect(c.push("def not_code():").tail).toEqual([{ type: "string", text: "def not_code():" }]);
  });

  it("handles Windows line endings split across chunks", () => {
    const parts = ["let a = 1;\r", "\nlet b = 2;\r\n", "let c"];
    expect(streamAll(parts.join(""), "js", parts).lines).toEqual(tokenize("let a = 1;\nlet b = 2;\nlet c", "js"));
  });

  it("tokenizes each finished line once (cost grows with length, not length squared)", () => {
    let calls = 0;
    const counting: Language = {
      tokenizeLine(line) {
        calls++;
        return { tokens: [{ text: line }], state: null };
      },
    };
    const code = Array.from({ length: 200 }, (_, i) => `line ${i} with some text`).join("\n");
    const s = createStream(counting);
    for (const ch of code) s.push(ch);
    // One call per character for the tail, plus one per finished line. Never re-tokenizes old lines.
    expect(calls).toBe(code.length + 199);
  });
});

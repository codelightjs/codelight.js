// Automatic language detection, measured on three sets of code:
// - the 50 language samples on the demo site (demo/index.html),
// - the samples the tokenizer tests use (test/samples.ts),
// - short everyday snippets (test/detect-snippets.ts), the hardest case.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getLanguage, highlight, setDetector } from "../src/codelight";
import { detect, detectLanguage } from "../src/detect";
import { HOLDOUT } from "./detect-holdout";
import { SNIPPETS } from "./detect-snippets";
import { SAMPLES } from "./samples";

const unescape = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const demo: [string, string][] = [...readFileSync(new URL("../demo/index.html", import.meta.url), "utf8").matchAll(/<textarea data-lang="([^"]+)">([\s\S]*?)<\/textarea>/g)].map(
  (m) => [m[1]!, unescape(m[2]!)],
);
const samples: [string, string][] = Object.entries(SAMPLES);

/** The same language, allowing aliases (`html` and `xml`). */
const same = (expected: string, got: string) => expected === got || (getLanguage(expected) !== undefined && getLanguage(expected) === getLanguage(got));

function measure(set: [string, string][]) {
  const misses: string[] = [];
  for (const [expected, code] of set) {
    const { lang } = detectLanguage(code);
    if (!same(expected, lang)) misses.push(`${expected} → ${lang}`);
  }
  return { total: set.length, right: set.length - misses.length, misses };
}

const SETS = { "demo samples": demo, "tokenizer samples": samples, "short snippets": SNIPPETS };

describe("detectLanguage accuracy", () => {
  for (const [name, set] of Object.entries(SETS)) {
    it(`gets the ${name} right`, () => {
      const r = measure(set);
      if (process.env.DETECT_REPORT) console.log(`${name}: ${r.right}/${r.total}`, r.misses);
      expect(r.misses).toEqual([]);
    });
  }
});

// Written by someone who hadn't seen the rules, and never used to tune them. This is the honest number.
describe("detectLanguage on held-out code", () => {
  it("gets at least 85% right, and never guesses wrong: when unsure it says plaintext", () => {
    const r = measure(HOLDOUT);
    const wrong = r.misses.filter((m) => !m.endsWith("→ plaintext"));
    if (process.env.DETECT_REPORT) console.log(`held-out: ${r.right}/${r.total}`, r.misses);
    expect(wrong).toEqual([]);
    expect(r.right / r.total).toBeGreaterThanOrEqual(0.85);
  });
});

describe("without the add-on", () => {
  it("detects nothing, and highlightAll shows unlabelled blocks as plain text, as before 1.6", () => {
    setDetector(undefined);
    try {
      expect(detectLanguage("#!/bin/bash\necho hi")).toEqual({ lang: "plaintext", confidence: 0 });
      expect(highlight("def f():\n    pass", "auto")).toBe(highlight("def f():\n    pass", "plaintext"));
    } finally {
      setDetector(detect);
    }
  });
});

describe("detectLanguage", () => {
  it("trusts sure signs on the first line", () => {
    expect(detectLanguage("#!/usr/bin/env python3\nprint(1)")).toEqual({ lang: "python", confidence: 1 });
    expect(detectLanguage("#!/bin/bash\necho hi").lang).toBe("bash");
    expect(detectLanguage("<?php echo 1;").lang).toBe("php");
    expect(detectLanguage("diff --git a/x b/x").lang).toBe("diff");
    expect(detectLanguage('{"a": 1}').lang).toBe("json");
  });

  it("says plaintext when it isn't sure", () => {
    expect(detectLanguage("").lang).toBe("plaintext");
    expect(detectLanguage("x = 1").lang).toBe("plaintext");
    expect(detectLanguage("Just some words.").confidence).toBe(0);
  });

  it("tells a language apart from the one it builds on", () => {
    expect(detectLanguage("const a = 1;\nconsole.log(a);").lang).toBe("javascript");
    expect(detectLanguage("const a: number = 1;\nconsole.log(a);").lang).toBe("typescript");
    expect(detectLanguage('#include <stdio.h>\nint main() { printf("hi"); }').lang).toBe("c");
    expect(detectLanguage("#include <vector>\nstd::vector<int> v;").lang).toBe("cpp");
  });

  it("only picks from a subset when asked", () => {
    const code = "def add(a, b):\n    return a + b";
    expect(detectLanguage(code).lang).toBe("python");
    expect(detectLanguage(code, { subset: ["js", "ts"] }).lang).toBe("plaintext");
    expect(detectLanguage(code, { subset: ["py", "rb"] }).lang).toBe("python");
  });

  it("is quick on long code, because it only reads the start", () => {
    const code = "const a = 1;\nconsole.log(a);\n".repeat(20000);
    const t = performance.now();
    expect(detectLanguage(code).lang).toBe("javascript");
    expect(performance.now() - t).toBeLessThan(50);
  });
});

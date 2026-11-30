// The six languages that take codelight.js to 50. Each sample is also covered by the stream tests.
import { describe, expect, it } from "vitest";
import { getLanguage, tokenize } from "../src/codelight";
import { SAMPLES } from "./samples";

const tokens = (code: string, lang: string) =>
  tokenize(code, lang)
    .flat()
    .filter((t) => t.type)
    .map((t) => `${t.type}:${t.text}`);
const lines = (code: string, lang: string) => tokenize(code, lang).map((l) => l.map((t) => (t.type ? `${t.type}:${t.text}` : t.text)).join("|"));

describe("Shell session", () => {
  const out = lines(SAMPLES.shellsession!, "console");
  it("highlights commands after a prompt and leaves output plain", () => {
    expect(out[0]).toBe("meta:$ |function:npm| install codelight|punctuation:.|js");
    expect(out[1]).toBe("added 1 package in 2s");
    expect(out[5]).toBe("Unable to find image 'nginx:latest' locally");
  });
  it("knows user@host, (venv) and PowerShell prompts, and \\ continuations", () => {
    expect(out[3]).toMatch(/^meta:user@host:~\/app\$ \|function:docker/);
    expect(out[4]).toContain("attr:-p");
    expect(out[6]).toMatch(/^meta:\(venv\) \$ \|function:python/);
    expect(out[8]).toMatch(/^meta:PS C:\\app> /);
  });
  it("console and terminal mean a shell session; sh and bash stay plain Bash", () => {
    expect(getLanguage("console")).toBe(getLanguage("shellsession"));
    expect(getLanguage("terminal")).toBe(getLanguage("shellsession"));
    expect(getLanguage("sh")).toBe(getLanguage("bash"));
  });
});

describe("HTTP", () => {
  it("request line, headers, JSON body, and ### separators", () => {
    expect(tokens(SAMPLES.http!, "http")).toEqual(
      expect.arrayContaining(["comment:### Create a user", "keyword:POST", "string:/api/users", "meta:HTTP/1.1", "property:Content-Type", "string:application/json", 'property:"name"', 'string:"Asha"', "constant:false", "number:201", "string: Created", "property:Location", "number:42"]),
    );
  });
});

describe("SCSS", () => {
  const s = tokens(SAMPLES.scss!, "scss");
  it("// comments, $variables, mixins, &, placeholders, #{…}", () => {
    expect(s).toEqual(
      expect.arrayContaining(["comment:// Card styles", "keyword:@use", "variable:$radius", "keyword:!default", "keyword:@mixin", "variable:#{$level * 4}", "property:box-shadow", "type:.card", "keyword:@include", "operator:&", "attr::hover", "type:%placeholder"]),
    );
  });
  it("the // in url(https://…) isn't a comment", () => {
    expect(s).toContain("string:https://example.com/bg.png");
    expect(s).toContain("comment:// not a comment inside url()");
  });
  it("less and sass use it too", () => {
    expect(getLanguage("less")).toBe(getLanguage("scss"));
    expect(getLanguage("sass")).toBe(getLanguage("scss"));
  });
});

describe("Mermaid", () => {
  it("diagram types, arrows, node text, edge labels, messages", () => {
    expect(tokens(SAMPLES.mermaid!, "mermaid")).toEqual(
      expect.arrayContaining(["comment:%% Checkout flow", "keyword:flowchart", "constant:TD", "string:[Cart]", "operator:-->", "string:{Signed in?}", "string:|yes|", "operator:-.->", "string:((Sign in))", "operator:==>", "keyword:sequenceDiagram", "keyword:participant", "operator:->>", "operator:-->>", "string: POST /orders", "keyword:Note"]),
    );
  });
});

describe("LaTeX", () => {
  const t = tokens(SAMPLES.latex!, "tex");
  it("commands, environments, inline and display maths, comments", () => {
    expect(t).toEqual(
      expect.arrayContaining(["comment:% Pythagoras", "keyword:\\documentclass", "keyword:\\begin", "type:document", "type:align", "string:$a^2 + b^2 = c^2$", "keyword:\\sqrt", "operator:&", "operator:\\\\", "string:$$", "string:  \\int_0^1 x\\,dx = \\frac{1}{2}"]),
    );
  });
  it("\\$ and \\% are text, not maths or a comment", () => {
    expect(t).toEqual(expect.arrayContaining(["constant:\\$", "constant:\\%"]));
    expect(t.some((x) => x.startsWith("comment:% true"))).toBe(false);
  });
});

describe("VBA", () => {
  const v = tokens(SAMPLES.vba!, "vb");
  it("keywords in any case, comments, built-ins, types, doubled quotes, date literals", () => {
    expect(v).toEqual(
      expect.arrayContaining(["keyword:Option", "keyword:Explicit", "comment:' Totals the amounts in column B", "keyword:Function", "keyword:ByVal", "type:Worksheet", "type:Double", "keyword:Dim", "function:IsEmpty", "function:MsgBox", "function:Format", 'string:" (""approx."")"', "constant:vbOKOnly", "comment:Rem Done on #1/15/2026#"]),
    );
  });
  it("doesn't colour every capitalised property as a type", () => {
    expect(v).not.toContain("type:Value");
    expect(v).not.toContain("type:Rows");
  });
});

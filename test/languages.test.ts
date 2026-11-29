import { describe, expect, it } from "vitest";
import { defineLanguage, getLanguage, highlight, listLanguages, registerLanguage, tokenize } from "../src/codelight";
import { SAMPLES } from "./samples";

/** "type:text" for every highlighted token, so tests read like the code. */
const tokens = (code: string, lang: string) =>
  tokenize(code, lang)
    .flat()
    .filter((t) => t.type)
    .map((t) => `${t.type}:${t.text}`);

describe("JavaScript and TypeScript", () => {
  const ts = tokens(SAMPLES.typescript!, "ts");

  it("keywords, strings, comments, numbers, types and calls", () => {
    expect(ts).toEqual(
      expect.arrayContaining([
        "keyword:import",
        'string:"node:fs/promises"',
        "comment:/** Loads the config. */",
        "keyword:export",
        "keyword:async",
        "function:load",
        "type:string",
        "type:Promise",
        "type:Config",
        "keyword:await",
        "function:readFile",
        "comment:// read it",
        "constant:null",
        "meta:@Injectable",
        "number:0x1f",
        "number:1_000",
        "number:2.5e3",
        "keyword:private",
        "keyword:readonly",
      ]),
    );
  });

  it("template literals and block comments carry across lines", () => {
    expect(ts).toContain("string:`Loaded ${path}");
    expect(ts).toContain("string:across lines`");
    expect(ts).toContain("comment:/* a block");
    expect(ts).toContain("comment:     comment */");
  });

  it("JSX tags, without mistaking comparisons for tags", () => {
    const js = tokens(SAMPLES.javascript!, "jsx");
    expect(js).toEqual(expect.arrayContaining(["tag:<div", "tag:<Item", "tag:</div", 'string:"app"']));
    expect(js.filter((t) => t.startsWith("tag:"))).toHaveLength(3);
    expect(tokens("if (a < b) x = y > z;", "js").some((t) => t.startsWith("tag:"))).toBe(false);
  });

  it("TypeScript generics aren't tags", () => {
    expect(tokens("const m = new Map<string, number>();", "ts").some((t) => t.startsWith("tag:"))).toBe(false);
  });
});

describe("Python", () => {
  const py = tokens(SAMPLES.python!, "python");
  it("decorators, docstrings, f-strings, self", () => {
    expect(py).toEqual(
      expect.arrayContaining([
        "meta:@dataclass",
        "keyword:class",
        "type:User",
        'string:"""A user.',
        'string:    Multi-line docstring."""',
        "keyword:def",
        "function:greet",
        "variable:self",
        "comment:# say hi",
        `string:f"Hi {other.name}, I'm {self.name}"`,
        "constant:None",
        "type:str",
      ]),
    );
  });
});

describe("Bash", () => {
  const sh = tokens(SAMPLES.bash!, "sh");
  it("comments, variables, flags and commands", () => {
    expect(sh).toEqual(
      expect.arrayContaining([
        "comment:#!/usr/bin/env bash",
        "keyword:export",
        "variable:NODE_ENV",
        "function:echo",
        "function:npm",
        "attr:--silent",
        "attr:--out",
        "variable:$f",
        "comment:# comment",
        "keyword:done",
      ]),
    );
    expect(sh).toContain('string:"Building ${f} for $USER"');
  });
  it("# inside a word isn't a comment", () => {
    expect(tokens("echo a#b ${#arr[@]}", "bash")).not.toContain("comment:#b ${#arr[@]}");
  });
});

describe("JSON", () => {
  it("keys are properties, values are strings", () => {
    const j = tokens(SAMPLES.json!, "json");
    expect(j).toEqual(expect.arrayContaining(['property:"name"', 'string:"demo"', "number:1.2", "constant:true", "constant:null", 'string:"say \\"hi\\""']));
    expect(j).not.toContain('string:"name"');
  });
});

describe("SQL", () => {
  it("case-insensitive keywords, quotes, comments", () => {
    const s = tokens(SAMPLES.sql!, "sql");
    expect(s).toEqual(
      expect.arrayContaining(["comment:-- active users", "keyword:SELECT", "function:COUNT", "keyword:LEFT", "keyword:JOIN", "string:'2026-01-01'", "string:'O''Brien'", "keyword:HAVING", "comment:/* multi"]),
    );
  });
});

describe("HTML", () => {
  const h = tokens(SAMPLES.html!, "html");
  it("tags, attributes, entities, comments, doctype", () => {
    expect(h).toEqual(
      expect.arrayContaining(["meta:<!DOCTYPE html>", "tag:html", "attr:lang", 'string:"en"', "comment:<!-- a", "comment:     comment -->", "attr:data-id", "string:7", "constant:&amp;"]),
    );
  });
  it("highlights <script> as JavaScript and <style> as CSS, ending at the closing tag", () => {
    expect(h).toEqual(expect.arrayContaining(["keyword:const", 'string:"</div>"', "comment:/* not the end */", "type:.a", "property:color", "number:#fff"]));
    expect(h.filter((t) => t === "tag:script")).toHaveLength(2);
    expect(h.filter((t) => t === "tag:body")).toHaveLength(2);
  });
});

describe("CSS", () => {
  it("at-rules, selectors, properties, values", () => {
    const c = tokens(SAMPLES.css!, "css");
    expect(c).toEqual(
      expect.arrayContaining(["keyword:@media", "property:max-width", "number:600px", "type:.card", "attr::hover", "type:#main", "attr:::before", "property:--gap", "property:color", "number:#ff0000", "keyword:!important", "number:1.5em", "function:url", "function:rgb"]),
    );
    expect(c).not.toContain("property:card");
  });
});

describe("Other languages", () => {
  it("Go: raw strings across lines, builtins", () => {
    const g = tokens(SAMPLES.go!, "go");
    expect(g).toEqual(expect.arrayContaining(["keyword:package", "keyword:func", "function:main", "string:`raw", "string:string`", "function:len", "constant:nil", "number:42"]));
  });
  it("Rust: attributes, lifetimes, macros, chars", () => {
    const r = tokens(SAMPLES.rust!, "rs");
    expect(r).toEqual(expect.arrayContaining(["meta:#[derive(Debug)]", "keyword:struct", "type:Point", "keyword:'a", "type:str", "type:f64", "function:println!", "string:'c'", "keyword:let"]));
  });
  it("Java: annotations and text blocks", () => {
    const j = tokens(SAMPLES.java!, "java");
    expect(j).toEqual(expect.arrayContaining(["meta:@Override", "keyword:public", "type:void", "type:String", 'string:"""', "string:        text block", "number:1L"]));
  });
  it("C and C++: preprocessor, includes, nullptr", () => {
    expect(tokens(SAMPLES.c!, "c")).toEqual(expect.arrayContaining(["meta:#include", "string:<stdio.h>", "meta:#define", "type:int", "function:printf", 'string:"%d\\n"', "comment:/* hi */"]));
    expect(tokens(SAMPLES.cpp!, "c++")).toEqual(expect.arrayContaining(["keyword:template", "keyword:typename", "keyword:class", "type:Box", "keyword:noexcept", "constant:nullptr"]));
  });
  it("C#: verbatim strings across lines, interpolated strings", () => {
    const cs = tokens(SAMPLES.csharp!, "cs");
    expect(cs).toEqual(expect.arrayContaining(["keyword:record", "type:string", 'string:@"C:\\temp', 'string:next line"', 'string:$"User {Name}"', "keyword:override"]));
  });
  it("PHP: tags and variables", () => {
    expect(tokens(SAMPLES.php!, "php")).toEqual(expect.arrayContaining(["meta:<?php", "variable:$name", "keyword:echo", "comment:// greet", "type:int", "meta:?>"]));
  });
  it("Ruby: symbols, instance variables, ? methods", () => {
    expect(tokens(SAMPLES.ruby!, "rb")).toEqual(expect.arrayContaining(["keyword:class", "type:User", "constant::name", "variable:@name", "keyword:def", "constant::admin", "comment:# check", "keyword:end"]));
  });
  it("YAML: keys, comments, anchors, booleans", () => {
    const y = tokens(SAMPLES.yaml!, "yml");
    expect(y).toEqual(
      expect.arrayContaining(["meta:---", "property:name", "comment:# the workflow", "property:runs-on", "property:uses", 'string:"Run tests"', "variable:&env", "constant:true", "number:3"]),
    );
    expect(y).not.toContain("property:actions/checkout@v5");
  });
  it("Diff: added, removed and header lines", () => {
    const d = tokenize(SAMPLES.diff!, "diff").map((l) => l[0]?.type);
    expect(d).toEqual(["meta", "meta", "meta", "meta", undefined, "deleted", "inserted"]);
  });
});

describe("languages and aliases", () => {
  it("has 19 languages plus plain text, and resolves common aliases", () => {
    expect(listLanguages().filter((l) => l !== "plaintext")).toHaveLength(19);
    for (const alias of ["js", "jsx", "ts", "py", "sh", "shell", "zsh", "console", "yml", "rs", "golang", "c++", "cs", "rb", "xml", "svg", "jsonc", "postgres", "scss", "patch", "TS", " Python "]) {
      expect(getLanguage(alias), alias).toBeDefined();
    }
  });
  it("unknown languages fall back to plain, escaped text", () => {
    expect(getLanguage("brainfuck")).toBeUndefined();
    expect(highlight("<b>&</b>", "brainfuck")).toBe("&lt;b&gt;&amp;&lt;/b&gt;");
  });
  it("you can add a language", () => {
    registerLanguage("ini", defineLanguage({ lineComment: [";"], rules: [{ match: /^\[[^\]]*\]/, type: "tag" }] }), ["cfg"]);
    expect(tokens("[core]\n; comment", "cfg")).toEqual(["tag:[core]", "comment:; comment"]);
  });
});

describe("highlight", () => {
  it("escapes HTML inside tokens and between them", () => {
    const html = highlight('const s = "<img src=x onerror=alert(1)>"; a && b', "js");
    expect(html).not.toMatch(/<img/);
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).toContain('<span class="cl-operator">&amp;&amp;</span>');
  });
  it("keeps every character, in order", () => {
    for (const [lang, code] of Object.entries(SAMPLES)) {
      const back = tokenize(code, lang)
        .map((l) => l.map((t) => t.text).join(""))
        .join("\n");
      expect(back, lang).toBe(code);
    }
  });
});

describe("examples from the docs", () => {
  it("the Lua example in docs/languages.md", () => {
    const lua = defineLanguage({
      lineComment: ["--"],
      blockComment: [["--[[", "]]"]],
      strings: [{ open: '"' }, { open: "'" }, { open: "[[", close: "]]", multiline: true, escape: false }],
      keywords: "and break do else elseif end for function goto if in local not or repeat return then until while",
      constants: "true false nil",
      builtins: "print pairs ipairs require",
    });
    registerLanguage("lua", lua, ["luau"]);
    expect(tokens("--[[ block\nstill ]] local x = nil -- note\nprint([[a\nb]])", "luau")).toEqual([
      "comment:--[[ block",
      "comment:still ]]",
      "keyword:local",
      "operator:=",
      "constant:nil",
      "comment:-- note",
      "function:print",
      "punctuation:(",
      "string:[[a",
      "string:b]]",
      "punctuation:)",
    ]);
  });
});

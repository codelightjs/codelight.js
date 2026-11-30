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
    expect(ts).toEqual(expect.arrayContaining(["string:`Loaded ", "punctuation:${", "punctuation:}"]));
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
        'string:f"Hi ',
        "string:, I'm ",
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
    expect(cs).toEqual(expect.arrayContaining(["keyword:record", "type:string", 'string:@"C:\\temp', 'string:next line"', 'string:$"User ', "type:Name", "keyword:override"]));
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
  it("has 44 languages plus plain text, and resolves common aliases", () => {
    expect(listLanguages().filter((l) => l !== "plaintext")).toHaveLength(44);
    for (const alias of ["js", "jsx", "ts", "py", "sh", "shell", "zsh", "console", "yml", "rs", "golang", "c++", "cs", "rb", "xml", "svg", "jsonc", "postgres", "scss", "patch", "kt", "md", "gql", "ps1", "pwsh", "tf", "terraform", "docker", "luau", "ex", "rscript", "jl", "hs", "proto", "sol", "gradle", "mk", "env", "properties", "cmakelists.txt", "TS", " Python "]) {
      expect(getLanguage(alias), alias).toBeDefined();
    }
  });
  it("unknown languages fall back to plain, escaped text", () => {
    expect(getLanguage("brainfuck")).toBeUndefined();
    expect(highlight("<b>&</b>", "brainfuck")).toBe("&lt;b&gt;&amp;&lt;/b&gt;");
  });
  it("you can add a language", () => {
    registerLanguage("my-ini", defineLanguage({ lineComment: [";"], rules: [{ match: /^\[[^\]]*\]/, type: "tag" }] }), ["my-cfg"]);
    expect(tokens("[core]\n; comment", "my-cfg")).toEqual(["tag:[core]", "comment:; comment"]);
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
    registerLanguage("my-lua", lua, ["my-luau"]);
    expect(tokens("--[[ block\nstill ]] local x = nil -- note\nprint([[a\nb]])", "my-luau")).toEqual([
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

describe("code inside strings", () => {
  it("JavaScript template literals highlight ${…} as code, across lines and with nested braces", () => {
    const js = tokens("const s = `Hi ${user.name}, you have ${count + {a: 1}.a}\nitems ${list.map((x) => `<${x}>`)}`;", "js");
    expect(js).toEqual(expect.arrayContaining(["string:`Hi ", "punctuation:${", "operator:+", "number:1", "string:items ", "function:map", "string:`<", "string:>`", "string:`"]));
  });
  it("Python f-strings highlight {…} as code; {{ }} stay literal", () => {
    const py = tokens(`print(f"{name!r:>{width}} {{literal}} {d['k']}")`, "py");
    expect(py).toEqual(expect.arrayContaining(['string:f"', "string: {{literal}} ", "string:'k'"]));
    expect(py).not.toContain("string:{literal}");
  });
  it("Kotlin, Swift, C#, HCL and PowerShell interpolation", () => {
    expect(tokens('"Total: ${users.size}"', "kotlin")).toEqual(["string:\"Total: ", "punctuation:${", "punctuation:.", "punctuation:}", 'string:"']);
    expect(tokens(String.raw`"Hi \(name)!"`, "swift")).toEqual(['string:"Hi ', String.raw`punctuation:\(`, "punctuation:)", 'string:!"']);
    expect(tokens('$"{a} and {{b}}"', "cs")).toEqual(['string:$"', "punctuation:{", "punctuation:}", 'string: and {{b}}"']);
    expect(tokens('bucket = "${var.name}-site"', "tf")).toEqual(expect.arrayContaining(["property:bucket", "punctuation:${", 'string:-site"']));
    expect(tokens('"Done: $($files.Count) files"', "ps1")).toEqual(expect.arrayContaining(["punctuation:$(", "variable:$files", 'string: files"']));
  });
  it("a string that isn't closed doesn't leak onto the next line", () => {
    expect(tokens('x = "oops\ny = 1', "py")).toEqual(['operator:=', 'string:"oops', "operator:=", "number:1"]);
  });
});

describe("JavaScript regex literals", () => {
  it("are regexes where an expression can start, and division elsewhere", () => {
    const js = tokenize(String.raw`const re = /ab+c\/d/gi; const x = a / b / c; s.replace(/[/\]]+/g, "")`, "js")[0]!;
    expect(js.filter((t) => t.type === "regex").map((t) => t.text)).toEqual([String.raw`/ab+c\/d/gi`, String.raw`/[/\]]+/g`]);
    expect(js.filter((t) => t.text === "/")).toHaveLength(2);
  });
  it("don't swallow JSX closing tags, comments or arrow functions", () => {
    expect(tokens("<Item key={i} />; // done", "jsx")).not.toContain(expect.stringMatching(/^regex:/));
    expect(tokens("x = y; /* note */ z", "js")).toContain("comment:/* note */");
  });
});

describe("Bash heredocs", () => {
  it("treat the body as text until the terminator", () => {
    const sh = tokenize("cat <<EOF > out.txt\nHello $USER; if fi\nEOF\necho done", "bash");
    expect(sh[0]!.map((t) => `${t.type}:${t.text}`)).toEqual(expect.arrayContaining(["function:cat", "operator:<<", "meta:EOF", "operator:>"]));
    expect(sh[1]).toEqual([{ type: "string", text: "Hello $USER; if fi" }]);
    expect(sh[2]).toEqual([{ type: "meta", text: "EOF" }]);
    expect(sh[3]![0]).toEqual({ type: "function", text: "echo" });
  });
  it("<<- allows indented terminators, and quoted names work", () => {
    const sh = tokenize("cat <<-'END'\n\ttext\n\tEND\nls", "sh");
    expect(sh[2]).toEqual([{ type: "meta", text: "\tEND" }]);
    expect(sh[3]![0]!.type).toBe("function");
  });
});

describe("new languages", () => {
  it("Kotlin", () => {
    expect(tokens(SAMPLES.kotlin!, "kt")).toEqual(expect.arrayContaining(["meta:@Serializable", "keyword:data", "keyword:class", "keyword:fun", "function:greet", "type:String", "comment:// comma separated", 'string:"""', "function:trimIndent"]));
  });
  it("Swift", () => {
    expect(tokens(SAMPLES.swift!, "swift")).toEqual(expect.arrayContaining(["keyword:import", "keyword:struct", "type:Greeting", "meta:@State", "keyword:private", "keyword:some", "function:Text", String.raw`punctuation:\(`, "function:padding"]));
  });
  it("Dockerfile: instructions only at the start of a line", () => {
    const d = tokens(SAMPLES.dockerfile!, "dockerfile");
    expect(d).toEqual(expect.arrayContaining(["comment:# Build stage", "keyword:FROM", "keyword:AS", "keyword:RUN", "attr:--from", "variable:${PORT:-8080}", 'string:"node"']));
    expect(d.filter((t) => t === "keyword:RUN")).toHaveLength(1);
    expect(d).not.toContain("keyword:run");
  });
  it("TOML", () => {
    expect(tokens(SAMPLES.toml!, "toml")).toEqual(expect.arrayContaining(["tag:[package]", "property:name", 'string:"codelight"', "tag:[[bin]]", "string:'src/main.rs'", "number:2026-11-30T10:00:00Z", "constant:true"]));
  });
  it("Markdown: structure is coloured, prose stays plain", () => {
    const md = tokens(SAMPLES.markdown!, "md");
    expect(md).toEqual(expect.arrayContaining(["keyword:# Getting started", "type:**codelight.js**", "string:`npm i codelight.js`", "function:[docs](https://example.com/docs)", "meta:```js"]));
    expect(md).not.toContain("keyword:with");
    expect(md.some((t) => t.startsWith("number:") || t.startsWith("operator:"))).toBe(false);
  });
  it("GraphQL", () => {
    expect(tokens(SAMPLES.graphql!, "gql")).toEqual(expect.arrayContaining(["keyword:query", "variable:$id", "type:ID", "meta:@include", "operator:...", "keyword:implements", "property:title"]));
  });
  it("PowerShell", () => {
    expect(tokens(SAMPLES.powershell!, "pwsh")).toEqual(expect.arrayContaining(["comment:<# Backs up the logs #>", "keyword:param", "type:[string]", "function:Get-ChildItem", "attr:-Path", "operator:-gt", "constant:$true", String.raw`string:"C:\logs"`]));
  });
  it("Terraform / HCL", () => {
    expect(tokens(SAMPLES.hcl!, "terraform")).toEqual(expect.arrayContaining(["keyword:resource", 'string:"aws_s3_bucket"', "property:bucket", "property:count", "keyword:variable", "type:string"]));
  });
});

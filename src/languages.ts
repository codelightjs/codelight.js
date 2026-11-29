import { defineLanguage, plain, type LanguageDef } from "./engine.js";
import { createMarkup, diff } from "./markup.js";
import type { Language } from "./types.js";

const C_COMMENTS: Pick<LanguageDef, "lineComment" | "blockComment"> = { lineComment: ["//"], blockComment: [["/*", "*/"]] };
const QUOTES = [{ open: '"' }, { open: "'" }];

/* ───────────────────────── JavaScript family ───────────────────────── */

const JS_KEYWORDS =
  "break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return super switch this throw try typeof var void while with yield async await of static get set from as";
const JS_CONSTANTS = "true false null undefined NaN Infinity";
const TS_KEYWORDS =
  " interface type enum implements namespace declare abstract readonly private protected public keyof infer is satisfies asserts module override unique";
const TS_TYPES = "string number boolean any unknown never void object symbol bigint";

// A JSX tag only where an expression can start, so `a < b` stays a comparison.
const JSX_TAG = { match: /(?<=(?:^|[(=?:,&|{}[>;]|\breturn)\s*)<\/?[A-Za-z][\w.:-]*(?=[\s/>]|$)/, type: "tag" as const };
const DECORATOR = { match: /@[A-Za-z_$][\w$.]*/, type: "meta" as const };

function js(ts: boolean, jsx: boolean): Language {
  return defineLanguage({
    ...C_COMMENTS,
    strings: [...QUOTES, { open: "`", multiline: true }],
    keywords: JS_KEYWORDS + (ts ? TS_KEYWORDS : ""),
    types: ts ? TS_TYPES : "",
    constants: JS_CONSTANTS,
    rules: [...(jsx ? [JSX_TAG] : []), DECORATOR],
    classNames: true,
  });
}

export const javascript = js(false, true);
export const typescript = js(true, false);
export const tsx = js(true, true);

export const json = defineLanguage({
  ...C_COMMENTS,
  strings: [{ open: '"' }],
  constants: "true false null",
  rules: [{ match: /"(?:[^"\\]|\\.)*"(?=\s*:)/, type: "property" }],
  calls: false,
});

/* ───────────────────────── Scripting ───────────────────────── */

export const python = defineLanguage({
  lineComment: ["#"],
  strings: [{ open: '"""', multiline: true }, { open: "'''", multiline: true }, ...QUOTES],
  keywords:
    "and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case",
  constants: "True False None",
  variables: "self cls",
  types: "int float str bool list dict set tuple bytes object Exception",
  rules: [
    { match: /(?<=^\s*)@[\w.]+/, type: "meta" },
    { match: /[rRbBuUfF]{1,2}(?=["'])/, type: "string" },
  ],
  classNames: true,
});

export const bash = defineLanguage({
  strings: [{ open: '"', multiline: true }, { open: "'", escape: false, multiline: true }],
  keywords:
    "if then else elif fi for while until do done case esac in function select return exit break continue local export readonly declare unset source alias time",
  builtins:
    "echo cd printf read set shift test eval exec trap pwd ls cat grep sed awk find mkdir rm cp mv chmod chown touch curl wget tar sudo git npm npx pnpm yarn bun node deno python python3 pip pip3 docker kubectl ssh make brew apt apt-get",
  rules: [
    { match: /(?<=^|\s)#.*/, type: "comment" },
    { match: /\$(?:\{[^}]*\}|[A-Za-z_]\w*|[\d@#?$!*-])/, type: "variable" },
    { match: /(?<=^\s*(?:(?:export|local|declare|readonly)\s+)?)[A-Za-z_]\w*(?==)/, type: "variable" },
    { match: /(?<=\s)--?[A-Za-z][\w-]*/, type: "attr" },
  ],
  identifier: /[A-Za-z_][\w-]*/,
  calls: false,
});

export const ruby = defineLanguage({
  lineComment: ["#"],
  strings: [{ open: '"', multiline: true }, { open: "'", multiline: true }],
  keywords:
    "alias and begin break case class def defined? do else elsif end ensure for if in module next not or redo rescue retry return self super then undef unless until when while yield require require_relative include extend attr_accessor attr_reader attr_writer private protected public lambda proc",
  builtins: "puts print p raise",
  constants: "true false nil",
  rules: [
    { match: /@{1,2}[A-Za-z_]\w*|\$[A-Za-z_]\w*/, type: "variable" },
    { match: /(?<![:\w]):[A-Za-z_]\w*[?!]?/, type: "constant" },
  ],
  identifier: /[A-Za-z_]\w*[?!]?/,
  classNames: true,
});

export const php = defineLanguage({
  lineComment: ["//", "#"],
  blockComment: [["/*", "*/"]],
  strings: [{ open: '"', multiline: true }, { open: "'", multiline: true }],
  keywords:
    "abstract and array as break callable case catch class clone const continue declare default do echo else elseif empty enddeclare endfor endforeach endif endswitch endwhile enum extends final finally fn for foreach function global goto if implements include include_once instanceof insteadof interface isset list match namespace new or print private protected public readonly require require_once return static switch throw trait try unset use var while xor yield",
  constants: "true false null TRUE FALSE NULL",
  types: "int float string bool void mixed never object iterable",
  rules: [
    { match: /<\?(?:php|=)?|\?>/, type: "meta" },
    { match: /\$[A-Za-z_]\w*/, type: "variable" },
  ],
  classNames: true,
});

/* ───────────────────────── Systems and JVM ───────────────────────── */

export const go = defineLanguage({
  ...C_COMMENTS,
  strings: [{ open: '"' }, { open: "'" }, { open: "`", escape: false, multiline: true }],
  keywords:
    "break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var",
  constants: "true false nil iota",
  types:
    "string int int8 int16 int32 int64 uint uint8 uint16 uint32 uint64 uintptr float32 float64 complex64 complex128 bool byte rune error any",
  builtins: "append cap close copy delete len make new panic print println recover",
  classNames: false,
});

export const rust = defineLanguage({
  ...C_COMMENTS,
  strings: [{ open: '"', multiline: true }, { open: "'" }],
  keywords:
    "as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait type unsafe use where while",
  constants: "true false None",
  types: "i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 bool char str",
  rules: [
    { match: /#!?\[[^\]]*\]/, type: "meta" },
    { match: /'[A-Za-z_]\w*(?!')/, type: "keyword" },
    { match: /[A-Za-z_]\w*!(?=\s*[([{])/, type: "function" },
  ],
  classNames: true,
});

export const java = defineLanguage({
  ...C_COMMENTS,
  strings: [{ open: '"""', multiline: true }, ...QUOTES],
  keywords:
    "abstract assert break case catch class const continue default do else enum extends final finally for goto if implements import instanceof interface native new package private protected public return static strictfp super switch synchronized this throw throws transient try volatile while var record sealed permits yield",
  types: "boolean byte char double float int long short void",
  constants: "true false null",
  rules: [{ match: /@[A-Za-z_]\w*/, type: "meta" }],
  classNames: true,
});

const C_KEYWORDS =
  "auto break case const continue default do else enum extern for goto if inline register restrict return sizeof static struct switch typedef union volatile while";
const C_TYPES =
  "char double float int long short signed unsigned void bool size_t ssize_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t FILE";
const PREPROCESSOR = [
  { match: /(?<=^\s*#\s*include\s*)<[^>]*>/, type: "string" as const },
  { match: /(?<=^\s*)#\s*[A-Za-z]+/, type: "meta" as const },
];

export const c = defineLanguage({
  ...C_COMMENTS,
  strings: QUOTES,
  keywords: C_KEYWORDS,
  types: C_TYPES,
  constants: "NULL true false",
  rules: PREPROCESSOR,
});

export const cpp = defineLanguage({
  ...C_COMMENTS,
  strings: QUOTES,
  keywords:
    C_KEYWORDS +
    " class namespace template typename public private protected virtual override final new delete this try catch throw using operator friend explicit constexpr consteval noexcept auto decltype static_cast dynamic_cast reinterpret_cast const_cast co_await co_return co_yield concept requires mutable",
  types: C_TYPES + " string vector map unordered_map set array unique_ptr shared_ptr optional",
  constants: "nullptr NULL true false",
  rules: PREPROCESSOR,
  classNames: true,
});

export const csharp = defineLanguage({
  ...C_COMMENTS,
  strings: [{ open: '@"', close: '"', escape: false, multiline: true }, { open: '$"', close: '"' }, ...QUOTES],
  keywords:
    "abstract as base break case catch checked class const continue default delegate do else enum event explicit extern finally fixed for foreach goto if implicit in interface internal is lock namespace new operator out override params private protected public readonly ref return sealed sizeof stackalloc static struct switch this throw try typeof unchecked unsafe using virtual volatile while async await var record get set init yield where when",
  types: "bool byte char decimal double float int long object sbyte short string uint ulong ushort void dynamic",
  constants: "true false null",
  classNames: true,
});

/* ───────────────────────── Data and web ───────────────────────── */

export const sql = defineLanguage({
  lineComment: ["--"],
  blockComment: [["/*", "*/"]],
  strings: [
    { open: "'", escape: false },
    { open: '"', escape: false, type: "property" },
    { open: "`", escape: false, type: "property" },
  ],
  keywords:
    "select from where and or not insert into values update set delete create table alter drop index primary key foreign references join left right inner outer full cross on as group by order having limit offset union all distinct case when then else end is in like ilike between exists default constraint unique check view begin commit rollback transaction returning with recursive if desc asc add column grant revoke cascade truncate database schema explain using natural over partition window",
  constants: "null true false",
  types:
    "int integer bigint smallint serial bigserial varchar char text boolean bool date time timestamp timestamptz interval decimal numeric float real double precision uuid json jsonb blob bytea",
  caseInsensitive: true,
});

export const css = defineLanguage({
  blockComment: [["/*", "*/"]],
  strings: QUOTES,
  rules: [
    { match: /@[\w-]+/, type: "keyword" },
    { match: /#[\da-fA-F]{3,8}(?![\w-])/, type: "number" },
    { match: /(?:--|-?[A-Za-z])[\w-]*(?=\s*:(?!:)[^{};]*(?:[;})]|$))/, type: "property" },
    { match: /[.#][A-Za-z_-][\w-]*/, type: "type" },
    { match: /::?[A-Za-z-]+/, type: "attr" },
    { match: /!\s*important/, type: "keyword" },
  ],
  identifier: /-?[A-Za-z_][\w-]*/,
});

export const yaml = defineLanguage({
  strings: [{ open: '"' }, { open: "'", escape: false }],
  constants: "true false null yes no on off ~",
  caseInsensitive: true,
  rules: [
    { match: /(?<=^|\s)#.*/, type: "comment" },
    { match: /^(?:---|\.\.\.)(?=\s*$)/, type: "meta" },
    { match: /[^\s#:'"[\]{},-][^#:]*?(?=:(?:\s|$))|(?<=^\s*-\s+)[^\s#:'"[\]{},][^#:]*?(?=:(?:\s|$))/, type: "property" },
    { match: /[&*][\w-]+/, type: "variable" },
    { match: /!!?[\w-]+/, type: "type" },
  ],
  identifier: /[A-Za-z_][\w-]*/,
  calls: false,
});

export const html = createMarkup({ script: javascript, style: css });

export { diff, plain };

/* ───────────────────────── Registry ───────────────────────── */

const registry = new Map<string, Language>(
  Object.entries({
    javascript,
    typescript,
    tsx,
    json,
    python,
    bash,
    ruby,
    php,
    go,
    rust,
    java,
    c,
    cpp,
    csharp,
    sql,
    css,
    yaml,
    html,
    diff,
    text: plain,
  }),
);

const aliases = new Map<string, string>(
  Object.entries({
    js: "javascript",
    jsx: "javascript",
    mjs: "javascript",
    cjs: "javascript",
    node: "javascript",
    ts: "typescript",
    mts: "typescript",
    cts: "typescript",
    jsonc: "json",
    json5: "json",
    py: "python",
    python3: "python",
    sh: "bash",
    shell: "bash",
    zsh: "bash",
    shellscript: "bash",
    console: "bash",
    terminal: "bash",
    rb: "ruby",
    golang: "go",
    rs: "rust",
    h: "c",
    "c++": "cpp",
    cc: "cpp",
    cxx: "cpp",
    hpp: "cpp",
    cs: "csharp",
    "c#": "csharp",
    postgres: "sql",
    postgresql: "sql",
    mysql: "sql",
    sqlite: "sql",
    plsql: "sql",
    scss: "css",
    less: "css",
    yml: "yaml",
    xml: "html",
    svg: "html",
    xhtml: "html",
    vue: "html",
    svelte: "html",
    patch: "diff",
    plaintext: "text",
    txt: "text",
    "": "text",
  }),
);

/** The language for a name or alias (`ts`, `py`, `sh`…), or undefined if it isn't known. */
export function getLanguage(name: string | undefined): Language | undefined {
  const key = (name ?? "").trim().toLowerCase();
  return registry.get(key) ?? registry.get(aliases.get(key) ?? "");
}

/** Adds a language, or replaces a built-in one. */
export function registerLanguage(name: string, language: Language, alias: string[] = []): void {
  registry.set(name.toLowerCase(), language);
  for (const a of alias) aliases.set(a.toLowerCase(), name.toLowerCase());
}

/** The names of every registered language. */
export function listLanguages(): string[] {
  return [...registry.keys()];
}

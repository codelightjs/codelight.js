// Automatic language detection for code that has no language tag.
//
// 1. Sure signs on the first line settle it at once: a shebang, `<?php`, `<?xml`, `diff --git`, an
//    HTTP request line, `pragma solidity`, a Mermaid diagram type…
// 2. Otherwise every language scores points for patterns that are typical of it, counted on the first
//    100 lines. Each pattern counts at most 3 times, so one repeated line can't win on its own.
// 3. The best score wins only if it's clearly ahead of the best language from another family.
//    If not, the answer is "plaintext": no colours is better than wrong colours.

import type { Detector } from "./detector.js";
import type { Language } from "./types.js";

/** [pattern, points]. Patterns are matched per line (`m` flag). */
type Rule = [RegExp, number];

interface Spec {
  /** Languages in one family (TypeScript and JavaScript, C++ and C, SCSS and CSS) share a base. */
  base?: string;
  rules: Rule[];
}

const SPECS: Record<string, Spec> = {
  javascript: {
    rules: [
      [/\b(?:const|let)\s+[\w$]+\s*=/m, 2],
      [/\b(?:const|let)\s+\{[\w$\s,:]+\}\s*=/m, 3],
      [/=>/m, 1],
      [/\bfunction\s*[\w$]*\s*\([^)]*\)\s*\{/m, 3],
      [/\bconsole\.\w+\(/m, 4],
      [/^\s*(?:import|export)\b[^;\n]*\bfrom\s+["']/m, 4],
      [/^\s*export\s+(?:default|const|function|class|async)\b/m, 3],
      [/\brequire\(["']/m, 3],
      [/\bmodule\.exports\b/m, 5],
      [/\b(?:document|window)\.\w/m, 3],
      [/[^=!]===?[^=]|!==/m, 1],
      [/===|!==/m, 2],
      [/\bawait\s+[\w$.]+\(/m, 1],
      [/\bnew\s+(?:Promise|Map|Set|Error|Date)\b/m, 2],
      [/\b(?:undefined|null)\b/m, 1],
      [/\bJSON\.(?:parse|stringify)\(/m, 3],
      [/\.(?:then|map|filter|forEach|reduce|addEventListener)\(/m, 2],
      [/\buse(?:State|Effect|Ref|Memo|Callback)\(/m, 4],
      [/;\s*$/m, 0.5],
      [/\bclassName=|\s[a-z]\w*=\{[^}]*\}/m, 4],
    ],
  },
  typescript: {
    base: "javascript",
    rules: [
      [/^\s*(?:export\s+)?interface\s+\w+(?:<[^>]*>)?\s*(?:extends\s+[\w<>, .]+)?\{/m, 4],
      [/^\s*(?:export\s+)?type\s+\w+(?:<[^>]*>)?\s*=/m, 4],
      [/[\w)\]?]\s*:\s*(?:string|number|boolean|void|any|unknown|never|Promise<|Record<|Array<)/m, 4],
      [/\bas\s+(?:const|string|number|unknown|any|[A-Z]\w*)\b/m, 2],
      [/\bimport\s+type\b/m, 5],
      [/\b\w+\?:\s/m, 2],
      [/\breadonly\s+\w/m, 2],
      [/\b(?:private|public|protected)\s+(?:readonly\s+)?\w+\s*[:(=]/m, 2],
      [/\benum\s+\w+\s*\{/m, 1],
      [/<(?:string|number|boolean|[A-Z]\w*)(?:\[\])?>\(/m, 2],
    ],
  },
  json: {
    rules: [
      [/^\s*"[^"\n]*"\s*:\s*(?:["{[\d-]|true\b|false\b|null\b)/m, 3],
      [/^\s*[{[]\s*$/m, 1],
      [/^\s*[}\]],?\s*$/m, 1],
    ],
  },
  python: {
    rules: [
      [/^\s*(?:async\s+)?def\s+\w+\s*\([^)]*\)?\s*(?:->\s*[^:]+)?:\s*(?:#.*)?$/m, 6],
      [/^\s*from\s+[\w.]+\s+import\s/m, 5],
      [/^\s*import\s+[a-z_][\w.]*(?:\s+as\s+\w+)?(?:\s*,\s*[\w.]+)*\s*$/m, 2],
      [/^\s*(?:if|elif|while|for|with|try|except|else|finally)\b[^\n]*:\s*(?:#.*)?$/m, 2],
      [/^\s*class\s+\w+(?:\([^)]*\))?:\s*$/m, 5],
      [/\belif\b/m, 4],
      [/\bexcept\b(?:\s+\w+)?/m, 3],
      [/\bself\.\w/m, 1.5],
      [/\b(?:None|True|False)\b/m, 2],
      [/__\w+__/m, 3],
      [/\bf["'][^"'\n]*\{/m, 3],
      [/\blambda\s+\w*\s*:/m, 3],
      [/\b(?:not\s+in|is\s+not|is\s+None)\b/m, 4],
      [/\bprint\(/m, 1],
      [/\brange\(|\blen\(|\benumerate\(/m, 2],
      [/^\s*"""/m, 3],
      [/\[[^\]\n]*\bfor\s+\w+\s+in\b[^\]\n]*\]/m, 5],
      [/^\s*@\w+(?:\.\w+)*(?:\(.*\))?\s*$/m, 1],
    ],
  },
  bash: {
    rules: [
      [/^\s*(?:if|elif|while)\s+\[\[?\s/m, 5],
      [/^\s*fi\s*$/m, 5],
      [/;\s*then\s*$|^\s*then\s*$/m, 3],
      [/^\s*done\b/m, 3],
      [/;\s*do\s*$/m, 3],
      [/\besac\b/m, 5],
      [/\becho\s/m, 2],
      [/^\s*export\s+[A-Za-z_]+=/m, 3],
      [/\bset\s+-[euxo]+\b/m, 5],
      [/"\$@"|"\$\{?\d|\$#\b/m, 4],
      [/\blocal\s+\w+=/m, 4],
      [/^\s*(?:function\s+)?[\w-]+\s*\(\)\s*\{/m, 3],
      [/2>&1|>\s*\/dev\/null/m, 4],
      [/"\$\{?\w+\}?"/m, 2],
      [/\$\(\s*[a-z]/m, 2],
      [/^\s*(?:sudo|apt(?:-get)?|brew|chmod|mkdir|cd|rm|cp|mv|curl|wget|git|npm|grep|sed|awk|tar)\s/m, 1.5],
      [/^\s*[A-Za-z_]\w*=(?:["'$(]|\w)/m, 1],
      [/\|\|\s*(?:exit|return)\b/m, 3],
    ],
  },
  shellsession: {
    rules: [
      [/^(?:\([\w.-]+\)\s*)?\$\s+\S/m, 6],
      [/^PS\s+[A-Za-z]:\\[^>\n]*>\s*\S/m, 6],
      [/^[\w.-]+@[\w.-]+:[^$#\n]*[$#]\s+\S/m, 6],
    ],
  },
  ruby: {
    rules: [
      [/^\s*def\s+(?:self\.)?[\w?!=]+(?:\([^)]*\))?\s*$/m, 4],
      [/^\s*end\s*$/m, 1.5],
      [/\bdo\s*\|[^|]*\|/m, 5],
      [/\battr_(?:accessor|reader|writer)\b/m, 6],
      [/^\s*require(?:_relative)?\s+["']/m, 3],
      [/\bputs\s/m, 3],
      [/\.each(?:_with_index)?\b/m, 2],
      [/^\s*@\w+\s*=/m, 2],
      [/\bunless\b/m, 3],
      [/\belsif\b/m, 6],
      [/^\s*class\s+[A-Z]\w*\s*<\s*[A-Z][\w:]*/m, 6],
      [/^\s*module\s+[A-Z]\w*\s*$/m, 3],
      [/#\{[^}]+\}/m, 2],
      [/\b\w+:\s+\w/m, 0.5],
      [/(?:^|[\s(,])\w+[?!](?:\s|$|\))/m, 1],
      [/\b(?:has_many|belongs_to|validates|before_action)\b/m, 6],
    ],
  },
  php: {
    rules: [
      [/\$this->/m, 6],
      [/\$\w+\s*=[^=]/m, 2],
      [/\$\w+->\w/m, 4],
      [/^\s*namespace\s+[\w\\]+;/m, 5],
      [/^\s*use\s+[A-Z][\w\\]*\\\w+;/m, 5],
      [/\b(?:public|private|protected)\s+(?:static\s+)?function\b/m, 6],
      [/\bfunction\s+\w+\s*\([^)]*\$/m, 4],
      [/::class\b/m, 3],
      [/=>\s*\$/m, 3],
      [/\becho\s+["'$]/m, 2],
    ],
  },
  go: {
    rules: [
      [/^package\s+\w+\s*$/m, 4],
      [/\bfunc\s+(?:\([^)]*\)\s*)?\w+\s*\(/m, 3],
      [/\b\w+\s*:=/m, 4],
      [/\bfmt\.\w+\(/m, 6],
      [/\berr\s*!=\s*nil\b/m, 7],
      [/^import\s+(?:\(\s*$|")/m, 5],
      [/^\s*"[\w./-]+"\s*$/m, 1],
      [/\b(?:chan|go\s+func|defer)\b/m, 3],
      [/^type\s+\w+\s+(?:struct|interface)\s*\{/m, 6],
      [/\[\](?:string|int|byte|\*?\w+)\b/m, 2],
      [/\bfunc\s*\([^)]*\)\s*\w*\s*\{/m, 1],
      [/\bnil\b/m, 1],
    ],
  },
  rust: {
    rules: [
      [/\bfn\s+\w+(?:<[^>]*>)?\s*\(/m, 4],
      [/\blet\s+mut\b/m, 6],
      [/^\s*use\s+(?:std|crate|super|self)::/m, 7],
      [/\bimpl\b(?:<[^>]*>)?\s+[\w:<>]+/m, 4],
      [/\b(?:println|vec|format|panic|assert(?:_eq)?|eprintln|write(?:ln)?)!\(/m, 6],
      [/&(?:mut\s+)?self\b/m, 6],
      [/\bmatch\s+[\w.&]+\s*\{/m, 3],
      [/\bpub(?:\(crate\))?\s+(?:fn|struct|enum|mod|trait)\b/m, 3],
      [/->\s*(?:Self|Result|Option|Vec|String|&str|bool|usize)\b/m, 3],
      [/\b(?:Ok|Err|Some)\(/m, 2],
      [/#\[(?:derive|test|cfg)\b/m, 7],
      [/\bString::from\(|\.unwrap\(\)|\.to_string\(\)/m, 5],
      [/[(,=]\s*(?:move\s+)?\|\w+(?:,\s*\w+)*\|\s*[\w{&]/m, 3],
      [/\.(?:iter|into_iter|collect|clone|as_str)\(\)/m, 4],
      [/\b(?:Vec|HashMap|Box|Rc|Arc|Option|Result)</m, 3],
    ],
  },
  zig: {
    rules: [
      [/@import\("/m, 12],
      [/\)\s*\|\*?\w+(?:,\s*\w+)*\|/m, 4],
      [/\bcatch\s*\|\w+\|/m, 5],
      [/\bpub\s+fn\b/m, 1],
      [/\bconst\s+\w+\s*=\s*(?:struct|enum|union)\s*\{/m, 5],
      [/\bcomptime\b|\berrdefer\b/m, 7],
      [/!void\b|\[\]const\s+u8\b/m, 6],
      [/\bstd\.(?:debug|mem|heap|fmt)\./m, 6],
      [/\.\{[^}]*\}/m, 2],
      [/\btry\s+\w/m, 1],
    ],
  },
  java: {
    rules: [
      [/\b(?:public|private|protected)\s+(?:static\s+)?(?:final\s+)?(?:class|void|int|String|boolean|record)\b/m, 3],
      [/\bSystem\.(?:out|err)\.print/m, 8],
      [/^import\s+java(?:x)?\./m, 8],
      [/^import\s+(?:static\s+)?[\w.]+(?:\.\*)?;\s*$/m, 3],
      [/^package\s+[\w.]+;/m, 6],
      [/\bString\[\]|\bList<\w+>|\bMap<\w+,/m, 2],
      [/@Override\b/m, 5],
      [/\bnew\s+\w+(?:<[^>]*>)?\(/m, 1],
      [/\bfinal\s+\w+(?:<[^>]*>)?\s+\w+\s*=/m, 2],
      [/\bthrows\s+\w+/m, 4],
      [/\.stream\(\)|\bOptional<|\bvar\s+\w+\s*=\s*new\b/m, 2],
    ],
  },
  csharp: {
    rules: [
      [/^\s*using\s+System\b/m, 8],
      [/^\s*using\s+[\w.]+;\s*$/m, 3],
      [/^\s*namespace\s+[\w.]+\s*[;{]?\s*$/m, 3],
      [/\bConsole\.Write/m, 8],
      [/\{\s*get;\s*(?:(?:private\s+)?set;|init;)?\s*\}/m, 8],
      [/\b(?:public|private|internal|protected)\s+(?:static\s+)?(?:async\s+)?(?:Task|void|string|int|bool|decimal|record)\b/m, 3],
      [/\$"[^"]*\{/m, 4],
      [/\.(?:Where|Select|OrderBy|OrderByDescending|FirstOrDefault|ToList|ToListAsync|Any)\(/m, 4],
      [/^\s*\[\w+(?:\(.*\))?\]\s*$/m, 2],
      [/\bvar\s+\w+\s*=\s*(?:new|await)\b/m, 2],
      [/\bstring\??\s+\w+/m, 1],
    ],
  },
  c: {
    rules: [
      [/^\s*#include\s*[<"][\w/.]+\.h[>"]/m, 5],
      [/\bprintf\(|\bfprintf\(|\bscanf\(/m, 3],
      [/\bint\s+main\s*\(/m, 3],
      [/\b(?:malloc|calloc|free|sizeof|memcpy|strlen)\(/m, 3],
      [/\bNULL\b/m, 2],
      [/^\s*#(?:define|ifndef|ifdef|endif|pragma)\b/m, 3],
      [/\bchar\s*\*|\bconst\s+char\b/m, 3],
      [/\btypedef\s+(?:struct|enum|unsigned|int)\b/m, 4],
      [/\bstruct\s+\w+\s*\*?\s*\w+/m, 1],
      [/\b(?:unsigned|size_t|uint\d+_t)\b/m, 2],
      [/->\w/m, 1],
    ],
  },
  cpp: {
    base: "c",
    rules: [
      [/^\s*#include\s*<[a-z_]+>/m, 6],
      [/\bstd::/m, 6],
      [/\b(?:cout|cin|cerr|endl)\b/m, 4],
      [/\btemplate\s*</m, 5],
      [/\bnamespace\s+\w+|\busing\s+namespace\b/m, 3],
      [/\bnullptr\b/m, 5],
      [/\bconst\s+[\w:<>]+&/m, 3],
      [/\b(?:virtual|override|constexpr|noexcept)\b/m, 3],
      [/\bauto\s+[\w&]+\s*[=:]/m, 2],
      [/\bclass\s+\w+\s*(?::\s*public\b)?/m, 1],
    ],
  },
  sql: {
    rules: [
      [/^\s*SELECT\s/im, 4],
      [/\bselect\s[\s\S]{0,300}?\bfrom\s+[\w."]/i, 4],
      [/\b(?:INSERT\s+INTO|CREATE\s+(?:TABLE|INDEX|VIEW|UNIQUE)|UPDATE\s+\w+\s+SET|DELETE\s+FROM|ALTER\s+TABLE|DROP\s+TABLE)\b/im, 7],
      [/\b(?:JOIN|GROUP\s+BY|ORDER\s+BY|HAVING|LIMIT|UNION)\b/m, 3],
      [/\bWHERE\s/m, 2],
      [/\b(?:VARCHAR|INTEGER|PRIMARY\s+KEY|NOT\s+NULL|REFERENCES|TIMESTAMP)\b/im, 4],
      [/\b(?:COUNT|SUM|AVG|COALESCE)\(/m, 2],
      [/^\s*--\s/m, 1],
    ],
  },
  css: {
    rules: [
      [/^\s*-{0,2}[a-z][\w-]*\s*:\s*[^;{}\n]+;\s*$/m, 2],
      [/^\s*[.#:]?[\w-][^{};=()\n]*\{\s*$/m, 1],
      [/@(?:media|keyframes|font-face|supports|import\s+(?:url|["']))/m, 5],
      [/:root\s*\{/m, 6],
      [/var\(--/m, 5],
      [/\b\d*\.?\d+(?:px|rem|em|vh|vw|fr|deg)\b/m, 2],
      [/!important\b/m, 4],
      [/::?(?:hover|focus|before|after|first-child|last-child|nth-child|not)\b/m, 3],
      [/\b(?:display|margin|padding|color|background|font-size|border|grid-template-columns)\s*:/m, 2],
    ],
  },
  scss: {
    base: "css",
    rules: [
      [/^\s*\$[\w-]+\s*:/m, 6],
      [/@(?:mixin|include|extend|use|forward|each|if|function|return)\b/m, 6],
      [/&(?::|\.|-|__|\[)/m, 5],
      [/^\s*\/\/\s/m, 2],
      [/#\{\$/m, 5],
    ],
  },
  yaml: {
    rules: [
      [/^\s*[\w.-]+:\s*$/m, 1],
      [/^\s*[\w.-]+:\s+[^\s{;=][^;]*$/m, 1.5],
      [/^\s*-\s+[\w.-]+:\s/m, 3],
      [/^\s*-\s+["'\w]/m, 1],
      [/^---\s*$/m, 2],
      [/^\s*[\w.-]+:\s*[|>][-+]?\s*$/m, 5],
      [/^\s*(?:on|jobs|steps|runs-on|uses|services|apiVersion|kind|metadata|spec|image|version):/m, 4],
      [/:\s+(?:true|false|null|~|\d+)\s*$/m, 1],
    ],
  },
  markdown: {
    rules: [
      [/^#{1,6}\s+\S/m, 1],
      [/^#{2,6}\s+\S/m, 2],
      [/\[[^\]\n]+\]\([^)\n]+\)/m, 4],
      [/\*\*[^*\n]+\*\*/m, 3],
      [/^\s*[-*]\s+\[[ xX]\]\s/m, 5],
      [/^```/m, 5],
      [/^>\s+\S/m, 2],
      [/`[^`\n]+`/m, 1.5],
      [/^\s*(?:\d+\.|[-*+])\s+[A-Za-z`*[]/m, 1],
      [/^\|.*\|\s*$/m, 3],
      [/^[A-Z][^{}();=<>\n]{30,}[.!?:]\s*$/m, 2],
      [/^(?:={3,}|-{3,})\s*$/m, 1],
    ],
  },
  xml: {
    rules: [
      [/<\/[\w:-]+>/m, 3],
      [/<[\w:-]+(?:\s+[\w:@.-]+(?:="[^"]*")?)+\s*\/?>/m, 3],
      [/^\s*<[\w-]+[\s>/]/m, 2],
      [/<!--/m, 3],
      [/^\s*<\/?(?:html|head|body|div|span|p|a|ul|li|section|template|svg|script|style|link|meta|project|configuration)\b/m, 3],
    ],
  },
  diff: {
    rules: [
      [/^@@ -\d+(?:,\d+)? \+\d+/m, 8],
      [/^(?:---|\+\+\+)\s+(?:a\/|b\/|\S+\.\w+)/m, 6],
      [/^[+-][^+-]/m, 0.5],
      [/^index [0-9a-f]+\.\.[0-9a-f]+/m, 6],
    ],
  },
  kotlin: {
    rules: [
      [/\bfun\s+(?:<[^>]+>\s*)?[\w.]+\s*\(/m, 6],
      [/\bval\s+\w+/m, 3],
      [/\bvar\s+\w+\s*:\s*[A-Z]/m, 1],
      [/\bdata\s+class\b/m, 6],
      [/\bwhen\s*(?:\([^)]*\))?\s*\{/m, 4],
      [/\b(?:companion\s+object|suspend\s+fun|lateinit\s+var|sealed\s+class)\b/m, 7],
      [/\?\.\w+|\?:\s/m, 1],
      [/^import\s+(?:kotlinx?|android|io\.ktor|androidx)\./m, 7],
      [/\bprintln\(/m, 1],
      [/\boverride\s+fun\b/m, 4],
      [/\blistOf\(|\bmapOf\(|\bmutableListOf\(/m, 6],
    ],
  },
  swift: {
    rules: [
      [/\bfunc\s+\w+\s*(?:<[^>]*>)?\s*\(/m, 3],
      [/\bfunc\s+\w+\s*\([^)]*\w+:\s*[A-Z[]/m, 3],
      [/\b(?:guard\s+let|if\s+let|guard\s+.*\belse\s*\{)/m, 6],
      [/^import\s+(?:SwiftUI|Foundation|UIKit|Combine|XCTest)\b/m, 8],
      [/@(?:State|Published|MainActor|ObservedObject|Binding|main|StateObject|Environment)\b/m, 5],
      [/\b(?:let|var)\s+\w+\s*:\s*\[?[A-Z]\w*\]?\??\s*[={]?/m, 1.5],
      [/\\\(\w/m, 4],
      [/->\s*(?:some\s+)?[A-Z]\w*\s*\{/m, 2],
      [/\bstruct\s+\w+\s*:\s*\w+/m, 3],
      [/\bsome\s+[A-Z]\w*|\bvar\s+body\s*:/m, 6],
      [/\bprint\(/m, 0.5],
    ],
  },
  dockerfile: {
    rules: [
      [/^FROM\s+[\w./:@${}-]+(?:\s+AS\s+\w+)?\s*$/im, 6],
      [/^(?:RUN|COPY|ADD|WORKDIR|EXPOSE|ENV|ENTRYPOINT|CMD|ARG|USER|LABEL|VOLUME|HEALTHCHECK)\s/m, 4],
    ],
  },
  toml: {
    rules: [
      [/^\[\[[\w.-]+\]\]\s*$/m, 7],
      [/^\[[\w."-]+\]\s*$/m, 2],
      [/^[\w.-]+\s*=\s*["'[{]/m, 3],
      [/^\[(?:package|dependencies|dev-dependencies|tool\.[\w-]+|build-system|project|workspace|features)\]/m, 6],
      [/^\s*\w+\s*=\s*\{\s*\w+\s*=/m, 3],
    ],
  },
  graphql: {
    rules: [
      [/^\s*(?:query|mutation|subscription|fragment)\b\s*\w*\s*(?:\([^)]*\))?\s*(?:on\s+\w+\s*)?\{/m, 7],
      [/^\s*(?:type|input)\s+\w+\s*(?:implements\s+[\w&\s]+)?\{/m, 4],
      [/\b(?:ID|String|Int|Boolean|Float)!/m, 6],
      [/\$\w+\s*:\s*\[?[A-Z]\w*!?/m, 6],
      [/^\s*\.\.\.\s*(?:on\s+)?\w+/m, 4],
      [/^\s*\w+(?:\([^)]*\))?\s*:\s*\[?[A-Z]\w*!?\]?!?\s*$/m, 2],
      [/^\s*(?:schema|scalar|union|directive|extend\s+type)\s/m, 3],
      [/^\s*[a-z]\w*(?:\([^)]*\))?\s*\{\s*$/m, 1],
    ],
  },
  powershell: {
    rules: [
      [/\b(?:Get|Set|New|Remove|Write|Import|Export|Invoke|Test|Start|Stop|Copy|Move|Where|ForEach|Select|Sort|Out|Add|Compress|ConvertTo|ConvertFrom)-[A-Z]\w+/m, 7],
      [/\s-(?:eq|ne|gt|lt|ge|le|like|notlike|match|and|or|not|contains)\s/m, 5],
      [/\[(?:string|int|switch|Parameter|CmdletBinding|DateTime|bool|array|hashtable)\b[^\]\n]*\]/m, 5],
      [/\bparam\s*\(/m, 4],
      [/\$_\b|\$PSItem\b|\$env:\w/m, 5],
      [/<#|#>/m, 5],
      [/\$(?:true|false|null)\b/m, 6],
      [/\$\w+\s*=/m, 1],
      [/\s-[A-Z]\w+\s/m, 2],
    ],
  },
  hcl: {
    rules: [
      [/^\s*(?:resource|data|module|variable|output|provider|locals|terraform)\s+(?:"[^"]*"\s*)*\{/m, 7],
      [/\b(?:var|local|module|data)\.\w+/m, 3],
      [/^\s*\w+\s*=\s*(?:"[^"]*"|\w|\[|\{)/m, 1],
      [/<<-?EOT\b/m, 3],
      [/^\s*\w+\s*\{\s*$/m, 1],
    ],
  },
  lua: {
    rules: [
      [/\blocal\s+\w+(?:\s*,\s*\w+)*\s*=/m, 4],
      [/\blocal\s+function\b/m, 7],
      [/^\s*function\s+[\w.:]+\s*\(/m, 2],
      [/\bthen\s*$/m, 1],
      [/^\s*end\s*[,)]?\s*$/m, 1],
      [/~=/m, 4],
      [/--\[\[|^\s*--\s/m, 2],
      [/\b(?:i?pairs|tostring|tonumber|setmetatable)\(/m, 6],
      [/\w\s*\.\.\s*["'\w]/m, 3],
      [/\belseif\b/m, 2],
      [/\bnil\b/m, 1],
      [/\bfor\s+\w+\s*=\s*\d+\s*,/m, 4],
    ],
  },
  dart: {
    rules: [
      [/^import\s+'(?:package|dart):/m, 8],
      [/\b(?:Widget|BuildContext|StatelessWidget|StatefulWidget|setState|MaterialApp|Scaffold)\b/m, 6],
      [/\bFuture<|\bStream<|\basync\s*\{/m, 3],
      [/@override\b/m, 5],
      [/\blate\s+(?:final\s+)?\w/m, 4],
      [/\brequired\s+this\.|\brequired\s+\w+\s+\w+/m, 5],
      [/\bfinal\s+\w+\s*=/m, 1],
      [/\bvoid\s+main\s*\(\s*\)/m, 2],
      [/'[^'\n]*\$\{?\w/m, 3],
    ],
  },
  elixir: {
    rules: [
      [/^\s*defmodule\s+[A-Z]/m, 9],
      [/^\s*defp?\s+\w+[?!]?(?:\(.*\))?\s*(?:when\s.*)?\bdo\s*$/m, 6],
      [/\|>/m, 3],
      [/\bfn\s+[\w,\s{}%]*->/m, 5],
      [/%\{/m, 3],
      [/\bdefp?\s+\w+.*,\s*do:/m, 6],
      [/\b(?:IO|Enum|Map|String|GenServer|Repo)\.\w+/m, 3],
      [/^\s*@(?:moduledoc|doc|spec|impl)\b/m, 6],
      [/\b(?:alias|import|use)\s+[A-Z]\w*(?:\.[A-Z]\w*)+/m, 2],
      [/:\w+/m, 0.5],
    ],
  },
  r: {
    rules: [
      [/\w\s*<-\s*\S/m, 5],
      [/\blibrary\(\w+\)|\brequire\(\w+\)/m, 7],
      [/\bfunction\s*\(/m, 1],
      [/%>%|%in%/m, 6],
      [/\bc\(/m, 3],
      [/\b(?:data\.frame|ggplot|aes|read\.csv|read_csv|summarise|mutate|group_by|tibble)\(/m, 6],
      [/\b(?:TRUE|FALSE|NA|NULL)\b/m, 2],
      [/\$\w+/m, 0.5],
    ],
  },
  julia: {
    rules: [
      [/^\s*function\s+\w+[!?]?\(.*\)\s*(?:::\s*\w+)?\s*$/m, 3],
      [/^\s*end\s*$/m, 1],
      [/#=/m, 7],
      [/::\s*(?:Int|Float|String|Vector|Array|Bool|Real|Number|AbstractFloat)/m, 4],
      [/^\s*using\s+\w+(?:\s*,\s*\w+)*\s*$/m, 4],
      [/\.(?:[+*\-/^]|==)|\w\.\(/m, 2],
      [/\bmutable\s+struct\b|\babstract\s+type\b/m, 7],
      [/\bfor\s+\w+\s+(?:in|=)\s+\d*:\w+/m, 3],
      [/\bprintln\(|\$\(\w/m, 1],
      [/\w!\(/m, 3],
    ],
  },
  haskell: {
    rules: [
      [/^\s*module\s+[A-Z][\w.]*(?:\s*\([^)]*\))?\s+where\b/m, 9],
      [/^[a-z]\w*'?\s*::\s/m, 6],
      [/^\s*import\s+(?:qualified\s+)?[A-Z][\w.]*/m, 4],
      [/^\s*data\s+[A-Z]\w*.*=/m, 4],
      [/\bderiving\s*\(?/m, 7],
      [/\bwhere\s*$/m, 2],
      [/\b(?:putStrLn|mapM_|foldr)\b|\bMaybe\s+[A-Z]|::\s*IO\b/m, 4],
      [/<\$>|<\*>|>>=/m, 5],
      [/^\s*instance\s+[A-Z]/m, 4],
      [/\s\$\s/m, 1],
    ],
  },
  nginx: {
    rules: [
      [/^\s*server\s*\{/m, 5],
      [/^\s*location\s+[~=^*]*\s*\S+\s*\{/m, 7],
      [/^\s*(?:listen|server_name|proxy_pass|root|try_files|ssl_certificate|add_header|proxy_set_header|return|gzip|index)\s+[^;\n]+;/m, 4],
      [/^\s*(?:upstream|http|events)\s*\w*\s*\{/m, 4],
      [/\$(?:host|remote_addr|uri|request_uri|scheme|http_\w+)\b/m, 5],
    ],
  },
  makefile: {
    rules: [
      [/^[\w./%$()-]+(?:\s+[\w./%$()-]+)*\s*:(?!=)[^=\n]*\n\t/m, 6],
      [/^\.PHONY\s*:/m, 9],
      [/\$\([A-Z_]+\)|\$\((?:shell|wildcard|patsubst|addprefix)\s/m, 3],
      [/^\w+\s*(?::|\?|\+)?=\s/m, 1.5],
      [/\$@|\$<|\$\^/m, 3],
      [/^\t\S/m, 0.5],
    ],
  },
  ini: {
    rules: [
      [/^\[[\w .:"/-]+\]\s*$/m, 3],
      [/^[\w.-]+\s*=\s*[^"'[{\s][^\n]*$/m, 1.5],
      [/^;/m, 4],
      [/^[A-Z][A-Z0-9_]*=\S/m, 2],
      [/^[\w.-]+\s*=\s*(?:on|off|yes|no|[a-z][\w.-]*)\s*$/m, 2],
    ],
  },
  protobuf: {
    rules: [
      [/^\s*message\s+\w+\s*\{/m, 6],
      [/^\s*(?:repeated|optional|required)\s+[\w.]+\s+\w+\s*=\s*\d+/m, 7],
      [/^\s*[\w.]+\s+\w+\s*=\s*\d+\s*;/m, 3],
      [/\brpc\s+\w+\s*\(/m, 7],
      [/^\s*service\s+\w+\s*\{/m, 3],
      [/^\s*option\s+\w+\s*=/m, 3],
    ],
  },
  solidity: {
    rules: [
      [/SPDX-License-Identifier/m, 3],
      [/\b(?:contract|library|interface)\s+\w+(?:\s+is\s+\w+)?\s*\{/m, 5],
      [/\bmapping\s*\(/m, 8],
      [/\baddress\b/m, 3],
      [/\buint(?:8|16|32|64|128|256)?\b/m, 4],
      [/\bmsg\.(?:sender|value)\b/m, 8],
      [/\bemit\s+\w+\(/m, 6],
      [/\b(?:external|public|internal|private)\s+(?:view|pure|payable|returns)\b/m, 6],
      [/\bevent\s+\w+\(/m, 4],
    ],
  },
  scala: {
    rules: [
      [/\bdef\s+\w+(?:\[[^\]]+\])?\s*(?:\([^)]*\))*\s*:\s*[A-Z]/m, 5],
      [/\bdef\s+\w+(?:\[[^\]]+\])?\s*(?:\([^)]*\))*\s*(?::\s*[\w[\]]+\s*)?=/m, 3],
      [/\bcase\s+class\b/m, 8],
      [/^\s*(?:sealed\s+)?trait\s+\w+/m, 4],
      [/^\s*object\s+\w+/m, 4],
      [/\bval\s+\w+\s*(?::\s*[\w[\]]+\s*)?=/m, 2],
      [/\b(?:extends|with)\s+\w+\s+with\b/m, 5],
      [/^import\s+[\w.]+\.(?:\{|_\s*$)/m, 5],
      [/\b(?:Seq|List|Option|Some|Future)(?:\[|\()/m, 3],
      [/\bmatch\s*\{|\bcase\s+\w+(?:\([^)]*\))?\s*=>/m, 4],
      [/\(_\.\w+|\b_\s*[+*-]\s*_\b|\._\d\b/m, 5],
      [/\bimplicit\b|\bgiven\b|\busing\s+\w+:/m, 4],
    ],
  },
  groovy: {
    rules: [
      [/\bdef\s+\w+\s*=/m, 3],
      [/^plugins\s*\{/m, 5],
      [/^\s*(?:implementation|testImplementation|api|compileOnly|runtimeOnly|classpath)\s*[('"]/m, 6],
      [/^\s*(?:id|apply\s+plugin:)\s*['"(]/m, 3],
      [/^\s*(?:dependencies|repositories|android|allprojects)\s*\{/m, 4],
      [/^\s*(?:pipeline|stages|agent|steps)\s*\{|\bstage\s*\(/m, 5],
      [/\bprintln\s+["'$]/m, 4],
      [/\{\s*\w+\s*->/m, 2],
      [/\b(?:mavenCentral|google)\(\)/m, 5],
    ],
  },
  nix: {
    rules: [
      [/^\s*\{[\w\s,?.<>{}]*\}:\s*$/m, 6],
      [/\bpkgs\.\w/m, 7],
      [/\b(?:mkShell|mkDerivation|stdenv|buildInputs|nativeBuildInputs|fetchFromGitHub)\b/m, 7],
      [/\bwith\s+[\w.]+;\s*/m, 4],
      [/\binherit\b/m, 5],
      [/\bimport\s+<\w+>/m, 7],
      [/^\s*[\w.-]+\s*=\s*[^;\n]*;\s*$/m, 0.5],
      [/^\s*let\s*$|^\s*in\s*$/m, 2],
    ],
  },
  cmake: {
    rules: [
      [/^\s*(?:project|add_executable|add_library|target_link_libraries|find_package|target_include_directories|add_subdirectory|include_directories|target_compile_features|install|enable_testing|add_test)\s*\(/im, 6],
      [/^\s*set\s*\(\s*[A-Z_]+/m, 3],
      [/\$\{[A-Z_]+\}/m, 2],
      [/\b(?:PUBLIC|PRIVATE|INTERFACE|REQUIRED)\b/m, 2],
      [/^\s*(?:if|foreach|endif|endforeach|endfunction|else|option|message)\s*\(/m, 3],
    ],
  },
  prisma: {
    rules: [
      [/^\s*model\s+\w+\s*\{/m, 4],
      [/^\s*(?:generator|datasource)\s+\w+\s*\{/m, 9],
      [/@(?:id|default|unique|relation|updatedAt|map|db\.\w+)\b/m, 6],
      [/@@(?:index|unique|map|id)\b/m, 7],
      [/^\s*\w+\s+(?:String|Int|DateTime|Boolean|Float|Decimal|Json|BigInt)\??(?:\[\])?(?:\s|$)/m, 4],
      [/\benv\("/m, 3],
      [/\b(?:autoincrement|now|cuid|uuid)\(\)/m, 5],
    ],
  },
  http: {
    rules: [
      [/^(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+(?:https?:\/\/|\/)\S*(?:\s+HTTP\/[\d.]+)?\s*$/m, 8],
      [/^HTTP\/\d(?:\.\d)?\s+\d{3}\b/m, 8],
      [/^(?:Content-Type|Authorization|Accept|Host|User-Agent|Content-Length|Cache-Control|Set-Cookie):\s/im, 3],
    ],
  },
  mermaid: {
    rules: [
      [/-->|-\.->|==>|->>|-->>/m, 3],
      [/^\s*%%/m, 4],
      [/^\s*\w+\s*(?:\[[^\]]+\]|\(\([^)]+\)\)|\{[^}]+\})/m, 2],
      [/^\s*(?:participant|actor|subgraph|section|state|classDef|style)\s/m, 4],
    ],
  },
  latex: {
    rules: [
      [/\\(?:documentclass|usepackage|begin|end)\{/m, 7],
      [/\\[a-zA-Z]+(?:\[[^\]]*\])?\{/m, 2],
      [/\\(?:frac|sqrt|section|subsection|label|ref|cite|textbf|emph|item|maketitle|alpha|sum|int)\b/m, 5],
      [/^\s*%\s/m, 1],
      [/\$[^$\n]+\$/m, 1],
    ],
  },
  vba: {
    rules: [
      [/^\s*(?:(?:Public|Private|Friend)\s+)?(?:Sub|Function|Property\s+(?:Get|Let|Set))\s+\w+\s*\(/m, 7],
      [/^\s*End\s+(?:Sub|Function|If|With|Select|Property)\b/m, 7],
      [/^\s*Dim\s+\w+/m, 7],
      [/^\s*Option\s+Explicit\b/m, 9],
      [/^\s*'/m, 2],
      [/\bThen\s*$/m, 3],
      [/\b(?:MsgBox|Debug\.Print|Worksheets|ActiveSheet|Range)\b/m, 5],
      [/\bAs\s+(?:String|Integer|Long|Double|Boolean|Object|Variant|Range|Worksheet|Currency|Date)\b/m, 6],
      [/^\s*Next\b/m, 3],
    ],
  },
};

/** Sure signs on the first line that isn't blank. */
const FIRST_LINE: [RegExp, string][] = [
  [/^#!.*\b(?:ba|z|k|da)?sh\b/, "bash"],
  [/^#!.*\bpython[\d.]*\b/, "python"],
  [/^#!.*\b(?:node|bun)\b/, "javascript"],
  [/^#!.*\bdeno\b/, "typescript"],
  [/^#!.*\bruby\b/, "ruby"],
  [/^#!.*\bphp\b/, "php"],
  [/^#!.*\b(?:pwsh|powershell)\b/, "powershell"],
  [/^#!.*\bRscript\b/, "r"],
  [/^#!.*\bjulia\b/, "julia"],
  [/^#!.*\belixir\b/, "elixir"],
  [/^#!.*\blua\b/, "lua"],
  [/^<\?php\b/, "php"],
  [/^<\?xml\b/, "xml"],
  [/^<!doctype\s+html\b/i, "xml"],
  [/^diff --git /, "diff"],
  [/^@@ -\d+(?:,\d+)? \+\d+(?:,\d+)? @@/, "diff"],
  [/^(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+(?:https?:\/\/|\/)\S*\s+HTTP\/[\d.]+$/, "http"],
  [/^HTTP\/\d(?:\.\d)?\s+\d{3}\b/, "http"],
  [/^pragma\s+solidity\b/, "solidity"],
  [/^syntax\s*=\s*"proto[23]";/, "protobuf"],
  [/^cmake_minimum_required\s*\(/i, "cmake"],
  [/^\\documentclass\b/, "latex"],
  [/^(?:graph|flowchart)\s+(?:TD|TB|BT|RL|LR)\b|^(?:sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|gantt|pie(?:\s+title)?|journey|gitGraph|mindmap|timeline|quadrantChart)\b/, "mermaid"],
];

const SAMPLE_LINES = 100;
const SAMPLE_CHARS = 5000;
/** The winner needs at least this many points… */
const MIN_SCORE = 4;
/** …and this many times the points of the best language from another family. */
const MIN_LEAD = 1.3;
/** A pattern worth this many points is distinctive enough to count as two. */
const STRONG = 6;

const compiled = new Map<RegExp, RegExp>();
const count = (re: RegExp, text: string): number => {
  let g = compiled.get(re);
  if (!g) compiled.set(re, (g = new RegExp(re.source, re.flags + "g")));
  g.lastIndex = 0;
  let n = 0;
  while (n < 3 && g.exec(text)) n++;
  return n;
};

const familyOf = (lang: string): string => SPECS[lang]?.base ?? lang;

/** A canonical name for a name or alias, if it's a built-in language that can be detected. */
const canonical = (name: string, getLanguage: (name: string) => Language | undefined): string | undefined => {
  const language = getLanguage(name);
  if (!language) return undefined;
  for (const key of Object.keys(SPECS)) if (getLanguage(key) === language) return key;
  return undefined;
};

/** True when the text is JSON (an object or array), even if it isn't finished yet. */
const isJson = (text: string): boolean => {
  const t = text.trim();
  if (!/^[{[]/.test(t)) return false;
  try {
    JSON.parse(t);
    return true;
  } catch {
    return false;
  }
};

/**
 * Guesses the language of `code`. Returns `"plaintext"` when it isn't clear, because wrong colours
 * look worse than none. Covers the built-in languages; JSX in TypeScript gives `"tsx"`.
 */
export const detect: Detector = (code, options, getLanguage) => {
  const allowed = options.subset ? new Set(options.subset.map((n) => canonical(n, getLanguage)).filter((x): x is string => !!x)) : undefined;
  const ok = (lang: string) => !allowed || allowed.has(lang) || (lang === "tsx" && allowed.has("typescript"));

  let sample = code.length > SAMPLE_CHARS ? code.slice(0, SAMPLE_CHARS) : code;
  sample = sample.split("\n", SAMPLE_LINES).join("\n");
  const first = /\S[^\n]*/.exec(sample)?.[0].trim() ?? "";
  if (!first) return { lang: "plaintext", confidence: 0 };

  for (const [re, lang] of FIRST_LINE) if (re.test(first) && ok(lang)) return { lang, confidence: 1 };
  if (ok("json") && isJson(code)) return { lang: "json", confidence: 1 };

  // Points for each language, and how many different patterns matched.
  const own = new Map<string, [number, number]>();
  for (const [lang, spec] of Object.entries(SPECS)) {
    if (!ok(lang) && !Object.values(SPECS).some((s) => s.base === lang)) continue;
    let points = 0;
    let hits = 0;
    for (const [re, p] of spec.rules) {
      const n = count(re, sample);
      points += p * n;
      if (n) hits += p >= STRONG ? 2 : 1;
    }
    own.set(lang, [points, hits]);
  }
  // A language that builds on another (TypeScript on JavaScript) gets the base's points too.
  const total = new Map<string, number>();
  const hitsOf = new Map<string, number>();
  for (const [lang, [points, hits]] of own) {
    const base = own.get(SPECS[lang]!.base ?? "");
    total.set(lang, points + (base?.[0] ?? 0));
    hitsOf.set(lang, hits + (base?.[1] ?? 0));
  }

  const ranked = [...total].filter(([lang]) => ok(lang)).sort((a, b) => b[1] - a[1] || (SPECS[a[0]]!.base ? 1 : -1));
  const [best, bestScore] = ranked[0] ?? ["plaintext", 0];
  // JSX is HTML inside JavaScript, so its tags don't count against JavaScript or TypeScript.
  const jsx = familyOf(best) === "javascript";
  const rival = ranked.find(([lang]) => familyOf(lang) !== familyOf(best) && !(jsx && lang === "xml"));
  const rivalScore = rival?.[1] ?? 0;

  // One pattern alone never decides: a single word like "end" or "then" is too easy to find in prose.
  if (bestScore < MIN_SCORE || (hitsOf.get(best) ?? 0) < 2 || bestScore < rivalScore * MIN_LEAD) {
    return { lang: "plaintext", confidence: 0, secondBest: best };
  }
  // Inside a family, the derived language must have earned points of its own; otherwise it's the base.
  let lang = best;
  const base = SPECS[best]!.base;
  if (base && total.get(best) === total.get(base) && ok(base)) lang = base;
  if (lang === "typescript" && /<\/[A-Za-z][\w.]*>|\/>\s*$|(?:return|=>)\s*\(?\s*<[A-Za-z]/m.test(sample)) {
    lang = getLanguage("tsx") ? "tsx" : lang;
  }
  const confidence = Math.round(Math.min(1, (bestScore - rivalScore) / bestScore) * 100) / 100;
  return { lang, confidence, secondBest: rival?.[0] };
};

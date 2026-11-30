import { defineLanguage } from "../lib/engine.js";

/** VBA (Excel macros), VB.NET and VBScript. Keywords aren't case-sensitive. */
export default defineLanguage({
  lineComment: ["'"],
  // "" inside a string is a quote; two adjacent strings merge into one token, so it reads right.
  strings: [{ open: '"', escape: false }],
  keywords:
    "sub function end if then else elseif for each next do loop while wend until dim as set let private public const option explicit with select case exit call byval byref optional new is not and or xor mod to step resume on error goto property get class module type enum imports namespace inherits implements return try catch finally throw using redim preserve static friend shared overrides overridable handles of in andalso orelse like debug",
  types: "integer long longlong string boolean double single date variant object byte currency decimal char short range worksheet workbook collection dictionary",
  constants: "true false nothing null empty vbnullstring vbcrlf vblf vbtab vbnewline vbyes vbno vbokonly",
  builtins:
    "msgbox inputbox format len left right mid trim ltrim rtrim ucase lcase replace split join instr cstr cint clng cdbl cbool cdate val isempty isnumeric isnull isarray isobject now date time dateadd datediff year month day ubound lbound array createobject",
  caseInsensitive: true,
  rules: [
    { match: /(?<=^\s*|:\s*)Rem\b.*/i, type: "comment" },
    { match: /#\d{1,2}\/\d{1,2}\/\d{2,4}#/, type: "number" },
    { match: /(?<=^\s*)#(?:If|Else|ElseIf|End If|Const)\b.*/i, type: "meta" },
    { match: /(?<=^\s*)Attribute\b.*/i, type: "meta" },
    { match: /\s_$/, type: "operator" },
  ],
  // VBA capitalises everything (Rows, Value, Range), so capitals don't mean "type" here.
});

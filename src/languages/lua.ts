import { defineLanguage } from "../lib/engine.js";

/** Lua. */
export default defineLanguage({
  lineComment: ["--"],
  blockComment: [["--[[", "]]"]],
  strings: [{ open: "[[", close: "]]", escape: false, multiline: true }, { open: '"' }, { open: "'" }],
  keywords: "and break do else elseif end for function goto if in local not or repeat return then until while",
  constants: "true false nil",
  builtins: "print pairs ipairs require type tostring tonumber assert error pcall setmetatable getmetatable select next",
});

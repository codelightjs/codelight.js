import { defineLanguage } from "../lib/engine.js";

const INTERPOLATE: [string, string] = ["#{", "}"];

/** Elixir. */
export default defineLanguage({
  lineComment: ["#"],
  strings: [
    { open: '"""', multiline: true, interpolate: INTERPOLATE },
    { open: '"', interpolate: INTERPOLATE },
    { open: "'" },
  ],
  keywords:
    "def defp defmodule defmacro defmacrop defstruct defprotocol defimpl defdelegate defguard do end fn case cond with when if else unless import alias use require quote unquote receive after try catch rescue raise and or not in for",
  constants: "true false nil",
  rules: [
    { match: /@[a-z_]\w*/, type: "meta" },
    { match: /(?<![:\w]):[A-Za-z_]\w*[?!]?/, type: "constant" },
    { match: /\b[a-z_]\w*[?!]?:(?=\s)/, type: "constant" },
    { match: /~[a-zA-Z](?:"[^"]*"|\/[^/]*\/|\([^)]*\)|\[[^\]]*\]|\{[^}]*\})[a-z]*/, type: "regex" },
  ],
  identifier: /[A-Za-z_]\w*[?!]?/,
  classNames: true,
});

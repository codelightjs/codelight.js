import { defineLanguage } from "../lib/engine.js";

/** Ruby. */
export default defineLanguage({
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

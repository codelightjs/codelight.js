import { defineLanguage } from "../lib/engine.js";

/** Haskell. Capitalised names are types and constructors. */
export default defineLanguage({
  lineComment: ["--"],
  blockComment: [["{-", "-}"]],
  strings: [{ open: '"' }],
  keywords:
    "module where import qualified as hiding data type newtype class instance deriving let in case of if then else do forall infixl infixr infix family default",
  constants: "True False Nothing Just Left Right",
  rules: [
    { match: /'(?:[^'\\]|\\.)'/, type: "string" },
    { match: /(?<=^)[a-z_][\w']*(?=\s*::)/, type: "function" },
  ],
  identifier: /[A-Za-z_][\w']*/,
  calls: false,
  classNames: true,
});

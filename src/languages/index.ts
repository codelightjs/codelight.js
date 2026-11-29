// Every built-in language, by name. Aliases are in ../lib/registry.ts.
import { plain } from "../lib/engine.js";
import bash from "./bash.js";
import c from "./c.js";
import cpp from "./cpp.js";
import csharp from "./csharp.js";
import css from "./css.js";
import diff from "./diff.js";
import go from "./go.js";
import java from "./java.js";
import javascript from "./javascript.js";
import json from "./json.js";
import php from "./php.js";
import python from "./python.js";
import ruby from "./ruby.js";
import rust from "./rust.js";
import sql from "./sql.js";
import typescript, { tsx } from "./typescript.js";
import xml from "./xml.js";
import yaml from "./yaml.js";

export const LANGUAGES = {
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
  xml,
  diff,
  plaintext: plain,
};

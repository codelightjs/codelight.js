// Every built-in language, by name. Aliases are in ../lib/registry.ts.
import { plain } from "../lib/engine.js";
import bash from "./bash.js";
import c from "./c.js";
import cpp from "./cpp.js";
import csharp from "./csharp.js";
import css from "./css.js";
import diff from "./diff.js";
import dockerfile from "./dockerfile.js";
import go from "./go.js";
import graphql from "./graphql.js";
import hcl from "./hcl.js";
import java from "./java.js";
import javascript from "./javascript.js";
import json from "./json.js";
import kotlin from "./kotlin.js";
import markdown from "./markdown.js";
import php from "./php.js";
import powershell from "./powershell.js";
import python from "./python.js";
import ruby from "./ruby.js";
import rust from "./rust.js";
import sql from "./sql.js";
import swift from "./swift.js";
import toml from "./toml.js";
import typescript, { tsx } from "./typescript.js";
import xml from "./xml.js";
import yaml from "./yaml.js";
import shellsession from "./shellsession.js";
import http from "./http.js";
import scss from "./scss.js";
import mermaid from "./mermaid.js";
import latex from "./latex.js";
import vba from "./vba.js";
import lua from "./lua.js";
import dart from "./dart.js";
import elixir from "./elixir.js";
import r from "./r.js";
import zig from "./zig.js";
import scala from "./scala.js";
import haskell from "./haskell.js";
import julia from "./julia.js";
import nginx from "./nginx.js";
import makefile from "./makefile.js";
import ini from "./ini.js";
import protobuf from "./protobuf.js";
import solidity from "./solidity.js";
import groovy from "./groovy.js";
import nix from "./nix.js";
import cmake from "./cmake.js";
import prisma from "./prisma.js";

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
  kotlin,
  swift,
  dockerfile,
  toml,
  markdown,
  graphql,
  powershell,
  hcl,
  lua,
  dart,
  elixir,
  r,
  zig,
  scala,
  haskell,
  julia,
  nginx,
  makefile,
  ini,
  protobuf,
  solidity,
  groovy,
  nix,
  cmake,
  prisma,
  shellsession,
  http,
  scss,
  mermaid,
  latex,
  vba,
  plaintext: plain,
};

/*!
  codelight.js — syntax highlighting for code that streams in, like AI chat replies.
  MIT License · https://github.com/codelightjs/codelight.js
*/
import { highlightAll, highlightElement } from "./lib/auto.js";
import { mount } from "./lib/dom.js";
import { defineLanguage } from "./lib/engine.js";
import { splitFences } from "./lib/fences.js";
import { createMarkup } from "./lib/markup.js";
import { getLanguage, listLanguages, registerLanguage } from "./lib/registry.js";
import { createStream, escapeHtml, highlight, renderLine, tokenize } from "./lib/stream.js";
import { injectTheme, themeCss } from "./lib/theme.js";

export type { Language, Line, State, Token, TokenType } from "./lib/types.js";
export type { LanguageDef, Rule, StringDef } from "./lib/engine.js";
export type { Stream, StreamUpdate } from "./lib/stream.js";
export type { CodeView } from "./lib/dom.js";
export type { Segment } from "./lib/fences.js";

export {
  createMarkup,
  createStream,
  defineLanguage,
  escapeHtml,
  getLanguage,
  highlight,
  highlightAll,
  highlightElement,
  injectTheme,
  listLanguages,
  mount,
  registerLanguage,
  renderLine,
  splitFences,
  themeCss,
  tokenize,
};

/** Everything in one object: `import codelight from "codelight.js"`. */
const codelight = {
  createMarkup,
  createStream,
  defineLanguage,
  escapeHtml,
  getLanguage,
  highlight,
  highlightAll,
  highlightElement,
  injectTheme,
  listLanguages,
  mount,
  registerLanguage,
  renderLine,
  splitFences,
  themeCss,
  tokenize,
};

export default codelight;

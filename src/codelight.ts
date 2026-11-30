/*!
  codelight.js — syntax highlighting that keeps up with live code.
  MIT License · https://github.com/codelightjs/codelight.js
*/
import { highlightAll, highlightElement, lightUp } from "./lib/auto.js";
import { addCopyButton } from "./lib/copy.js";
import { mount } from "./lib/dom.js";
import { defineLanguage } from "./lib/engine.js";
import { splitFences } from "./lib/fences.js";
import { createMarkup } from "./lib/markup.js";
import { addLanguage, getLanguage, languages, listLanguages, registerLanguage } from "./lib/registry.js";
import { createStream, escapeHtml, highlight, highlightAuto, renderLine, tokenize } from "./lib/stream.js";
import { injectTheme, themeCss } from "./lib/theme.js";
import { detectLanguage, setDetector } from "./lib/detector.js";

export type { Language, Line, State, Token, TokenType } from "./lib/types.js";
export type { LanguageDef, Rule, StringDef } from "./lib/engine.js";
export type { AutoResult, Stream, StreamUpdate } from "./lib/stream.js";
export type { CodeView, MountOptions } from "./lib/dom.js";
export type { HighlightOptions, LightUpOptions } from "./lib/auto.js";
export type { LineOptions } from "./lib/lines.js";
export type { CopyButtonOptions } from "./lib/copy.js";
export type { Segment } from "./lib/fences.js";
export type { Detection, DetectOptions, Detector } from "./lib/detector.js";

export {
  addCopyButton,
  addLanguage,
  createMarkup,
  createStream,
  defineLanguage,
  detectLanguage,
  setDetector,
  escapeHtml,
  getLanguage,
  highlight,
  injectTheme,
  languages,
  lightUp,
  mount,
  renderLine,
  splitFences,
  themeCss,
  tokenize,
  // The standard names used by highlight.js and Prism, kept permanently so code written for them works here.
  highlightAll,
  highlightAuto,
  highlightElement,
  listLanguages,
  registerLanguage,
};

/** Everything in one object: `import codelight from "codelight.js"`, and the global `codelight` in the browser build. */
const codelight = {
  addCopyButton,
  addLanguage,
  createMarkup,
  createStream,
  defineLanguage,
  detectLanguage,
  setDetector,
  escapeHtml,
  getLanguage,
  highlight,
  injectTheme,
  languages,
  lightUp,
  mount,
  renderLine,
  splitFences,
  themeCss,
  tokenize,
  /** Standard alias of lightUp. */
  highlightAll,
  /** Detects the language and highlights: { lang, html, confidence }. */
  highlightAuto,
  /** Standard alias of lightUp(code, { lang }). */
  highlightElement,
  /** Standard alias of languages. */
  listLanguages,
  /** Standard alias of addLanguage. */
  registerLanguage,
};

export default codelight;

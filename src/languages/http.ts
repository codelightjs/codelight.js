import { LineBuilder } from "../lib/engine.js";
import type { Language, State } from "../lib/types.js";
import json from "./json.js";

const METHOD = /^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|CONNECT|TRACE)(\s+)(\S+)(?:(\s+)(HTTP\/[\d.]+))?\s*$/;
const STATUS = /^(HTTP\/[\d.]+)(\s+)(\d{3})(.*)$/;
const HEADER = /^([!#$%&'*+.^_`|~\w-]+)(:)(\s*)(.*)$/;

type HttpState = { body: boolean; inner: State };

/**
 * HTTP requests and responses, as in API docs and `.http` files: the request or status line, headers,
 * then the body after the first blank line, highlighted as JSON. `###` starts a new request.
 */
const http: Language = {
  tokenizeLine(line, state) {
    const s = (state as HttpState | null) ?? { body: false, inner: null };
    const out = new LineBuilder();

    if (/^###/.test(line)) {
      out.add("comment", line);
      return { tokens: out.tokens, state: null };
    }
    if (s.body) {
      const r = json.tokenizeLine(line, s.inner);
      return { tokens: r.tokens, state: { body: true, inner: r.state } };
    }
    if (!line.trim()) return { tokens: [], state: { body: true, inner: null } };

    let m: RegExpExecArray | null;
    if ((m = METHOD.exec(line))) {
      out.add("keyword", m[1]!);
      out.add(undefined, m[2]!);
      out.add("string", m[3]!);
      if (m[5]) {
        out.add(undefined, m[4]!);
        out.add("meta", m[5]);
      }
    } else if ((m = STATUS.exec(line))) {
      out.add("meta", m[1]!);
      out.add(undefined, m[2]!);
      out.add("number", m[3]!);
      out.add("string", m[4]!);
    } else if ((m = HEADER.exec(line))) {
      out.add("property", m[1]!);
      out.add("punctuation", m[2]!);
      out.add(undefined, m[3]!);
      out.add("string", m[4]!);
    } else if (/^\s*#/.test(line)) {
      out.add("comment", line);
    } else {
      out.add(undefined, line);
    }
    return { tokens: out.tokens, state: s.inner === null && !s.body ? null : s };
  },
};

export default http;

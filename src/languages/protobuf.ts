import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS, QUOTES } from "./_common.js";

/** Protocol Buffers (.proto). */
export default defineLanguage({
  ...C_COMMENTS,
  strings: QUOTES,
  keywords:
    "syntax edition package import public weak message enum service rpc returns option repeated optional required oneof map reserved extensions extend stream to max",
  types: "double float int32 int64 uint32 uint64 sint32 sint64 fixed32 fixed64 sfixed32 sfixed64 bool string bytes",
  constants: "true false",
  calls: false,
  classNames: true,
});

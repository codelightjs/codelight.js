import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS, QUOTES } from "./_common.js";
import { C_KEYWORDS, C_TYPES, PREPROCESSOR } from "./c.js";

/** C++. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: QUOTES,
  keywords:
    C_KEYWORDS +
    " class namespace template typename public private protected virtual override final new delete this try catch throw using operator friend explicit constexpr consteval noexcept auto decltype static_cast dynamic_cast reinterpret_cast const_cast co_await co_return co_yield concept requires mutable",
  types: C_TYPES + " string vector map unordered_map set array unique_ptr shared_ptr optional",
  constants: "nullptr NULL true false",
  rules: PREPROCESSOR,
  classNames: true,
});

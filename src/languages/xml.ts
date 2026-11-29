import { createMarkup } from "../lib/markup.js";
import css from "./css.js";
import javascript from "./javascript.js";

/** HTML, XML and SVG, with JavaScript inside `<script>` and CSS inside `<style>`. */
export default createMarkup({ script: javascript, style: css });

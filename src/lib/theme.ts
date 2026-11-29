import defaultCss from "../styles/default.css";

/** The default theme's CSS (light and dark, following the system setting). Same as `build/styles/default.css`. */
export const themeCss: string = defaultCss;

/**
 * Adds the default theme to the page once. Handy with the `<script>` build when you'd rather not add
 * a `<link>`; bundlers can import `codelight.js/styles/default.css` instead.
 */
export function injectTheme(doc: Document = document): void {
  if (doc.getElementById("codelight-theme")) return;
  const style = doc.createElement("style");
  style.id = "codelight-theme";
  style.textContent = themeCss;
  doc.head.append(style);
}

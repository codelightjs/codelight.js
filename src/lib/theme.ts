// Set at build time to src/styles/default.css, minified (tsup.config.ts and vitest.config.ts).
declare const __CODELIGHT_THEME__: string;

/** The default theme's CSS (light and dark, following the system setting). Same as `build/styles/default.min.css`. */
export const themeCss: string = __CODELIGHT_THEME__;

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

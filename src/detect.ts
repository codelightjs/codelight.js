/*!
  codelight.js automatic language detection, an optional add-on.
  MIT License · https://github.com/codelightjs/codelight.js
*/
// `import "codelight.js/detect"` once, anywhere in your app. After that, highlightAll() detects the
// language of blocks that don't name one, and "auto" works as a language in highlight(), mount()
// and <CodeLight>.
import { detect } from "./lib/detect.js";
import { setDetector } from "./lib/detector.js";

setDetector(detect);

export { detect };
export { detectLanguage } from "./lib/detector.js";
export { highlightAuto } from "./lib/stream.js";
export type { AutoResult } from "./lib/stream.js";
export type { Detection, DetectOptions, Detector } from "./lib/detector.js";

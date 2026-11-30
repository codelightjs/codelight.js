// build/detect.min.js: the detection add-on for <script> tags. Load it after codelight.min.js.
// It holds only the detection rules and plugs them into the global `codelight`.
import { detect } from "./lib/detect.js";
import type { Detector } from "./lib/detector.js";

const g = globalThis as { codelight?: { setDetector?: (d: Detector) => void } };
if (g.codelight?.setDetector) g.codelight.setDetector(detect);
else console.warn("codelight.js: load codelight.min.js before detect.min.js");

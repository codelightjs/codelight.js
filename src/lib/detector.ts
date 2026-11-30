// The hook for automatic language detection. The rules themselves are an optional add-on
// (`codelight.js/detect`, or build/detect.min.js), so the core stays small. Without the add-on,
// detection answers "plaintext" and everything works as before.
import { getLanguage } from "./registry.js";
import type { Language } from "./types.js";

/** The result of {@link detectLanguage}. */
export interface Detection {
  /** The language found, or `"plaintext"` when it isn't clear. */
  lang: string;
  /** How sure it is, from 0 to 1. 1 means a sure sign, such as a shebang. */
  confidence: number;
  /** The runner-up from another family of languages, if any. */
  secondBest?: string;
}

export interface DetectOptions {
  /** Only consider these languages (names or aliases), like `["js", "ts", "python"]`. */
  subset?: string[];
}

/** What the add-on provides. `lookup` is the language registry, so the add-on doesn't bundle its own. */
export type Detector = (code: string, options: DetectOptions, lookup: (name: string) => Language | undefined) => Detection;

let installed: Detector | undefined;

/** Turns on automatic detection. Called by the `codelight.js/detect` add-on; you don't need to call it. */
export function setDetector(detector: Detector | undefined): void {
  installed = detector;
}

/**
 * Guesses the language of `code`. Returns `"plaintext"` when it isn't clear, because wrong colours look
 * worse than none. Needs the detection add-on (`import "codelight.js/detect"` or build/detect.min.js);
 * without it, the answer is always `"plaintext"`.
 */
export function detectLanguage(code: string, options: DetectOptions = {}): Detection {
  return installed ? installed(code, options, getLanguage) : { lang: "plaintext", confidence: 0 };
}

/** True once the detection add-on is loaded. */
export const canDetect = (): boolean => !!installed;

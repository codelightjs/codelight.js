export interface CopyButtonOptions {
  /** Button text. Default "Copy". */
  label?: string;
  /** Text shown for a moment after copying. Default "Copied". */
  copiedLabel?: string;
}

/** Copies text to the clipboard, falling back to a hidden textarea where the Clipboard API isn't available. */
export async function copyText(text: string, doc: Document = document): Promise<void> {
  try {
    await doc.defaultView!.navigator.clipboard.writeText(text);
  } catch {
    const area = doc.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:-1000px;opacity:0";
    doc.body.append(area);
    area.select();
    doc.execCommand("copy");
    area.remove();
  }
}

/**
 * Adds a Copy button to the `<pre>` around a code element. It copies the code's text (line numbers
 * aren't included) and says "Copied" for a moment. Does nothing if the button is already there.
 */
export function addCopyButton(code: Element, options: CopyButtonOptions = {}): HTMLButtonElement | null {
  const pre = code.parentElement;
  if (!pre || [...pre.children].some((c) => c.classList.contains("cl-copy"))) return null;
  const doc = code.ownerDocument;
  const label = options.label ?? "Copy";
  const button = doc.createElement("button");
  button.type = "button";
  button.className = "cl-copy";
  button.textContent = label;
  button.setAttribute("aria-label", "Copy code");
  let timer: ReturnType<typeof setTimeout> | undefined;
  button.addEventListener("click", async () => {
    await copyText(code.textContent ?? "", doc);
    button.textContent = options.copiedLabel ?? "Copied";
    clearTimeout(timer);
    timer = setTimeout(() => (button.textContent = label), 1500);
  });
  pre.classList.add("cl-has-copy");
  pre.append(button);
  return button;
}

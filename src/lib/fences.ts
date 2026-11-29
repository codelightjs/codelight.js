export type Segment =
  | { type: "text"; text: string }
  | {
      type: "code";
      /** The language after the opening fence, such as `ts`. Empty until the opening line is complete. */
      lang: string;
      code: string;
      /** False while the closing fence hasn't arrived yet. */
      closed: boolean;
    };

const OPEN = /^ {0,3}(`{3,}|~{3,})(.*)$/;
// The start of a fence that's still arriving: one or two backticks or tildes alone on the last line.
const PARTIAL_FENCE = /^ {0,3}(?:`{1,2}|~{1,2})$/;

/**
 * Splits Markdown into text and fenced code blocks, and copes with a reply that's cut off
 * mid-stream: an unclosed fence is a code block (`closed: false`), and a half-typed fence
 * isn't shown as stray backticks. A block's `code` only ever grows while it streams, so it
 * can go straight into `mount(...).set(code)` or `<CodeLight code={code} />`.
 */
export function splitFences(markdown: string): Segment[] {
  const lines = markdown.split("\n");
  const out: Segment[] = [];
  let text: string[] = [];
  const flush = () => {
    if (text.length) out.push({ type: "text", text: text.join("\n") });
    text = [];
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!.replace(/\r$/, "");
    const open = OPEN.exec(line);
    if (!open || (open[1]![0] === "`" && open[2]!.includes("`"))) {
      text.push(line);
      i++;
      continue;
    }

    flush();
    const fence = open[1]!;
    const openerDone = i < lines.length - 1;
    const close = new RegExp(`^ {0,3}${fence[0] === "`" ? "`" : "~"}{${fence.length},}\\s*$`);
    const body: string[] = [];
    let closed = false;
    let j = i + 1;
    for (; j < lines.length; j++) {
      const l = lines[j]!.replace(/\r$/, "");
      if (close.test(l)) {
        closed = true;
        break;
      }
      body.push(l);
    }

    let code: string;
    if (closed) {
      code = body.map((l) => l + "\n").join("");
    } else {
      // Hold back a closing fence that's only partly here, so it never flashes up as code.
      if (body.length && PARTIAL_FENCE.test(body[body.length - 1]!)) body[body.length - 1] = "";
      code = body.join("\n");
    }
    out.push({ type: "code", lang: openerDone ? (open[2]!.trim().split(/\s+/)[0] ?? "") : "", code, closed });
    i = closed ? j + 1 : j;
  }

  if (text.length && PARTIAL_FENCE.test(text[text.length - 1]!)) text.pop();
  flush();
  return out;
}

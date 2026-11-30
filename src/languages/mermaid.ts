import { defineLanguage } from "../lib/engine.js";

/** Mermaid diagrams: flowcharts, sequence, class, state, ER and Gantt diagrams, and more. */
export default defineLanguage({
  lineComment: ["%%"],
  strings: [{ open: '"' }],
  keywords:
    "graph flowchart sequenceDiagram classDiagram stateDiagram erDiagram gantt pie journey gitGraph mindmap timeline quadrantChart requirementDiagram C4Context participant actor note Note over loop alt else opt par and critical break end activate deactivate rect autonumber title section class subgraph direction style classDef linkStyle click accTitle accDescr dateFormat axisFormat commit branch checkout merge state",
  constants: "TD TB BT RL LR",
  rules: [
    { match: /\b(?:stateDiagram-v2|sankey-beta|xychart-beta|block-beta|packet-beta)\b/, type: "keyword" },
    // Arrows and links: -->, ---, -.->, ==>, ->>, -->>, --x, --o, <-->
    { match: /<?(?:-{2,}|={2,}|-\.+-?|-)(?:>>?|x|o|\))?(?![\w-])|<<-+/, type: "operator" },
    // Node text: A[Box], B{Decision}, C((Circle)), D>Flag], E[[Sub]]
    { match: /(?<=\w)(?:\[\[|\[\(|\(\(|\[|\(|\{\{|\{|>)[^\]\)\}\n]*?(?:\]\]|\)\]|\)\)|\]|\)|\}\}|\})/, type: "string" },
    // Edge labels: -->|yes|
    { match: /\|[^|\n]*\|/, type: "string" },
    // Message text after a colon in sequence diagrams and notes
    { match: /(?<=:\s*)[^:;\n]+$/, type: "string" },
  ],
  calls: false,
});

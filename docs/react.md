# React

```tsx
import { CodeLight } from "codelight.js/react";
import "codelight.js/styles/default.css";

<CodeLight code={code} lang="ts" />
```

## Props

| Prop | Type | |
|---|---|---|
| `code` | `string` | The code so far. Pass the whole thing on every render. |
| `lang` | `string` | Language name or alias. Optional; unknown languages show plain text. |
| `lineNumbers` | `boolean` | Number the lines. |
| `highlightLines` | `string \| number \| number[]` | Lines to highlight: `"3"`, `"1,4-6"`, `5` or `[1, 4]`. |
| `copyButton` | `boolean` | Show a Copy button. It copies the whole code, never the line numbers. |
| any other | | Passed to the `<pre>`, for example `className` or `style`. |

```tsx
<CodeLight code={code} lang="py" lineNumbers highlightLines="3-5" copyButton />
```

It renders `<pre data-lang="…"><code class="cl">…</code></pre>`.

## Streaming

Keep the reply in state and pass it on every update. Only the new part is highlighted, and finished lines are never re-rendered:

```tsx
const [reply, setReply] = useState("");

useEffect(() => {
  const source = new EventSource("/api/chat");
  source.onmessage = (e) => setReply((r) => r + e.data);
  return () => source.close();
}, []);

return <CodeLight code={reply} lang="python" />;
```

If `code` changes to something that doesn't start with the previous value, the block starts over. Changing `lang` also starts over.

## Server rendering

On the server and on the first render, `<CodeLight>` outputs fully highlighted HTML, so the code is coloured before any JavaScript runs. After that it updates the DOM directly.

## With react-markdown

Use `<CodeLight>` for fenced code blocks:

```tsx
import ReactMarkdown from "react-markdown";
import { CodeLight } from "codelight.js/react";

<ReactMarkdown
  components={{
    code({ className, children }) {
      const lang = /language-(\w+)/.exec(className ?? "")?.[1];
      return lang ? <CodeLight code={String(children)} lang={lang} /> : <code>{children}</code>;
    },
  }}
>
  {reply}
</ReactMarkdown>
```

react-markdown already treats an unclosed fence as a code block, so this works while the reply streams.

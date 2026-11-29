# Changelog

## 0.1.0

First release.

- Streaming highlighting: `createStream` and `mount` highlight each finished line once and redraw only the line being written.
- `splitFences` finds code blocks in Markdown that's still streaming, including unclosed and half-typed fences.
- `<CodeLight>` React component, with server rendering.
- 20 languages: JavaScript, TypeScript, JSX/TSX, JSON, Python, Bash, Ruby, PHP, Go, Rust, Java, C, C++, C#, SQL, CSS, YAML, HTML/XML and diff.
- Light and dark theme with CSS variables; `<script>` build for CDNs.
- No dependencies, about 8 KB gzipped.

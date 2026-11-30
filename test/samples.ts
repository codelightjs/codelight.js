// Realistic snippets, the kind an AI assistant writes. Used by the stream tests in every language.
export const SAMPLES: Record<string, string> = {
  typescript: `import { readFile } from "node:fs/promises";

/** Loads the config. */
export async function load(path: string): Promise<Config> {
  const raw = await readFile(path, "utf8"); // read it
  const msg = \`Loaded \${path}
across lines\`;
  /* a block
     comment */
  return JSON.parse(raw) as Config ?? null;
}
@Injectable() class Service implements Repo<User> { private readonly n = 0x1f + 1_000 + 2.5e3; }`,
  javascript: `const App = () => {
  if (a < b && c > d) return null;
  return <div className="app">{items.map((i) => <Item key={i.id} />)}</div>;
};`,
  python: `@dataclass
class User:
    """A user.

    Multi-line docstring."""
    name: str = "anon"

    def greet(self, other: "User") -> str:
        # say hi
        return f"Hi {other.name}, I'm {self.name}" if self.name else None`,
  bash: `#!/usr/bin/env bash
export NODE_ENV=production
for f in $(ls *.ts); do
  echo "Building \${f} for $USER" # comment
  npm run build --silent -- --out dist/$f
done`,
  json: `{
  "name": "demo", "version": 1.2, "private": true,
  "nested": { "a": [1, 2, null], "escaped": "say \\"hi\\"" }
}`,
  sql: `-- active users
SELECT u.id, COUNT(o.id) AS orders
FROM users u LEFT JOIN orders o ON o.user_id = u.id
WHERE u.created_at > '2026-01-01' AND u.name <> 'O''Brien'
/* multi
   line */ GROUP BY u.id HAVING COUNT(o.id) > 3;`,
  html: `<!DOCTYPE html>
<html lang="en">
<!-- a
     comment -->
<body class="dark" data-id=7>
  <p>Fish &amp; chips</p>
  <script>
    const x = "</div>"; /* not the end */
  </script>
  <style>
    .a { color: #fff; }
  </style>
</body>
</html>`,
  css: `@media (max-width: 600px) {
  .card:hover, #main > a::before {
    --gap: 8px;
    color: #ff0000 !important;
    margin: 0 auto 1.5em;
    background: url("x.png") rgb(0 0 0 / 50%);
  }
}`,
  go: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\ts := `raw\nstring`\n\tfmt.Println(len(s), nil, 42)\n}",
  rust: `#[derive(Debug)]
struct Point<'a> { name: &'a str, x: f64 }
fn main() {
    let p = Point { name: "p", x: 1.0 };
    println!("{:?} {}", p, 'c');
}`,
  java: `@Override
public static void main(String[] args) {
    String s = """
        text block
        """;
    System.out.println(s + 1L);
}`,
  c: `#include <stdio.h>
#define MAX 10
int main(void) { /* hi */ printf("%d\\n", MAX); return 0; }`,
  cpp: `template <typename T>
class Box { public: std::vector<T> items; auto size() const noexcept { return items.size(); } };
int* p = nullptr;`,
  csharp: `public record User(string Name) {
    public string Path => @"C:\\temp
next line";
    public override string ToString() => $"User {Name}";
}`,
  php: `<?php
$name = "World"; // greet
echo "Hello, {$name}";
function add(int $a, int $b): int { return $a + $b; }
?>`,
  ruby: `class User < Base
  attr_reader :name
  def initialize(name) = @name = name
  def admin? = @role == :admin # check
end`,
  yaml: `---
name: CI # the workflow
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - name: "Run tests"
        run: npm test
    env: &env
      DEBUG: true
      LEVEL: 3`,
  diff: `diff --git a/x.ts b/x.ts
--- a/x.ts
+++ b/x.ts
@@ -1,3 +1,3 @@
 const a = 1;
-const b = 2;
+const b = 3;`,
  kotlin: `@Serializable
data class User(val name: String, val age: Int = 0)

fun greet(users: List<User>): String {
    val names = users.joinToString { it.name } // comma separated
    return """
        Hello, \${names}!
    """.trimIndent()
}
val label = "Total: \${users.size} users"`,
  swift: `import SwiftUI

struct Greeting: View {
    @State private var count = 0
    let name: String

    var body: some View {
        Text("Hello, \\(name)! Clicked \\(count + 1) times")
            .padding()
    }
}`,
  dockerfile: `# Build stage
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci && npm run build
ENV NODE_ENV=production PORT=\${PORT:-8080}
COPY --from=build /app/dist ./dist
CMD ["node", "dist/server.js"]`,
  toml: `# Cargo.toml
[package]
name = "codelight"
version = "1.2.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }

[[bin]]
path = 'src/main.rs'
released = 2026-11-30T10:00:00Z
enabled = true`,
  markdown: `# Getting started

Install **codelight.js** with \`npm i codelight.js\`, then read the [docs](https://example.com/docs).

> Note: it has *no* dependencies.

- Fast
- Light
1. Install

\`\`\`js
codelight.highlightAll();
\`\`\``,
  graphql: `# Fetch a user and their posts
query GetUser($id: ID!, $first: Int = 10) {
  user(id: $id) {
    name
    posts(first: $first) @include(if: true) {
      ...PostFields
    }
  }
}

type Post implements Node {
  id: ID!
  title: String
}`,
  powershell: `<# Backs up the logs #>
param([string]$Path = "C:\\logs")

$files = Get-ChildItem -Path $Path -Filter *.log
foreach ($file in $files) {
    if ($file.Length -gt 1MB -and $true) {
        Copy-Item $file.FullName -Destination "D:\\backup" # copy big ones
    }
}
Write-Host "Done: $($files.Count) files"`,
  hcl: `# An S3 bucket
resource "aws_s3_bucket" "site" {
  bucket = "\${var.project}-site"
  count  = var.enabled ? 1 : 0

  tags = {
    Name = "Website"
  }
}

variable "project" {
  type    = string
  default = "codelight"
}`,
};

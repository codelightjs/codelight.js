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
  lua: `--[[ Inventory helper
     for the shop ]]
local Inventory = {}

function Inventory.add(items, name, qty)
  items[name] = (items[name] or 0) + qty -- add to stock
  return items
end

for name, qty in pairs(Inventory.add({}, "apple", 3)) do
  print(name .. ": " .. tostring(qty), [[raw
text]], nil)
end`,
  dart: `import 'package:flutter/material.dart';

@immutable
class Greeting extends StatelessWidget {
  final String name;
  const Greeting({super.key, required this.name});

  @override
  Widget build(BuildContext context) {
    final count = name.length; // letters
    return Text('Hello, \${name.toUpperCase()}! You have \${count} letters', style: null);
  }
}`,
  elixir: `defmodule Shop.Cart do
  @moduledoc "A shopping cart."
  alias Shop.Item

  def total(items) when is_list(items) do
    items
    |> Enum.map(fn %Item{price: p, qty: q} -> p * q end)
    |> Enum.sum()
  end

  def describe(cart), do: "Cart with #{length(cart.items)} items, status: #{:open}"
  defp valid?(%{status: :open}), do: true # only open carts
end`,
  r: `# Summarise sales by region
library(dplyr)

sales <- read.csv("sales.csv", stringsAsFactors = FALSE)
summary <- sales |>
  filter(!is.na(amount), amount > 0) %>%
  group_by(region) %>%
  summarise(total = sum(amount), n = n())

if (nrow(summary) == 0L) stop("No sales found") else print(summary, digits = 2)
plot_it <- function(df, title = NULL) TRUE`,
  zig: `const std = @import("std");

/// Adds up a slice of numbers.
pub fn sum(values: []const i32) i64 {
    var total: i64 = 0;
    for (values) |v| total += v; // widen each value
    return total;
}

test "sum" {
    const msg =
        \\\\multi-line
        \\\\string
    ;
    try std.testing.expectEqual(@as(i64, 6), sum(&[_]i32{ 1, 2, 3 }));
    _ = msg;
}`,
  scala: `package shop

import scala.concurrent.Future

/** A line in an order. */
case class Item(name: String, price: BigDecimal, qty: Int = 1)

object Orders {
  @deprecated("use totalOf", "1.2")
  def total(items: Seq[Item]): BigDecimal = items.map(i => i.price * i.qty).sum

  def describe(items: List[Item]): String =
    s"\${items.size} items, total \${total(items)}" // summary
}`,
  haskell: `module Cart (Item (..), total) where

import qualified Data.Map as Map

-- | One line in a cart.
data Item = Item { name :: String, price :: Double, qty :: Int }
  deriving (Show, Eq)

total :: [Item] -> Double
total items = sum [price i * fromIntegral (qty i) | i <- items]

{- Nothing if the cart is empty -}
safeHead :: [a] -> Maybe a
safeHead [] = Nothing
safeHead (x:_) = Just x`,
  julia: `#= Statistics helpers
   for the report =#
using Statistics

struct Summary
    mean::Float64
    count::Int
end

function summarise(xs::Vector{Float64})::Summary
    isempty(xs) && return Summary(NaN, 0)
    return Summary(mean(xs), length(xs))
end

@time s = summarise([1.0, 2.5, 4.0])
println("Mean: $(round(s.mean, digits=2)) from $(s.count) values")`,
  nginx: `# Reverse proxy for the app
server {
    listen 443 ssl;
    server_name example.com;
    gzip on;

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
    }

    location ~* \\.(css|js)$ {
        expires 30d;
    }
}`,
  makefile: `# Build and test
CC := gcc
CFLAGS ?= -O2 -Wall
SRC = $(wildcard src/*.c)

.PHONY: all clean

all: app

app: $(SRC)
	$(CC) $(CFLAGS) -o $@ $^

clean:
	rm -rf app build # tidy up`,
  ini: `; Database settings
[database]
host = localhost
port = 5432
name = "shop"
ssl = true

# Feature flags
[features]
new_checkout = off
export API_URL=https://api.example.com/\${VERSION}`,
  protobuf: `syntax = "proto3";

package shop.v1;

// One item in an order
message Item {
  string name = 1;
  int32 quantity = 2;
  repeated string tags = 3;
  map<string, double> prices = 4;
}

service Orders {
  rpc GetItem (GetItemRequest) returns (Item);
}`,
  solidity: `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Tips {
    mapping(address => uint256) public balances;
    event Tipped(address indexed from, uint256 amount);

    function tip() external payable {
        require(msg.value > 0, "No tip");
        balances[msg.sender] += msg.value;
        emit Tipped(msg.sender, msg.value);
    }
}`,
  groovy: `plugins {
    id 'java'
    id 'org.springframework.boot' version '3.3.0'
}

def appVersion = "1.4.\${System.getenv('BUILD_NUMBER') ?: 0}"

dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-web'
    testImplementation "org.junit.jupiter:junit-jupiter:5.10.2" // tests
}

tasks.register('hello') {
    doLast { println "Version \${appVersion}" }
}`,
  nix: `# A development shell
{ pkgs ? import <nixpkgs> { } }:

let
  version = "1.4.0";
in
pkgs.mkShell {
  name = "shop-\${version}";
  buildInputs = with pkgs; [ nodejs_22 pnpm ];
  shellHook = ''
    echo "Ready: \${version}"
  '';
  src = ./.;
  enabled = true;
}`,
  cmake: `cmake_minimum_required(VERSION 3.20)
project(Shop LANGUAGES CXX)

# Build options
option(SHOP_TESTS "Build the tests" ON)
set(CMAKE_CXX_STANDARD 20)

add_executable(shop src/main.cpp)
target_link_libraries(shop PRIVATE fmt::fmt)

if(SHOP_TESTS)
  message(STATUS "Tests enabled for \${PROJECT_NAME}")
endif()`,
  prisma: `// Database schema
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String?
  posts     Post[]
  createdAt DateTime @default(now())

  @@map("users")
}`,
  shellsession: `$ npm install codelight.js
added 1 package in 2s
$ export NODE_ENV=production
user@host:~/app$ docker run --rm \\
    -p 8080:80 nginx # serve it
Unable to find image 'nginx:latest' locally
(venv) $ python -m pytest -q
3 passed in 0.12s
PS C:\\app> Get-ChildItem -Name`,
  http: `### Create a user
POST /api/users HTTP/1.1
Host: api.example.com
Content-Type: application/json
Authorization: Bearer abc123

{
  "name": "Asha",
  "admin": false
}

###
HTTP/1.1 201 Created
Location: /api/users/42

{"id": 42, "name": "Asha"}`,
  scss: `// Card styles
@use "sass:math";

$radius: 12px;
$brand: #6d28d9 !default;

@mixin elevated($level: 1) {
  box-shadow: 0 #{$level * 4}px 16px rgb(0 0 0 / 12%);
}

.card {
  border-radius: $radius;
  background: url(https://example.com/bg.png); // not a comment inside url()
  @include elevated(2);

  &:hover { border-color: $brand; }
  %placeholder { margin: 0; }
}`,
  mermaid: `%% Checkout flow
flowchart TD
    A[Cart] --> B{Signed in?}
    B -->|yes| C[Pay]
    B -.->|no| D((Sign in))
    D ==> C

sequenceDiagram
    participant U as User
    U->>API: POST /orders
    API-->>U: 201 Created
    Note over U,API: Order saved`,
  latex: `% Pythagoras
\\documentclass{article}
\\usepackage{amsmath}

\\begin{document}
\\section{Proof}
For a right triangle, $a^2 + b^2 = c^2$, which costs \\$0 and is 100\\% true.
\\begin{align}
  c &= \\sqrt{a^2 + b^2} \\\\
  E &= mc^2
\\end{align}
$$
  \\int_0^1 x\\,dx = \\frac{1}{2}
$$
\\end{document}`,
  vba: `Option Explicit

' Totals the amounts in column B
Public Function SumAmounts(ByVal ws As Worksheet) As Double
    Dim total As Double, i As Long
    For i = 2 To ws.Cells(ws.Rows.Count, "B").End(xlUp).Row
        If Not IsEmpty(ws.Cells(i, 2).Value) Then
            total = total + ws.Cells(i, 2).Value
        End If
    Next i
    MsgBox "Total: " & Format(total, "0.00") & " (""approx."")", vbOKOnly
    SumAmounts = total
End Function
Rem Done on #1/15/2026#`,
};

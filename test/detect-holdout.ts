// Held-out snippets for automatic language detection, written without looking at the detector's rules.
// The detector was not tuned on these. [expected language, code]
export const HOLDOUT: [string, string][] = [
  // ---------------------------------------------------------------- javascript
  ["javascript", String.raw`const total = items.reduce((sum, item) => sum + item.price, 0);`],
  ["javascript", String.raw`async function loadUser(id) {
  const res = await fetch("/api/users/" + id);
  if (!res.ok) {
    throw new Error("Request failed: " + res.status);
  }
  const data = await res.json();
  console.log(data.name);
  return data;
}`],
  ["javascript", String.raw`const express = require("express");
const app = express();

app.use(express.json());

const todos = [];

app.get("/todos", (req, res) => {
  res.json(todos);
});

app.post("/todos", (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ error: "title is required" });
  }
  const todo = { id: todos.length + 1, title, done: false };
  todos.push(todo);
  res.status(201).json(todo);
});

app.listen(3000, () => console.log("Listening on port 3000"));`],

  // ---------------------------------------------------------------- typescript
  ["typescript", String.raw`type Status = "idle" | "loading" | "error";
let current: Status = "idle";`],
  ["typescript", String.raw`interface Product {
  id: number;
  title: string;
  price: number;
  tags?: string[];
}

export function cheapest(products: Product[]): Product | undefined {
  return [...products].sort((a, b) => a.price - b.price)[0];
}`],
  ["typescript", String.raw`export enum LogLevel { Debug, Info, Warn, Error }

interface LoggerOptions {
  level: LogLevel;
  prefix?: string;
}

export class Logger {
  private readonly level: LogLevel;
  private readonly prefix: string;

  constructor(options: LoggerOptions) {
    this.level = options.level;
    this.prefix = options.prefix ?? "app";
  }

  log(level: LogLevel, message: string, ...meta: unknown[]): void {
    if (level < this.level) return;
    const tag = LogLevel[level].toUpperCase();
    console.log("[" + this.prefix + "] " + tag + ": " + message, ...meta);
  }

  info(message: string): void {
    this.log(LogLevel.Info, message);
  }
}`],

  // ---------------------------------------------------------------- tsx
  ["tsx", String.raw`const Badge = ({ label }: { label: string }) => <span className="badge">{label}</span>;`],
  ["tsx", String.raw`import { useState } from "react";

export function Counter({ start = 0 }: { start?: number }) {
  const [count, setCount] = useState<number>(start);
  return (
    <button onClick={() => setCount((c) => c + 1)}>
      Clicked {count} times
    </button>
  );
}`],
  ["tsx", String.raw`import React, { useEffect, useState } from "react";

interface Repo {
  id: number;
  name: string;
  stars: number;
}

type Props = { user: string };

export default function RepoList({ user }: Props) {
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("https://api.example.com/users/" + user + "/repos")
      .then((r) => r.json() as Promise<Repo[]>)
      .then((data) => setRepos(data))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <p>Loading...</p>;

  return (
    <ul className="repo-list">
      {repos.map((repo) => (
        <li key={repo.id}>
          <strong>{repo.name}</strong> ({repo.stars})
        </li>
      ))}
    </ul>
  );
}`],

  // ---------------------------------------------------------------- json
  ["json", String.raw`{ "name": "Ada", "age": 36, "admin": true }`],
  ["json", String.raw`{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true,
    "outDir": "dist"
  },
  "include": ["src"]
}`],
  ["json", String.raw`[
  {
    "id": 101,
    "title": "Fix login redirect",
    "status": "open",
    "assignee": null,
    "labels": ["bug", "auth"],
    "estimate": 2.5
  },
  {
    "id": 102,
    "title": "Add dark mode",
    "status": "in_progress",
    "assignee": {
      "login": "mira",
      "email": "mira@example.com"
    },
    "labels": ["feature"],
    "estimate": 5
  }
]`],

  // ---------------------------------------------------------------- python
  ["python", String.raw`print(sorted(words, key=len, reverse=True)[:5])`],
  ["python", String.raw`import csv

totals = {}
with open("sales.csv", newline="") as f:
    for row in csv.DictReader(f):
        region = row["region"]
        totals[region] = totals.get(region, 0) + float(row["amount"])

for region, amount in totals.items():
    print(f"{region}: {amount:.2f}")`],
  ["python", String.raw`from dataclasses import dataclass, field
from typing import List


@dataclass
class Task:
    title: str
    priority: int = 0
    done: bool = False


@dataclass
class TaskList:
    tasks: List[Task] = field(default_factory=list)

    def add(self, title: str, priority: int = 0) -> Task:
        task = Task(title, priority)
        self.tasks.append(task)
        return task

    def pending(self) -> List[Task]:
        return [t for t in self.tasks if not t.done]


if __name__ == "__main__":
    todo = TaskList()
    todo.add("write tests", priority=2)
    todo.add("update docs")
    for task in sorted(todo.pending(), key=lambda t: -t.priority):
        print(task.title)`],

  // ---------------------------------------------------------------- bash
  ["bash", String.raw`find . -name "*.log" -mtime +7 -exec rm {} \;`],
  ["bash", String.raw`#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="/var/backups/db"
mkdir -p "$BACKUP_DIR"
pg_dump mydb | gzip > "$BACKUP_DIR/mydb-$(date +%F).sql.gz"
echo "Backup written to $BACKUP_DIR"`],
  ["bash", String.raw`usage() {
  echo "Usage: $0 [-v] [-o output] file..." >&2
  exit 1
}

verbose=0
output="out.txt"

while getopts "vo:" opt; do
  case "$opt" in
    v) verbose=1 ;;
    o) output="$OPTARG" ;;
    *) usage ;;
  esac
done
shift $((OPTIND - 1))

[ "$#" -eq 0 ] && usage

for file in "$@"; do
  if [[ ! -f "$file" ]]; then
    echo "skipping $file: not found" >&2
    continue
  fi
  [ "$verbose" -eq 1 ] && echo "processing $file"
  wc -l "$file" >> "$output"
done`],

  // ---------------------------------------------------------------- shellsession
  ["shellsession", String.raw`$ node --version
v20.11.1`],
  ["shellsession", String.raw`$ git status
On branch main
Your branch is up to date with 'origin/main'.

Changes not staged for commit:
  modified:   src/index.ts

$ git add -A && git commit -m "fix typo"
[main 3f2a1c9] fix typo
 1 file changed, 1 insertion(+), 1 deletion(-)`],
  ["shellsession", String.raw`user@devbox:~/project$ npm install
added 214 packages, and audited 215 packages in 6s

38 packages are looking for funding
  run 'npm fund' for details

found 0 vulnerabilities
user@devbox:~/project$ npm test

> project@1.0.0 test
> vitest run

 RUN  v1.2.0 /home/user/project

 ✓ test/math.test.ts (4)
 ✓ test/parse.test.ts (7)

 Test Files  2 passed (2)
      Tests  11 passed (11)
user@devbox:~/project$ ls dist
index.js  index.d.ts`],

  // ---------------------------------------------------------------- ruby
  ["ruby", String.raw`puts [1, 2, 3].map { |n| n * 2 }.sum`],
  ["ruby", String.raw`class Account
  attr_reader :balance

  def initialize(balance = 0)
    @balance = balance
  end

  def deposit(amount)
    raise ArgumentError, "amount must be positive" unless amount.positive?
    @balance += amount
  end
end`],
  ["ruby", String.raw`class ArticlesController < ApplicationController
  before_action :set_article, only: %i[show edit update destroy]

  def index
    @articles = Article.order(created_at: :desc).limit(20)
  end

  def create
    @article = Article.new(article_params)
    if @article.save
      redirect_to @article, notice: "Article was created."
    else
      render :new, status: :unprocessable_entity
    end
  end

  private

  def set_article
    @article = Article.find(params[:id])
  end

  def article_params
    params.require(:article).permit(:title, :body)
  end
end`],

  // ---------------------------------------------------------------- php
  ["php", String.raw`$active = array_filter($users, fn($u) => $u['active']);`],
  ["php", String.raw`<?php

function slugify(string $text): string
{
    $text = strtolower(trim($text));
    $text = preg_replace('/[^a-z0-9]+/', '-', $text);
    return trim($text, '-');
}

echo slugify("Hello World!");`],
  ["php", String.raw`namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function index()
    {
        $posts = Post::latest()->paginate(10);
        return view('posts.index', compact('posts'));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|max:255',
            'body' => 'required',
        ]);

        $post = Post::create($validated);

        return redirect()->route('posts.show', $post);
    }
}`],

  // ---------------------------------------------------------------- go
  ["go", String.raw`fmt.Println(strings.Join(names, ", "))`],
  ["go", String.raw`func readConfig(path string) (*Config, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, fmt.Errorf("read config: %w", err)
	}
	var cfg Config
	if err := json.Unmarshal(data, &cfg); err != nil {
		return nil, err
	}
	return &cfg, nil
}`],
  ["go", String.raw`package main

import (
	"encoding/json"
	"log"
	"net/http"
	"sync"
)

type Counter struct {
	mu    sync.Mutex
	count int
}

func (c *Counter) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	c.mu.Lock()
	c.count++
	n := c.count
	c.mu.Unlock()

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]int{"hits": n})
}

func main() {
	http.Handle("/hits", &Counter{})
	log.Fatal(http.ListenAndServe(":8080", nil))
}`],

  // ---------------------------------------------------------------- rust
  ["rust", String.raw`let evens: Vec<i32> = (1..=10).filter(|x| x % 2 == 0).collect();`],
  ["rust", String.raw`#[derive(Debug, Clone)]
struct Point {
    x: f64,
    y: f64,
}

impl Point {
    fn distance(&self, other: &Point) -> f64 {
        ((self.x - other.x).powi(2) + (self.y - other.y).powi(2)).sqrt()
    }
}`],
  ["rust", String.raw`use std::collections::HashMap;
use std::fs;
use std::io;

enum Command {
    Count,
    Top(usize),
}

fn word_counts(text: &str) -> HashMap<String, usize> {
    let mut map = HashMap::new();
    for word in text.split_whitespace() {
        *map.entry(word.to_lowercase()).or_insert(0) += 1;
    }
    map
}

fn main() -> io::Result<()> {
    let text = fs::read_to_string("input.txt")?;
    let counts = word_counts(&text);
    let cmd = Command::Top(5);

    match cmd {
        Command::Count => println!("{} unique words", counts.len()),
        Command::Top(n) => {
            let mut pairs: Vec<_> = counts.iter().collect();
            pairs.sort_by(|a, b| b.1.cmp(a.1));
            for (word, count) in pairs.into_iter().take(n) {
                println!("{word}: {count}");
            }
        }
    }
    Ok(())
}`],

  // ---------------------------------------------------------------- java
  ["java", String.raw`List<String> names = new ArrayList<>();
names.add("Alice");`],
  ["java", String.raw`public static Map<String, Long> countByCity(List<Customer> customers) {
    return customers.stream()
        .filter(c -> c.getCity() != null)
        .collect(Collectors.groupingBy(Customer::getCity, Collectors.counting()));
}`],
  ["java", String.raw`package com.example.inventory;

import java.util.HashMap;
import java.util.Map;

public class Inventory {
    private final Map<String, Integer> stock = new HashMap<>();

    public void add(String sku, int quantity) {
        stock.merge(sku, quantity, Integer::sum);
    }

    public boolean remove(String sku, int quantity) {
        int current = stock.getOrDefault(sku, 0);
        if (current < quantity) {
            return false;
        }
        stock.put(sku, current - quantity);
        return true;
    }

    public static void main(String[] args) {
        Inventory inv = new Inventory();
        inv.add("ABC-1", 10);
        System.out.println("Removed: " + inv.remove("ABC-1", 4));
    }
}`],

  // ---------------------------------------------------------------- c
  ["c", String.raw`#include <stdio.h>
int main(void) { printf("Hello, world\n"); return 0; }`],
  ["c", String.raw`typedef struct {
    char *data;
    size_t len;
} Buffer;

Buffer *buffer_new(size_t len) {
    Buffer *b = malloc(sizeof(Buffer));
    b->data = calloc(len, sizeof(char));
    b->len = len;
    return b;
}`],
  ["c", String.raw`#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_LINE 256

int main(int argc, char *argv[]) {
    if (argc < 2) {
        fprintf(stderr, "usage: %s <file>\n", argv[0]);
        return EXIT_FAILURE;
    }

    FILE *fp = fopen(argv[1], "r");
    if (fp == NULL) {
        perror("fopen");
        return EXIT_FAILURE;
    }

    char line[MAX_LINE];
    int count = 0;
    while (fgets(line, sizeof line, fp) != NULL) {
        if (strstr(line, "ERROR") != NULL) {
            count++;
        }
    }

    fclose(fp);
    printf("%d error lines\n", count);
    return 0;
}`],

  // ---------------------------------------------------------------- cpp
  ["cpp", String.raw`std::vector<int> v{3, 1, 2};
std::sort(v.begin(), v.end());`],
  ["cpp", String.raw`template <typename T>
class Stack {
public:
    void push(const T& value) { items_.push_back(value); }
    T pop() {
        T top = items_.back();
        items_.pop_back();
        return top;
    }
private:
    std::vector<T> items_;
};`],
  ["cpp", String.raw`#include <iostream>
#include <map>
#include <string>
#include <memory>

class Shape {
public:
    virtual ~Shape() = default;
    virtual double area() const = 0;
};

class Circle : public Shape {
public:
    explicit Circle(double r) : r_(r) {}
    double area() const override { return 3.14159 * r_ * r_; }
private:
    double r_;
};

int main() {
    std::map<std::string, std::unique_ptr<Shape>> shapes;
    shapes["small"] = std::make_unique<Circle>(1.0);
    shapes["large"] = std::make_unique<Circle>(5.0);

    for (const auto& [name, shape] : shapes) {
        std::cout << name << ": " << shape->area() << std::endl;
    }
    return 0;
}`],

  // ---------------------------------------------------------------- csharp
  ["csharp", String.raw`var adults = people.Where(p => p.Age >= 18).Select(p => p.Name).ToList();`],
  ["csharp", String.raw`public class Order
{
    public int Id { get; set; }
    public string Customer { get; set; } = string.Empty;
    public decimal Total { get; private set; }

    public void AddLine(decimal price, int qty) => Total += price * qty;
}`],
  ["csharp", String.raw`using Microsoft.AspNetCore.Mvc;

namespace Shop.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly IProductService _service;

    public ProductsController(IProductService service)
    {
        _service = service;
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductDto>> Get(int id)
    {
        var product = await _service.FindAsync(id);
        if (product is null)
        {
            return NotFound();
        }
        return Ok(product);
    }
}`],

  // ---------------------------------------------------------------- sql
  ["sql", String.raw`SELECT id, email FROM users WHERE created_at > NOW() - INTERVAL '7 days';`],
  ["sql", String.raw`CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    total NUMERIC(10, 2) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_customer ON orders (customer_id);`],
  ["sql", String.raw`WITH monthly AS (
    SELECT
        customer_id,
        DATE_TRUNC('month', created_at) AS month,
        SUM(total) AS revenue
    FROM orders
    WHERE status = 'paid'
    GROUP BY customer_id, DATE_TRUNC('month', created_at)
)
SELECT
    c.name,
    m.month,
    m.revenue,
    RANK() OVER (PARTITION BY m.month ORDER BY m.revenue DESC) AS rank
FROM monthly m
JOIN customers c ON c.id = m.customer_id
WHERE m.revenue > 1000
ORDER BY m.month, rank
LIMIT 50;`],

  // ---------------------------------------------------------------- css
  ["css", String.raw`.btn:hover { background-color: #0055ff; color: white; }`],
  ["css", String.raw`.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0 16px;
  max-width: 1200px;
  margin: 0 auto;
}`],
  ["css", String.raw`:root {
  --brand: #6b4eff;
  --text: #1a1a1a;
  --radius: 8px;
}

body {
  font-family: system-ui, sans-serif;
  color: var(--text);
  line-height: 1.5;
}

.card {
  border: 1px solid #e5e5e5;
  border-radius: var(--radius);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
  transition: transform 0.2s ease;
}

.card:hover {
  transform: translateY(-2px);
}

@media (max-width: 600px) {
  .card {
    border-radius: 0;
  }
}`],

  // ---------------------------------------------------------------- scss
  ["scss", String.raw`$primary: #3366ff;
.link { color: $primary; &:hover { color: darken($primary, 10%); } }`],
  ["scss", String.raw`@mixin truncate($lines: 1) {
  display: -webkit-box;
  -webkit-line-clamp: $lines;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.title {
  @include truncate(2);
}`],
  ["scss", String.raw`@use "sass:map";

$breakpoints: (
  sm: 576px,
  md: 768px,
  lg: 992px,
);

@mixin above($name) {
  @media (min-width: map.get($breakpoints, $name)) {
    @content;
  }
}

.nav {
  display: none;

  &__item {
    padding: 0.5rem 1rem;

    &--active {
      font-weight: bold;
    }
  }

  @include above(md) {
    display: flex;
  }
}`],

  // ---------------------------------------------------------------- yaml
  ["yaml", String.raw`name: build
on: [push, pull_request]`],
  ["yaml", String.raw`services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: example
    volumes:
      - pgdata:/var/lib/postgresql/data
volumes:
  pgdata:`],
  ["yaml", String.raw`apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  labels:
    app: web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
        - name: web
          image: registry.example.com/web:1.4.2
          ports:
            - containerPort: 8080
          resources:
            limits:
              memory: "256Mi"
              cpu: "500m"`],

  // ---------------------------------------------------------------- markdown
  ["markdown", String.raw`## Installation

Run the installer and follow the **on-screen** prompts.`],
  ["markdown", String.raw`# Changelog

## [1.2.0] - 2026-03-14

### Added
- Support for custom themes
- New *compact* layout option

### Fixed
- Crash when the config file is empty ([#42](https://github.com/example/repo/issues/42))`],
  ["markdown", String.raw`# Weather CLI

> A tiny command-line tool that prints the forecast for your city.

## Features

- Current conditions and a 5-day forecast
- Metric and imperial units
- Works offline with cached data

## Usage

1. Install the package globally.
2. Set your API key in the environment.
3. Run the command with a city name.

## Options

| Flag        | Description                 | Default  |
|-------------|-----------------------------|----------|
| --units     | metric or imperial          | metric   |
| --days      | number of days to show      | 5        |

## License

MIT, see [LICENSE](LICENSE) for details.`],

  // ---------------------------------------------------------------- xml (incl. HTML)
  ["xml", String.raw`<div class="card"><h2>Welcome</h2><p>Thanks for signing up.</p></div>`],
  ["xml", String.raw`<?xml version="1.0" encoding="UTF-8"?>
<dependency>
  <groupId>org.junit.jupiter</groupId>
  <artifactId>junit-jupiter</artifactId>
  <version>5.10.0</version>
  <scope>test</scope>
</dependency>`],
  ["xml", String.raw`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Contact</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main>
    <h1>Contact us</h1>
    <form action="/contact" method="post">
      <label for="email">Email</label>
      <input type="email" id="email" name="email" required>
      <label for="msg">Message</label>
      <textarea id="msg" name="message" rows="4"></textarea>
      <button type="submit">Send</button>
    </form>
  </main>
  <script src="app.js"></script>
</body>
</html>`],

  // ---------------------------------------------------------------- diff
  ["diff", String.raw`@@ -12,1 +12,1 @@
-const retries = 3;
+const retries = 5;`],
  ["diff", String.raw`--- a/config/settings.py
+++ b/config/settings.py
@@ -20,7 +20,7 @@ INSTALLED_APPS = [
     "django.contrib.auth",
     "django.contrib.contenttypes",
 ]
-DEBUG = True
+DEBUG = False
 ALLOWED_HOSTS = ["example.com"]`],
  ["diff", String.raw`diff --git a/src/utils.js b/src/utils.js
index 4b1c2d3..9e8f7a6 100644
--- a/src/utils.js
+++ b/src/utils.js
@@ -1,12 +1,14 @@
 export function formatPrice(value) {
-  return "$" + value;
+  return "$" + value.toFixed(2);
 }

 export function clamp(n, min, max) {
-  if (n < min) return min;
-  if (n > max) return max;
-  return n;
+  return Math.min(Math.max(n, min), max);
 }
+
+export function sum(list) {
+  return list.reduce((a, b) => a + b, 0);
+}`],

  // ---------------------------------------------------------------- kotlin
  ["kotlin", String.raw`val adults = people.filter { it.age >= 18 }.map { it.name }`],
  ["kotlin", String.raw`data class User(val id: Long, val name: String, val email: String?)

fun User.displayName(): String {
    return if (email != null) "$name <$email>" else name
}

fun main() {
    val user = User(1, "Sam", null)
    println(user.displayName())
}`],
  ["kotlin", String.raw`import kotlinx.coroutines.*

class WeatherRepository(private val api: WeatherApi) {
    private val cache = mutableMapOf<String, Forecast>()

    suspend fun forecast(city: String): Forecast {
        cache[city]?.let { return it }
        val result = withContext(Dispatchers.IO) {
            api.fetchForecast(city)
        }
        cache[city] = result
        return result
    }
}

sealed class UiState {
    object Loading : UiState()
    data class Success(val forecast: Forecast) : UiState()
    data class Failure(val message: String) : UiState()
}

fun render(state: UiState) = when (state) {
    is UiState.Loading -> println("Loading...")
    is UiState.Success -> println("Temp: " + state.forecast.temp)
    is UiState.Failure -> println("Error: " + state.message)
}`],

  // ---------------------------------------------------------------- swift
  ["swift", String.raw`let doubled = numbers.map { $0 * 2 }`],
  ["swift", String.raw`struct Temperature {
    var celsius: Double

    var fahrenheit: Double {
        return celsius * 9 / 5 + 32
    }
}

let today = Temperature(celsius: 21.5)
print("It is \(today.fahrenheit)°F")`],
  ["swift", String.raw`import SwiftUI

struct TodoItem: Identifiable {
    let id = UUID()
    var title: String
    var isDone = false
}

struct TodoListView: View {
    @State private var items: [TodoItem] = []
    @State private var newTitle = ""

    var body: some View {
        NavigationStack {
            List {
                ForEach($items) { $item in
                    Toggle(item.title, isOn: $item.isDone)
                }
            }
            .navigationTitle("Todos")
            .toolbar {
                Button("Add") {
                    guard !newTitle.isEmpty else { return }
                    items.append(TodoItem(title: newTitle))
                    newTitle = ""
                }
            }
        }
    }
}`],

  // ---------------------------------------------------------------- dockerfile
  ["dockerfile", String.raw`FROM nginx:alpine
COPY ./public /usr/share/nginx/html`],
  ["dockerfile", String.raw`FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`],
  ["dockerfile", String.raw`ARG NODE_VERSION=20

FROM node:$NODE_VERSION-alpine AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:$NODE_VERSION-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /src/dist ./dist
COPY --from=build /src/package.json ./
RUN npm install --omit=dev && \
    addgroup -S app && adduser -S app -G app
USER app
HEALTHCHECK CMD wget -qO- http://localhost:3000/health || exit 1
EXPOSE 3000
ENTRYPOINT ["node", "dist/server.js"]`],

  // ---------------------------------------------------------------- toml
  ["toml", String.raw`[dependencies]
serde = { version = "1.0", features = ["derive"] }`],
  ["toml", String.raw`[project]
name = "weather-cli"
version = "0.3.1"
requires-python = ">=3.10"
dependencies = ["httpx>=0.27", "rich"]

[project.scripts]
weather = "weather_cli.main:run"`],
  ["toml", String.raw`title = "Site configuration"
base_url = "https://example.org"
paginate = 10
draft = false

[author]
name = "Jordan Lee"
since = 2019-04-12

[server]
host = "127.0.0.1"
port = 8080
timeout_seconds = 30.5

[[menu.main]]
name = "Blog"
url = "/blog/"
weight = 1

[[menu.main]]
name = "About"
url = "/about/"
weight = 2`],

  // ---------------------------------------------------------------- graphql
  ["graphql", String.raw`query { viewer { login avatarUrl } }`],
  ["graphql", String.raw`query GetPosts($first: Int!, $after: String) {
  posts(first: $first, after: $after) {
    edges {
      node { ...PostFields }
    }
    pageInfo { hasNextPage endCursor }
  }
}

fragment PostFields on Post { id title publishedAt }`],
  ["graphql", String.raw`scalar DateTime

enum Role {
  ADMIN
  EDITOR
  VIEWER
}

type User {
  id: ID!
  name: String!
  email: String
  role: Role!
  posts: [Post!]!
}

type Post {
  id: ID!
  title: String!
  body: String
  author: User!
  createdAt: DateTime!
}

type Query {
  user(id: ID!): User
  posts(limit: Int = 10): [Post!]!
}

type Mutation {
  createPost(title: String!, body: String): Post!
}`],

  // ---------------------------------------------------------------- powershell
  ["powershell", String.raw`Get-ChildItem -Path . -Filter *.log -Recurse | Remove-Item -Force`],
  ["powershell", String.raw`function Get-DiskUsage {
    param(
        [Parameter(Mandatory = $true)]
        [string]$Path
    )
    $size = (Get-ChildItem -Path $Path -Recurse -File | Measure-Object -Property Length -Sum).Sum
    [math]::Round($size / 1MB, 2)
}

Get-DiskUsage -Path "C:\Projects"`],
  ["powershell", String.raw`$ErrorActionPreference = "Stop"
$servers = @("web01", "web02", "db01")
$results = @()

foreach ($server in $servers) {
    try {
        $ping = Test-Connection -ComputerName $server -Count 1 -Quiet
        $results += [PSCustomObject]@{
            Server = $server
            Online = $ping
            Checked = Get-Date -Format "yyyy-MM-dd HH:mm"
        }
    }
    catch {
        Write-Warning "Could not reach $server - $($_.Exception.Message)"
    }
}

$results | Where-Object { -not $_.Online } | ForEach-Object {
    Write-Host "$($_.Server) is offline" -ForegroundColor Red
}

$results | Export-Csv -Path ".\status.csv" -NoTypeInformation`],

  // ---------------------------------------------------------------- hcl
  ["hcl", String.raw`variable "region" {
  default = "us-east-1"
}`],
  ["hcl", String.raw`resource "aws_s3_bucket" "assets" {
  bucket = "my-app-assets"

  tags = {
    Environment = "production"
    Team        = "web"
  }
}`],
  ["hcl", String.raw`terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }
}

provider "google" {
  project = var.project_id
  region  = var.region
}

module "network" {
  source       = "./modules/network"
  name         = "main-vpc"
  subnet_count = 3
}

resource "google_compute_instance" "app" {
  name         = "app-server"
  machine_type = "e2-medium"
  zone         = "us-central1-a"

  boot_disk {
    initialize_params {
      image = "debian-cloud/debian-12"
    }
  }
}

output "instance_ip" {
  value = google_compute_instance.app.network_interface[0].network_ip
}`],

  // ---------------------------------------------------------------- lua
  ["lua", String.raw`local fruits = {"apple", "banana", "cherry"}
for i, name in ipairs(fruits) do print(i, name) end`],
  ["lua", String.raw`local function greet(person)
  if person.nickname ~= nil then
    return "Hi, " .. person.nickname .. "!"
  end
  return "Hello, " .. person.name
end

print(greet({ name = "Robert", nickname = "Bob" }))`],
  ["lua", String.raw`local Queue = {}
Queue.__index = Queue

function Queue.new()
  local self = setmetatable({}, Queue)
  self.first = 1
  self.last = 0
  self.items = {}
  return self
end

function Queue:push(value)
  self.last = self.last + 1
  self.items[self.last] = value
end

function Queue:pop()
  if self.first > self.last then
    return nil
  end
  local value = self.items[self.first]
  self.items[self.first] = nil
  self.first = self.first + 1
  return value
end

return Queue`],

  // ---------------------------------------------------------------- dart
  ["dart", String.raw`final List<String> names = users.map((u) => u.name).toList();`],
  ["dart", String.raw`class Point {
  final double x;
  final double y;

  const Point(this.x, this.y);

  Point operator +(Point other) => Point(x + other.x, y + other.y);

  @override
  String toString() => 'Point($x, $y)';
}`],
  ["dart", String.raw`import 'package:flutter/material.dart';

void main() => runApp(const MyApp());

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Demo',
      home: Scaffold(
        appBar: AppBar(title: const Text('Home')),
        body: const Center(
          child: Text('Hello from Flutter'),
        ),
        floatingActionButton: FloatingActionButton(
          onPressed: () => debugPrint('tapped'),
          child: const Icon(Icons.add),
        ),
      ),
    );
  }
}`],

  // ---------------------------------------------------------------- elixir
  ["elixir", String.raw`Enum.map([1, 2, 3], fn x -> x * 2 end) |> Enum.sum()`],
  ["elixir", String.raw`defmodule Greeter do
  def hello(%{name: name}) when is_binary(name) do
    "Hello, #{name}!"
  end

  def hello(_), do: "Hello, stranger!"
end

IO.puts Greeter.hello(%{name: "Ana"})`],
  ["elixir", String.raw`defmodule Cache do
  use GenServer

  def start_link(opts \\ []) do
    GenServer.start_link(__MODULE__, %{}, Keyword.put_new(opts, :name, __MODULE__))
  end

  def get(key), do: GenServer.call(__MODULE__, {:get, key})
  def put(key, value), do: GenServer.cast(__MODULE__, {:put, key, value})

  @impl true
  def init(state), do: {:ok, state}

  @impl true
  def handle_call({:get, key}, _from, state) do
    {:reply, Map.get(state, key), state}
  end

  @impl true
  def handle_cast({:put, key, value}, state) do
    {:noreply, Map.put(state, key, value)}
  end
end`],

  // ---------------------------------------------------------------- r
  ["r", String.raw`df <- read.csv("data.csv", stringsAsFactors = FALSE)
summary(df)`],
  ["r", String.raw`library(ggplot2)

ggplot(mtcars, aes(x = wt, y = mpg, color = factor(cyl))) +
  geom_point(size = 3) +
  geom_smooth(method = "lm", se = FALSE) +
  labs(title = "Weight vs MPG", x = "Weight", y = "Miles per gallon") +
  theme_minimal()`],
  ["r", String.raw`library(dplyr)
library(tidyr)

normalize <- function(x) {
  (x - min(x, na.rm = TRUE)) / (max(x, na.rm = TRUE) - min(x, na.rm = TRUE))
}

sales <- read.csv("sales.csv")

summary_tbl <- sales %>%
  filter(!is.na(revenue)) %>%
  mutate(score = normalize(revenue)) %>%
  group_by(region, quarter) %>%
  summarise(
    total = sum(revenue),
    avg_score = mean(score),
    .groups = "drop"
  ) %>%
  pivot_wider(names_from = quarter, values_from = total)

print(head(summary_tbl, 10))
write.csv(summary_tbl, "summary.csv", row.names = FALSE)`],

  // ---------------------------------------------------------------- zig
  ["zig", String.raw`const std = @import("std");
pub fn main() void { std.debug.print("hi {d}\n", .{42}); }`],
  ["zig", String.raw`fn add(a: i32, b: i32) i32 {
    return a + b;
}

test "add works" {
    try std.testing.expectEqual(@as(i32, 5), add(2, 3));
}`],
  ["zig", String.raw`const std = @import("std");

const Item = struct {
    name: []const u8,
    qty: u32,
};

pub fn main() !void {
    var gpa = std.heap.GeneralPurposeAllocator(.{}){};
    defer _ = gpa.deinit();
    const allocator = gpa.allocator();

    var list = std.ArrayList(Item).init(allocator);
    defer list.deinit();

    try list.append(.{ .name = "bolts", .qty = 40 });
    try list.append(.{ .name = "nuts", .qty = 25 });

    var total: u32 = 0;
    for (list.items) |item| {
        total += item.qty;
    }

    const stdout = std.io.getStdOut().writer();
    try stdout.print("total: {d}\n", .{total});
}`],

  // ---------------------------------------------------------------- scala
  ["scala", String.raw`val evens = (1 to 10).filter(_ % 2 == 0).toList`],
  ["scala", String.raw`sealed trait Shape
case class Circle(r: Double) extends Shape
case class Rect(w: Double, h: Double) extends Shape

def area(s: Shape): Double = s match {
  case Circle(r)  => math.Pi * r * r
  case Rect(w, h) => w * h
}`],
  ["scala", String.raw`import scala.concurrent.{Future, Await}
import scala.concurrent.ExecutionContext.Implicits.global
import scala.concurrent.duration._

trait UserRepo {
  def find(id: Int): Future[Option[String]]
}

object InMemoryRepo extends UserRepo {
  private val users = Map(1 -> "alice", 2 -> "bob")
  def find(id: Int): Future[Option[String]] = Future(users.get(id))
}

object Main extends App {
  val ids = List(1, 2, 3)

  val lookups: Future[List[String]] = Future.sequence(
    ids.map(id => InMemoryRepo.find(id).map(_.getOrElse("unknown")))
  )

  val names = Await.result(lookups, 2.seconds)
  names.zipWithIndex.foreach { case (name, i) =>
    println(s"$i: $name")
  }
}`],

  // ---------------------------------------------------------------- haskell
  ["haskell", String.raw`main :: IO ()
main = mapM_ print [x * x | x <- [1..10], even x]`],
  ["haskell", String.raw`data Tree a = Leaf | Node (Tree a) a (Tree a)

insert :: Ord a => a -> Tree a -> Tree a
insert x Leaf = Node Leaf x Leaf
insert x t@(Node l v r)
  | x < v     = Node (insert x l) v r
  | x > v     = Node l v (insert x r)
  | otherwise = t`],
  ["haskell", String.raw`module Main where

import qualified Data.Map.Strict as Map
import Data.Char (toLower, isAlpha)
import Data.List (sortBy)
import Data.Ord (comparing, Down(..))

wordFreq :: String -> Map.Map String Int
wordFreq = foldr bump Map.empty . words . map normalize
  where
    normalize c = if isAlpha c then toLower c else ' '
    bump w = Map.insertWith (+) w 1

topN :: Int -> Map.Map String Int -> [(String, Int)]
topN n = take n . sortBy (comparing (Down . snd)) . Map.toList

main :: IO ()
main = do
  contents <- readFile "input.txt"
  let freqs = wordFreq contents
  mapM_ (\(w, c) -> putStrLn (w ++ ": " ++ show c)) (topN 10 freqs)`],

  // ---------------------------------------------------------------- julia
  ["julia", String.raw`squares = [x^2 for x in 1:10 if isodd(x)]
println(sum(squares))`],
  ["julia", String.raw`function fib(n::Int)::Int
    n <= 1 && return n
    a, b = 0, 1
    for _ in 2:n
        a, b = b, a + b
    end
    return b
end

@time fib(40)`],
  ["julia", String.raw`using Statistics
using LinearAlgebra

abstract type Shape end

struct Circle <: Shape
    r::Float64
end

struct Square <: Shape
    side::Float64
end

area(c::Circle) = π * c.r^2
area(s::Square) = s.side^2

shapes = Shape[Circle(1.0), Square(2.0), Circle(0.5)]
areas = area.(shapes)

println("mean area: ", mean(areas))
println("std dev:   ", std(areas))

A = [1.0 2.0; 3.0 4.0]
println("determinant: $(det(A))")`],

  // ---------------------------------------------------------------- nginx
  ["nginx", String.raw`location /api/ {
    proxy_pass http://127.0.0.1:3000/;
}`],
  ["nginx", String.raw`server {
    listen 80;
    server_name example.com www.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name example.com;
    root /var/www/example;
}`],
  ["nginx", String.raw`upstream app_servers {
    least_conn;
    server 10.0.0.11:8080;
    server 10.0.0.12:8080;
    keepalive 32;
}

server {
    listen 443 ssl http2;
    server_name app.example.com;

    ssl_certificate     /etc/letsencrypt/live/app.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.example.com/privkey.pem;

    client_max_body_size 20m;
    gzip on;
    gzip_types text/css application/javascript application/json;

    location /static/ {
        alias /srv/app/static/;
        expires 30d;
    }

    location / {
        proxy_pass http://app_servers;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}`],

  // ---------------------------------------------------------------- makefile
  ["makefile", "build:\n\tgo build -o bin/app ./cmd/app"],
  ["makefile", ".PHONY: test lint clean\n\ntest:\n\tpytest -q\n\nlint:\n\truff check .\n\nclean:\n\trm -rf build dist *.egg-info"],
  ["makefile", "CC = gcc\nCFLAGS = -Wall -Wextra -O2\nLDFLAGS = -lm\n\nSRC := $(wildcard src/*.c)\nOBJ := $(SRC:src/%.c=build/%.o)\nTARGET = bin/calc\n\nall: $(TARGET)\n\n$(TARGET): $(OBJ)\n\t@mkdir -p $(dir $@)\n\t$(CC) $(OBJ) -o $@ $(LDFLAGS)\n\nbuild/%.o: src/%.c\n\t@mkdir -p build\n\t$(CC) $(CFLAGS) -c $< -o $@\n\nclean:\n\trm -rf build bin\n\n.PHONY: all clean"],

  // ---------------------------------------------------------------- ini (INI + .env)
  ["ini", String.raw`DATABASE_URL=postgres://app:secret@localhost:5432/app
PORT=3000`],
  ["ini", String.raw`[core]
	editor = vim
	autocrlf = input
[user]
	name = Jamie Doe
	email = jamie@example.com
[alias]
	co = checkout
	st = status`],
  ["ini", String.raw`; Application settings
[database]
host = localhost
port = 3306
name = inventory
user = inventory_app
password = changeme

[logging]
level = INFO
file = /var/log/inventory/app.log
max_size_mb = 50
backups = 5

[mail]
smtp_host = smtp.example.com
smtp_port = 587
use_tls = true
from_address = noreply@example.com`],

  // ---------------------------------------------------------------- protobuf
  ["protobuf", String.raw`message Ping {
  int64 timestamp = 1;
}`],
  ["protobuf", String.raw`syntax = "proto3";

package billing.v1;

message Invoice {
  string id = 1;
  string customer_id = 2;
  repeated LineItem items = 3;
  int64 total_cents = 4;
}`],
  ["protobuf", String.raw`package inventory;

option go_package = "github.com/example/inventory/gen;inventorypb";

import "google/protobuf/timestamp.proto";

enum StockStatus {
  STOCK_STATUS_UNSPECIFIED = 0;
  IN_STOCK = 1;
  OUT_OF_STOCK = 2;
}

message Product {
  string sku = 1;
  string name = 2;
  StockStatus status = 3;
  map<string, string> attributes = 4;
  google.protobuf.Timestamp updated_at = 5;
}

message GetProductRequest {
  string sku = 1;
}

service InventoryService {
  rpc GetProduct(GetProductRequest) returns (Product);
  rpc WatchStock(GetProductRequest) returns (stream Product);
}`],

  // ---------------------------------------------------------------- solidity
  ["solidity", String.raw`mapping(address => uint256) public balances;`],
  ["solidity", String.raw`// SPDX-License-Identifier: MIT
contract Counter {
    uint256 public count;

    event Incremented(address indexed by, uint256 newCount);

    function increment() external {
        count += 1;
        emit Incremented(msg.sender, count);
    }
}`],
  ["solidity", String.raw`pragma solidity ^0.8.20;

contract Escrow {
    address public immutable buyer;
    address payable public immutable seller;
    bool public released;

    error NotBuyer();
    error AlreadyReleased();

    constructor(address payable _seller) payable {
        buyer = msg.sender;
        seller = _seller;
    }

    modifier onlyBuyer() {
        if (msg.sender != buyer) revert NotBuyer();
        _;
    }

    function release() external onlyBuyer {
        if (released) revert AlreadyReleased();
        released = true;
        (bool ok, ) = seller.call{value: address(this).balance}("");
        require(ok, "transfer failed");
    }
}`],

  // ---------------------------------------------------------------- groovy (incl. Gradle, Jenkinsfile)
  ["groovy", String.raw`def names = ['alice', 'bob'].collect { it.capitalize() }
println names`],
  ["groovy", String.raw`plugins {
    id 'java'
    id 'org.springframework.boot' version '3.2.0'
}

repositories {
    mavenCentral()
}

dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-web'
    testImplementation 'org.junit.jupiter:junit-jupiter'
}`],
  ["groovy", String.raw`pipeline {
    agent any

    environment {
        APP_ENV = 'staging'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        stage('Build') {
            steps {
                sh './gradlew clean build'
            }
        }
        stage('Deploy') {
            when {
                branch 'main'
            }
            steps {
                sh "./deploy.sh $APP_ENV"
            }
        }
    }

    post {
        failure {
            echo 'Build failed'
        }
    }
}`],

  // ---------------------------------------------------------------- nix
  ["nix", String.raw`{ pkgs ? import <nixpkgs> {} }:
pkgs.mkShell { buildInputs = [ pkgs.nodejs pkgs.git ]; }`],
  ["nix", String.raw`{ config, pkgs, ... }:

{
  services.nginx.enable = true;
  networking.firewall.allowedTCPPorts = [ 80 443 ];
  environment.systemPackages = with pkgs; [ vim curl htop ];
  users.users.deploy.isNormalUser = true;
}`],
  ["nix", String.raw`{
  description = "A small Go service";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-24.05";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs { inherit system; };
      in {
        packages.default = pkgs.buildGoModule {
          pname = "hello-service";
          version = "0.1.0";
          src = ./.;
          vendorHash = null;
        };

        devShells.default = pkgs.mkShell {
          packages = with pkgs; [ go gopls golangci-lint ];
        };
      });
}`],

  // ---------------------------------------------------------------- cmake
  ["cmake", String.raw`add_executable(app main.cpp)
target_link_libraries(app PRIVATE fmt::fmt)`],
  ["cmake", String.raw`find_package(OpenSSL REQUIRED)

add_library(netutils STATIC src/http.cpp src/tls.cpp)
target_include_directories(netutils PUBLIC include)
target_link_libraries(netutils PUBLIC OpenSSL::SSL OpenSSL::Crypto)

if(MSVC)
  target_compile_options(netutils PRIVATE /W4)
endif()`],
  ["cmake", String.raw`cmake_minimum_required(VERSION 3.20)
project(ImageTool VERSION 1.2.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

option(BUILD_TESTS "Build unit tests" ON)

include(FetchContent)
FetchContent_Declare(
  googletest
  GIT_REPOSITORY https://github.com/google/googletest.git
  GIT_TAG v1.14.0
)

add_executable(imagetool src/main.cpp src/resize.cpp src/io.cpp)

if(BUILD_TESTS)
  enable_testing()
  FetchContent_MakeAvailable(googletest)
  add_executable(imagetool_tests tests/resize_test.cpp)
  target_link_libraries(imagetool_tests GTest::gtest_main)
  add_test(NAME resize COMMAND imagetool_tests)
endif()

install(TARGETS imagetool DESTINATION bin)`],

  // ---------------------------------------------------------------- prisma
  ["prisma", String.raw`model Tag {
  id   Int    @id @default(autoincrement())
  name String @unique
}`],
  ["prisma", String.raw`datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}`],
  ["prisma", String.raw`enum Role {
  USER
  ADMIN
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  role      Role     @default(USER)
  posts     Post[]
  createdAt DateTime @default(now())
}

model Post {
  id        Int      @id @default(autoincrement())
  title     String
  content   String?
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id])
  authorId  String
  updatedAt DateTime @updatedAt

  @@index([authorId])
}`],

  // ---------------------------------------------------------------- http
  ["http", String.raw`GET /api/users/42 HTTP/1.1
Host: api.example.com
Accept: application/json`],
  ["http", String.raw`HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8
Content-Length: 46
Date: Tue, 10 Mar 2026 09:12:44 GMT

{"error":"not_found","message":"No such user"}`],
  ["http", String.raw`POST /v1/orders HTTP/1.1
Host: shop.example.com
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.abc.def
Content-Type: application/json
User-Agent: curl/8.4.0
Accept: */*
Content-Length: 98

{
  "customerId": "c_1029",
  "items": [
    { "sku": "TSHIRT-M", "qty": 2 },
    { "sku": "MUG-01", "qty": 1 }
  ]
}`],

  // ---------------------------------------------------------------- mermaid
  ["mermaid", String.raw`graph TD
  A[Start] --> B{Logged in?}`],
  ["mermaid", String.raw`sequenceDiagram
    participant U as User
    participant A as API
    participant D as Database
    U->>A: POST /login
    A->>D: find user by email
    D-->>A: user row
    A-->>U: 200 OK + token`],
  ["mermaid", String.raw`flowchart LR
    subgraph Client
        UI[Web App]
        Mobile[Mobile App]
    end

    subgraph Backend
        GW[API Gateway]
        Auth[Auth Service]
        Orders[Order Service]
        Queue[(Message Queue)]
        DB[(PostgreSQL)]
    end

    UI --> GW
    Mobile --> GW
    GW --> Auth
    GW --> Orders
    Orders --> DB
    Orders -- publishes --> Queue
    Queue -. consumed by .-> Notify[Email Worker]

    classDef store fill:#f5f5f5,stroke:#999;
    class DB,Queue store`],

  // ---------------------------------------------------------------- latex
  ["latex", String.raw`The area is $A = \pi r^2$, see Equation~\ref{eq:area}.`],
  ["latex", String.raw`\begin{equation}
  \label{eq:gauss}
  \int_{-\infty}^{\infty} e^{-x^2} \, dx = \sqrt{\pi}
\end{equation}

\begin{itemize}
  \item First point
  \item Second point with \textbf{bold} text
\end{itemize}`],
  ["latex", String.raw`\documentclass[11pt]{article}
\usepackage[utf8]{inputenc}
\usepackage{amsmath}
\usepackage{graphicx}

\title{Notes on Linear Regression}
\author{A. Student}
\date{\today}

\begin{document}
\maketitle

\section{Model}
We assume a linear relationship
\[
  y = X\beta + \varepsilon, \qquad \varepsilon \sim \mathcal{N}(0, \sigma^2 I).
\]

\section{Estimation}
The least squares estimator is
\begin{align}
  \hat{\beta} &= (X^\top X)^{-1} X^\top y.
\end{align}

\begin{figure}[h]
  \centering
  \includegraphics[width=0.6\textwidth]{residuals.png}
  \caption{Residual plot.}
\end{figure}

\end{document}`],

  // ---------------------------------------------------------------- vba
  ["vba", String.raw`MsgBox "Total rows: " & ActiveSheet.UsedRange.Rows.Count`],
  ["vba", String.raw`Function Discount(price As Double, pct As Double) As Double
    If pct < 0 Or pct > 1 Then
        Discount = price
        Exit Function
    End If
    Discount = price * (1 - pct)
End Function`],
  ["vba", String.raw`Option Explicit

Sub HighlightOverdue()
    Dim ws As Worksheet
    Dim lastRow As Long
    Dim i As Long

    Set ws = ThisWorkbook.Worksheets("Invoices")
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row

    Application.ScreenUpdating = False

    For i = 2 To lastRow
        If ws.Cells(i, "D").Value < Date And ws.Cells(i, "E").Value <> "Paid" Then
            ws.Range("A" & i & ":E" & i).Interior.Color = RGB(255, 200, 200)
        Else
            ws.Range("A" & i & ":E" & i).Interior.ColorIndex = xlNone
        End If
    Next i

    Application.ScreenUpdating = True
    MsgBox "Done checking " & (lastRow - 1) & " invoices.", vbInformation
End Sub`],

  // ---------------------------------------------------------------- plaintext
  ["plaintext", String.raw`Thanks for getting back to me so quickly. I think Thursday afternoon works best for the call, but let me know if you would rather move it to Friday morning.`],
  ["plaintext", String.raw`Shopping list
- milk
- eggs (dozen)
- bread
- 2 onions
- coffee beans
- dish soap`],
  ["plaintext", String.raw`2026-03-10 08:14:02 INFO  Server started on port 8080
2026-03-10 08:14:05 INFO  Connected to database
2026-03-10 08:20:41 WARN  Slow request: GET /reports took 2312 ms
2026-03-10 08:22:10 ERROR Payment provider timeout (attempt 2 of 3)
2026-03-10 08:22:13 INFO  Payment provider recovered`],
  ["plaintext", String.raw`Region     Q1      Q2      Q3      Q4
North      1200    1350    1410    1600
South       980    1020    1105    1190
East       1430    1380    1500    1720
West        870     910     960    1050`],
  ["plaintext", String.raw`Maria Gonzalez
1482 Willow Creek Road, Apt 3B
Springfield, OR 97477
United States`],
  ["plaintext", String.raw`Meeting notes, March 4

Attendees: Priya, Tom, Lena
Decisions: ship the beta on the 20th; postpone the pricing page redesign.
Action items: Tom to draft the release notes, Lena to schedule user interviews.`],
  ["plaintext", String.raw`Preheat the oven to 180 degrees. Mix the flour, sugar and a pinch of salt in a large bowl, then add the eggs one at a time. Pour into a greased tin and bake for 35 to 40 minutes, until a skewer comes out clean.`],
  ["plaintext", String.raw`Q: How long does shipping take?
A: Most orders arrive within 3 to 5 business days.

Q: Can I return an item?
A: Yes, within 30 days of delivery, as long as it is unused.`],
];

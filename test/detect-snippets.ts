// Short, everyday snippets for testing automatic language detection: the size of code people paste
// into a README or a chat. Short code is where detection is hardest, so these are kept short on purpose.
// [expected language, code]
export const SNIPPETS: [string, string][] = [
  ["javascript", String.raw`const total = items.reduce((sum, item) => sum + item.price, 0);
console.log(total);`],
  ["javascript", String.raw`document.querySelector("#save").addEventListener("click", async () => {
  const res = await fetch("/api/save", { method: "POST" });
  if (!res.ok) alert("Could not save");
});`],
  ["javascript", String.raw`const express = require("express");
const app = express();
app.get("/", (req, res) => res.send("Hello"));
app.listen(3000);`],
  ["typescript", String.raw`function greet(name: string): string {
  return ` + "`Hello, ${name}`" + String.raw`;
}`],
  ["typescript", String.raw`export interface Todo {
  id: number;
  title: string;
  done?: boolean;
}`],
  ["typescript", String.raw`type Status = "idle" | "loading" | "done";
const status: Status = "idle";`],
  ["tsx", String.raw`export function Button({ label }: { label: string }) {
  return <button className="btn">{label}</button>;
}`],
  ["json", String.raw`{
  "name": "my-app",
  "version": "1.0.0",
  "private": true
}`],
  ["json", String.raw`[{ "id": 1, "tags": ["a", "b"] }, { "id": 2, "tags": [] }]`],
  ["python", String.raw`def add(a, b):
    return a + b

print(add(2, 3))`],
  ["python", String.raw`import requests

res = requests.get("https://api.example.com/users")
for user in res.json():
    print(user["name"])`],
  ["python", String.raw`numbers = [1, 2, 3, 4]
squares = [n * n for n in numbers if n % 2 == 0]
print(f"Squares: {squares}")`],
  ["bash", String.raw`for f in *.log; do
  gzip "$f"
done`],
  ["bash", String.raw`if [ -z "$API_KEY" ]; then
  echo "API_KEY is not set" >&2
  exit 1
fi`],
  ["shellsession", String.raw`$ npm install codelight.js
added 1 package in 1s`],
  ["shellsession", String.raw`$ git status
On branch main
nothing to commit, working tree clean`],
  ["ruby", String.raw`class User < ApplicationRecord
  has_many :posts
  validates :email, presence: true
end`],
  ["ruby", String.raw`[1, 2, 3].each do |n|
  puts n * 2
end`],
  ["php", String.raw`$users = $db->query("SELECT * FROM users")->fetchAll();
foreach ($users as $user) {
    echo $user['name'];
}`],
  ["php", String.raw`<?php
echo "Hello, world!";`],
  ["go", String.raw`func main() {
	name := "world"
	fmt.Println("Hello,", name)
}`],
  ["go", String.raw`resp, err := http.Get(url)
if err != nil {
	return err
}
defer resp.Body.Close()`],
  ["rust", String.raw`fn main() {
    let mut count = 0;
    count += 1;
    println!("{}", count);
}`],
  ["rust", String.raw`let names: Vec<String> = users.iter().map(|u| u.name.clone()).collect();`],
  ["java", String.raw`public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello");
    }
}`],
  ["java", String.raw`List<String> names = users.stream()
    .map(User::getName)
    .collect(Collectors.toList());`],
  ["c", String.raw`#include <stdio.h>

int main(void) {
    printf("Hello\n");
    return 0;
}`],
  ["cpp", String.raw`#include <iostream>

int main() {
    std::cout << "Hello" << std::endl;
}`],
  ["cpp", String.raw`std::vector<int> v{3, 1, 2};
std::sort(v.begin(), v.end());`],
  ["csharp", String.raw`var names = users.Where(u => u.Active).Select(u => u.Name).ToList();
Console.WriteLine(string.Join(", ", names));`],
  ["csharp", String.raw`public class User
{
    public int Id { get; set; }
    public string Name { get; set; }
}`],
  ["sql", String.raw`SELECT name, email FROM users WHERE active = 1 ORDER BY name;`],
  ["sql", String.raw`select count(*) from orders where created_at > now() - interval '7 days';`],
  ["sql", String.raw`CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE
);`],
  ["css", String.raw`.button {
  padding: 8px 16px;
  border-radius: 6px;
  background: #0969da;
}`],
  ["css", String.raw`@media (max-width: 600px) {
  .sidebar { display: none; }
}`],
  ["scss", String.raw`$primary: #0969da;

.button {
  color: $primary;
  &:hover { opacity: 0.8; }
}`],
  ["yaml", String.raw`name: CI
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest`],
  ["yaml", String.raw`services:
  db:
    image: postgres:16
    ports:
      - "5432:5432"`],
  ["markdown", String.raw`## Install

Run ` + "`npm i codelight.js`" + String.raw`, then see the [docs](https://example.com).`],
  ["markdown", String.raw`# Changelog

- **Fixed** the copy button
- Added [themes](themes.md)`],
  ["xml", String.raw`<div class="card">
  <h2>Title</h2>
  <p>Some text.</p>
</div>`],
  ["xml", String.raw`<?xml version="1.0" encoding="UTF-8"?>
<note><to>Asha</to></note>`],
  ["diff", String.raw`@@ -1,3 +1,3 @@
-const a = 1;
+const a = 2;
 console.log(a);`],
  ["kotlin", String.raw`fun main() {
    val names = listOf("a", "b")
    names.forEach { println(it) }
}`],
  ["kotlin", String.raw`data class User(val id: Int, val name: String)`],
  ["swift", String.raw`struct ContentView: View {
    var body: some View {
        Text("Hello")
    }
}`],
  ["swift", String.raw`guard let url = URL(string: path) else { return }
print("Loading \(url)")`],
  ["dockerfile", String.raw`FROM node:20-alpine
WORKDIR /app
COPY . .
RUN npm ci
CMD ["node", "server.js"]`],
  ["toml", String.raw`[package]
name = "my-app"
version = "0.1.0"

[dependencies]
serde = { version = "1", features = ["derive"] }`],
  ["graphql", String.raw`query GetUser($id: ID!) {
  user(id: $id) {
    name
    email
  }
}`],
  ["powershell", String.raw`Get-ChildItem -Path . -Filter *.log | Remove-Item`],
  ["powershell", String.raw`$files = Get-ChildItem C:\logs
foreach ($f in $files) {
    if ($f.Length -gt 1MB) { Write-Host $f.Name }
}`],
  ["hcl", String.raw`resource "aws_s3_bucket" "site" {
  bucket = "my-site"
}`],
  ["lua", String.raw`local function greet(name)
  print("Hello, " .. name)
end

greet("world")`],
  ["dart", String.raw`void main() {
  final names = ['a', 'b'];
  for (final n in names) {
    print('Hello $n');
  }
}`],
  ["elixir", String.raw`defmodule Greeter do
  def hello(name), do: "Hello, #{name}"
end`],
  ["elixir", String.raw`[1, 2, 3]
|> Enum.map(fn x -> x * 2 end)
|> IO.inspect()`],
  ["r", String.raw`df <- read.csv("sales.csv")
summary(df$amount)`],
  ["r", String.raw`library(dplyr)
sales %>% group_by(region) %>% summarise(total = sum(amount))`],
  ["zig", String.raw`const std = @import("std");

pub fn main() void {
    std.debug.print("Hello\n", .{});
}`],
  ["scala", String.raw`case class User(name: String, age: Int)

val adults = users.filter(_.age >= 18)`],
  ["haskell", String.raw`double :: Int -> Int
double x = x * 2

main = print (map double [1, 2, 3])`],
  ["julia", String.raw`function area(r::Float64)
    return pi * r^2
end

println(area(2.0))`],
  ["nginx", String.raw`server {
    listen 80;
    server_name example.com;
    location / {
        proxy_pass http://localhost:3000;
    }
}`],
  ["makefile", "build:\n\tgo build -o bin/app ./cmd/app\n\ntest:\n\tgo test ./...\n\n.PHONY: build test"],
  ["ini", String.raw`[database]
host = localhost
port = 5432

[cache]
enabled = true`],
  ["protobuf", String.raw`message User {
  string name = 1;
  int32 age = 2;
  repeated string tags = 3;
}`],
  ["solidity", String.raw`contract Counter {
    uint256 public count;

    function increment() public {
        count += 1;
    }
}`],
  ["groovy", String.raw`dependencies {
    implementation 'com.google.code.gson:gson:2.10.1'
    testImplementation 'junit:junit:4.13.2'
}`],
  ["nix", String.raw`{ pkgs ? import <nixpkgs> {} }:
pkgs.mkShell {
  buildInputs = [ pkgs.nodejs ];
}`],
  ["cmake", String.raw`project(app LANGUAGES CXX)
add_executable(app main.cpp)
target_link_libraries(app PRIVATE fmt::fmt)`],
  ["prisma", String.raw`model User {
  id    Int     @id @default(autoincrement())
  email String  @unique
}`],
  ["http", String.raw`POST /api/users HTTP/1.1
Content-Type: application/json

{"name": "Asha"}`],
  ["mermaid", String.raw`graph TD
  A[Start] --> B{Valid?}
  B -->|Yes| C[Save]`],
  ["latex", String.raw`The roots are $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$.`],
  ["vba", String.raw`Sub Hello()
    Dim name As String
    name = "world"
    MsgBox "Hello, " & name
End Sub`],
  // Too short or too generic to tell: these should stay plain text rather than get a wrong guess.
  ["plaintext", "x = 1"],
  ["plaintext", "Hello, world. This is just a sentence."],
  ["plaintext", "foo bar baz"],
  ["plaintext", "Just some words."],
  ["plaintext", "The meeting is done. Then we can end the day and go home if nothing else comes up."],
  ["plaintext", "Total: 42\nAverage: 3.5\nMax: 10"],
  ["plaintext", "https://example.com/docs/getting-started"],
  ["plaintext", "Buy milk, eggs and bread.\nCall the bank before 5."],
  ["plaintext", "1  Asha   92\n2  Ravi   88\n3  Meera  75"],
];

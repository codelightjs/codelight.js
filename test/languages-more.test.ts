// The 17 languages added in 1.4. Every sample is also checked by the stream tests (any chunk size
// gives the same tokens as highlighting it all at once).
import { describe, expect, it } from "vitest";
import { tokenize } from "../src/codelight";
import { SAMPLES } from "./samples";

const tokens = (code: string, lang: string) =>
  tokenize(code, lang)
    .flat()
    .filter((t) => t.type)
    .map((t) => `${t.type}:${t.text}`);

const has = (lang: string, alias: string, expected: string[]) => expect(tokens(SAMPLES[lang]!, alias)).toEqual(expect.arrayContaining(expected));

describe("languages added in 1.4", () => {
  it("Lua: block comments, long strings, keywords", () => {
    has("lua", "luau", ["comment:--[[ Inventory helper", "comment:     for the shop ]]", "keyword:local", "keyword:function", "comment:-- add to stock", "function:pairs", "string:[[raw", "string:text]]", "constant:nil"]);
  });
  it("Dart: annotations, ${…} in strings", () => {
    has("dart", "dart", ["keyword:import", "meta:@immutable", "keyword:class", "type:StatelessWidget", "keyword:required", "string:'Hello, ", "punctuation:${", "function:toUpperCase", "constant:null"]);
  });
  it("Elixir: atoms, keyword lists, #{…} in strings, module attributes", () => {
    has("elixir", "ex", ["keyword:defmodule", "meta:@moduledoc", "keyword:def", "keyword:when", "operator:|>", "keyword:fn", "constant:price:", "constant:do:", "punctuation:#{", "constant::open", "function:valid?", "comment:# only open carts"]);
  });
  it("R: assignment arrows, pipes, constants", () => {
    has("r", "r", ["comment:# Summarise sales by region", "function:library", "operator:<-", "function:read.csv", "constant:FALSE", "operator:|>", "operator:%>%", "keyword:if", "keyword:else", "keyword:function", "constant:NULL"]);
  });
  it("Zig: builtins, multi-line strings, types", () => {
    has("zig", "zig", ["function:@import", "keyword:pub", "keyword:fn", "type:i32", "type:i64", "keyword:test", String.raw`string:\\multi-line`, "keyword:try", "function:@as"]);
  });
  it("Scala: s-interpolation, annotations, case classes", () => {
    has("scala", "scala", ["keyword:case", "keyword:class", "keyword:object", "meta:@deprecated", "keyword:def", "type:Seq", 'string:s"', "punctuation:${", "comment:// summary"]);
  });
  it("Haskell: type signatures, block comments, constructors", () => {
    has("haskell", "hs", ["keyword:module", "keyword:qualified", "keyword:data", "keyword:deriving", "function:total", "operator:::", "comment:{- Nothing if the cart is empty -}", "constant:Nothing", "constant:Just"]);
  });
  it("Julia: block comments, macros, $(…) in strings", () => {
    has("julia", "jl", ["comment:#= Statistics helpers", "comment:   for the report =#", "keyword:using", "keyword:struct", "type:Float64", "meta:@time", "punctuation:$(", "function:round", "constant:NaN"]);
  });
  it("nginx: directives, blocks, variables; http in a URL stays plain", () => {
    const n = tokens(SAMPLES.nginx!, "nginx");
    expect(n).toEqual(expect.arrayContaining(["keyword:server", "property:listen", "property:server_name", "constant:on", "keyword:location", "string:/api/", "property:proxy_pass", "variable:$host"]));
    expect(n.filter((t) => t === "keyword:http")).toHaveLength(0);
  });
  it("Makefile: targets, variables, assignments, comments", () => {
    has("makefile", "mk", ["comment:# Build and test", "property:CC", "operator::=", "property:CFLAGS", "operator:?=", "variable:$(wildcard src/*.c)", "function:.PHONY", "function:all", "function:clean", "variable:$@", "variable:$^", "comment:# tidy up"]);
  });
  it("INI, .env and .properties: sections, keys, values", () => {
    has("ini", "env", ["comment:; Database settings", "tag:[database]", "property:host", "number:5432", 'string:"shop"', "constant:true", "comment:# Feature flags", "constant:off", "variable:${VERSION}"]);
  });
  it("Protobuf", () => {
    has("protobuf", "proto", ["keyword:syntax", 'string:"proto3"', "keyword:message", "type:Item", "type:int32", "keyword:repeated", "keyword:map", "keyword:service", "keyword:rpc", "keyword:returns"]);
  });
  it("Solidity", () => {
    has("solidity", "sol", ["keyword:pragma", "keyword:contract", "keyword:mapping", "type:address", "type:uint256", "keyword:event", "keyword:payable", "keyword:require", "variable:msg.value", "variable:msg.sender", "keyword:emit"]);
  });
  it("Groovy and Gradle", () => {
    has("groovy", "gradle", ["string:'java'", "keyword:def", 'string:"1.4.', "punctuation:${", "type:System", "operator:?:", "comment:// tests", "function:register"]);
  });
  it("Nix: attributes, ${…} in strings, '' strings, paths", () => {
    has("nix", "nix", ["comment:# A development shell", "function:import", "string:<nixpkgs>", "keyword:let", "property:version", "keyword:in", "punctuation:${", "keyword:with", "string:''", "string:./.", "constant:true"]);
  });
  it("CMake: commands, upper-case arguments", () => {
    has("cmake", "cmakelists.txt", ["function:cmake_minimum_required", "constant:VERSION", "function:project", "constant:SHOP_TESTS", "constant:ON", "function:target_link_libraries", "constant:PRIVATE", "keyword:if", "keyword:endif"]);
  });
  it("Prisma: models, fields, attributes", () => {
    const p = tokens(SAMPLES.prisma!, "prisma");
    expect(p).toEqual(expect.arrayContaining(["keyword:datasource", "property:provider", "function:env", "keyword:model", "type:User", "property:id", "type:Int", "meta:@id", "meta:@default", "type:DateTime", "meta:@@map"]));
    expect(p).not.toContain("property:model");
  });
});

/** What a piece of code is. Each type becomes a `cl-<type>` CSS class. */
export type TokenType =
  | "keyword"
  | "string"
  | "regex"
  | "comment"
  | "number"
  | "function"
  | "type"
  | "constant"
  | "variable"
  | "property"
  | "operator"
  | "punctuation"
  | "tag"
  | "attr"
  | "meta"
  | "inserted"
  | "deleted";

/** A run of text. Plain text has no `type`. */
export interface Token {
  type?: TokenType;
  text: string;
}

/** The tokens of one line, without its newline. */
export type Line = Token[];

/**
 * Where the tokenizer is at the end of a line, such as inside a block comment or a multi-line string.
 * `null` means nothing is open. States are never changed after they're returned, so a line can be
 * tokenized again from the same state as often as needed. That's what makes streaming cheap.
 */
export type State = object | null;

/** A language tokenizes one line at a time, carrying state from line to line. */
export interface Language {
  tokenizeLine(line: string, state: State): { tokens: Line; state: State };
}

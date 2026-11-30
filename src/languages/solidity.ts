import { defineLanguage } from "../lib/engine.js";
import { C_COMMENTS, QUOTES } from "./_common.js";

/** Solidity smart contracts. */
export default defineLanguage({
  ...C_COMMENTS,
  strings: QUOTES,
  keywords:
    "pragma solidity contract interface library abstract function modifier event emit error returns return if else for while do break continue public private internal external view pure payable memory storage calldata constant immutable override virtual mapping struct enum require revert assert using import is new delete try catch unchecked constructor fallback receive anonymous indexed",
  types: "address bool string bytes byte int uint uint8 uint16 uint32 uint64 uint128 uint256 int8 int16 int32 int64 int128 int256 bytes1 bytes4 bytes8 bytes16 bytes32",
  constants: "true false wei gwei ether seconds minutes hours days weeks",
  rules: [{ match: /\b(?:msg|block|tx|abi)\.\w+/, type: "variable" }],
  classNames: true,
});

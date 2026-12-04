import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { splitTokens } from "./split-tokens.ts";

describe("splitTokens", () => {
  it("keeps each token as its own part, in order", () => {
    assert.deepEqual(splitTokens("Email a@b.co or see cf_x.", ["a@b.co", "cf_x"]), [
      "Email ",
      "a@b.co",
      " or see ",
      "cf_x",
      ".",
    ]);
  });

  it("treats regex characters in tokens literally", () => {
    assert.deepEqual(splitTokens("x a.b+c\\d y aXb", ["a.b+c\\d"]), ["x ", "a.b+c\\d", " y aXb"]);
  });

  it("returns the text alone when no token appears", () => {
    assert.deepEqual(splitTokens("plain text", ["a@b.co"]), ["plain text"]);
  });

  it("handles repeated and adjacent tokens", () => {
    assert.deepEqual(splitTokens("a@b.coa@b.co", ["a@b.co"]), ["a@b.co", "a@b.co"]);
  });
});

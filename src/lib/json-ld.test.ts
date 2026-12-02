import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { jsonLd } from "./json-ld.ts";

describe("jsonLd", () => {
  it("escapes < so a value can't close the script tag, and still parses back", () => {
    const data = { name: "</script><script>alert(1)</script>" };
    const out = jsonLd(data);
    assert.equal(out.includes("<"), false);
    assert.deepEqual(JSON.parse(out), data);
  });
});

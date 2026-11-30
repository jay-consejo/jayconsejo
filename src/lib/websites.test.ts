import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { faq, included, sampleSites, steps, WEBSITES_EMAIL, websitesMailto } from "./websites.ts";

const allCopy = () =>
  [
    ...sampleSites.flatMap((s) => [s.name, s.oneLiner]),
    ...included.flatMap((g) => [g.title, ...g.items]),
    ...steps.flatMap((s) => [s.title, s.body]),
    ...faq.flatMap((f) => [f.q, f.a]),
  ].join(" ");

describe("websites page copy", () => {
  it("shows no prices: every business is quoted after it replies", () => {
    assert.doesNotMatch(allCopy(), /\$|US\$|USD|\bper month\b|\/mo\b|\d+\s?(k|K)\b/);
  });

  it("links only to the labelled sample sites, over https", () => {
    assert.equal(sampleSites.length, 3);
    for (const s of sampleSites) {
      assert.match(s.url, /^https:\/\/sample-[a-z-]+\.jay-consejo\.workers\.dev$/);
      assert.match(s.image, /^\/websites\/[a-z-]+\.webp$/);
    }
    assert.equal(new Set(sampleSites.map((s) => s.slug)).size, sampleSites.length);
  });

  it("answers who owns the domain and what cancelling means", () => {
    const qs = faq.map((f) => f.q).join(" ");
    assert.match(qs, /owns the domain/);
    assert.match(qs, /cancel/);
    assert.match(faq.find((f) => /domain/.test(f.q))!.a, /^You do\./);
  });

  it("sends visitors to the business inbox on jayconsejo.com", () => {
    assert.equal(WEBSITES_EMAIL, "hello@jayconsejo.com");
    assert.ok(websitesMailto().startsWith("mailto:hello@jayconsejo.com?"));
  });

  it("builds a mailto with the subject and prompts encoded", () => {
    const href = websitesMailto("jay@example.com");
    assert.ok(href.startsWith("mailto:jay@example.com?subject=Website%20for%20my%20business&body="));
    assert.ok(!href.includes("\n"));
  });
});

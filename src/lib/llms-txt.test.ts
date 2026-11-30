import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { llmsTxt } from "./llms-txt.ts";
import { siteConfig } from "./site-config.ts";
import { clientWork } from "./work.ts";

describe("llms.txt", () => {
  const text = llmsTxt();

  it("starts with the name and gives the contact address", () => {
    assert.ok(text.startsWith(`# ${siteConfig.name}\n`));
    assert.ok(text.includes(`Contact: ${siteConfig.email}.`));
  });

  it("links every published client system", () => {
    for (const w of clientWork.filter((c) => c.published)) assert.ok(text.includes(`${siteConfig.url}/work/${w.slug}`), w.slug);
  });
});

describe("contact address", () => {
  it("is the site's own domain, never a personal mailbox", () => {
    assert.equal(siteConfig.email, "hello@jayconsejo.com");
  });
});

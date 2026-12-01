import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { siteConfig } from "./site-config.ts";
import { clientWork, productWork, publishedWork } from "./work.ts";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

describe("headline numbers", () => {
  const n = siteConfig.stats.clientSystems;

  it("count every published client case study", () => {
    assert.equal(n, clientWork.filter((w) => w.published).length);
  });

  it("match the hard-coded copy that repeats them", () => {
    assert.match(siteConfig.description, new RegExp(`\\b${n} client systems in production\\b`));
    const homeCopy = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
    assert.match(homeCopy, new RegExp(`\\b${WORDS[n][0].toUpperCase()}${WORDS[n].slice(1)} Client Systems\\b`));
  });
});

describe("products", () => {
  it("list only work that is live or being built (paused work stays off the site)", () => {
    assert.ok(productWork.length > 0);
    for (const p of productWork) {
      assert.ok(["shipped", "live-alpha", "in-development"].includes(p.status), `${p.slug}: ${p.status}`);
    }
  });

  it("don't claim a product count anywhere it could go stale", () => {
    assert.doesNotMatch(siteConfig.description, /\bproducts? (shipped|live)\b/);
    const og = readFileSync(new URL("../app/opengraph-image.tsx", import.meta.url), "utf8");
    assert.doesNotMatch(og, /products? (shipped|live)/);
  });
});

describe("work entries", () => {
  it("have unique slugs", () => {
    const slugs = publishedWork.map((w) => w.slug);
    assert.equal(new Set(slugs).size, slugs.length);
  });

  it("give every published case the sections its page renders", () => {
    for (const w of publishedWork) {
      assert.ok(w.summary && w.sections?.length && w.outcomes?.length && w.notes?.length, w.slug);
    }
  });
});

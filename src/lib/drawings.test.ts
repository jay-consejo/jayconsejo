import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { glanceFor, titleBlockFor } from "./drawings.ts";
import { clientWork } from "./work.ts";

describe("case page At a Glance", () => {
  for (const item of clientWork.filter((w) => w.published)) {
    it(`${item.slug}: repeats nothing the drawing's title block already shows`, () => {
      const shown = new Set(titleBlockFor(item, 1).map((t) => t.value));
      const glance = glanceFor(item, true);
      for (const o of glance.outcomes) assert.ok(!shown.has(o.value), `${o.label} repeats`);
      for (const f of glance.facts) assert.ok(!shown.has(f.value), `${f.label} repeats`);
      assert.ok(glance.outcomes.length > 0, "keeps at least one outcome");
    });
  }

  it("without a drawing, keeps role, dates and where it runs", () => {
    const item = clientWork[0];
    const labels = glanceFor(item, false).facts.map((f) => f.label);
    assert.ok(labels.includes("Dates"));
    if (item.role) assert.ok(labels.includes("Role"));
    if (item.runsOn) assert.ok(labels.includes("Runs On"));
  });
});

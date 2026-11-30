import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AI_SEARCH_CRAWLERS, AI_TRAINING_CRAWLERS } from "./crawlers.ts";

describe("robots.txt crawler lists", () => {
  it("never block a crawler that answers people's searches", () => {
    assert.deepEqual(AI_SEARCH_CRAWLERS.filter((c) => AI_TRAINING_CRAWLERS.includes(c)), []);
  });

  it("still block the training crawlers", () => {
    for (const bot of ["GPTBot", "ClaudeBot", "CCBot", "Google-Extended"]) assert.ok(AI_TRAINING_CRAWLERS.includes(bot), bot);
  });
});

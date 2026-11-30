import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { siteConfig } from "./site-config.ts";
import { STATUS_LABEL, work } from "./work.ts";
import { included, steps } from "./websites.ts";
import { drawings } from "./drawings.ts";
import { heroJobs } from "./hero-jobs.ts";

// House copy style: Title Case for names and labels, plain punctuation, no stock phrases.

const SRC = new URL("..", import.meta.url).pathname;
const COPY_MODULES = ["lib/work.ts", "lib/drawings.ts", "lib/hero-jobs.ts", "lib/site-config.ts", "lib/websites.ts", "lib/privacy-copy.ts", "lib/sofia-switch.ts", "lib/sofia-call-copy.ts"];

function tsxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return tsxFiles(p);
    return e.name.endsWith(".tsx") ? [p] : [];
  });
}

function stripComments(code: string): string {
  return code
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
}

const files = [...tsxFiles(SRC), ...COPY_MODULES.map((m) => join(SRC, m))].map((path) => ({
  path: path.slice(SRC.length),
  code: stripComments(readFileSync(path, "utf8")),
}));

function hits(re: RegExp): string[] {
  return files.flatMap(({ path, code }) =>
    code.split("\n").flatMap((line, i) => (re.test(line) ? [`${path}:${i + 1}: ${line.trim().slice(0, 90)}`] : [])),
  );
}

const BANNED = [
  "seamless", "robust", "leverage", "elevate", "unlock", "cutting-edge", "delve", "empower", "game-changer",
  "synergy", "actually", "no-BS", "this matters", "it's worth noting", "not just", "stands as a testament",
  "plays a vital role", "fast-paced",
];

describe("punctuation", () => {
  it("uses no em dash in copy", () => {
    assert.deepEqual(hits(/—/), []);
  });

  it("uses no middle-dot meta strings", () => {
    assert.deepEqual(hits(/\s·\s/), []);
  });
});

describe("wording", () => {
  it("avoids stock phrases", () => {
    const re = new RegExp(`\\b(${BANNED.map((w) => w.replace(/[-']/g, "[-'’]")).join("|")})\\b`, "i");
    assert.deepEqual(hits(re), []);
  });
});

describe("contact", () => {
  it("shows no personal mailbox", () => {
    assert.deepEqual(hits(/@(gmail|yahoo|outlook|hotmail)\.com/i), []);
  });
});

describe("labels", () => {
  it("are never tracked all-caps", () => {
    const literal = /["'`][^"'`\n]*\buppercase\b[^"'`\n]*["'`]/g;
    const found = files.flatMap(({ path, code }) =>
      (code.match(literal) ?? []).filter((s) => s.includes("tracking-")).map((s) => `${path}: ${s.slice(0, 80)}`),
    );
    assert.deepEqual(found, []);
    assert.deepEqual(hits(/textTransform:\s*["']uppercase["']/), []);
  });
});

/** Brand names spelled in lowercase on purpose. */
const BRAND_SPELLINGS = new Set(["sanaioke"]);

const MINOR = new Set(["a", "an", "the", "and", "but", "or", "for", "nor", "of", "on", "in", "to", "at", "by", "as", "per", "via", "vs"]);

/** Chicago-style Title Case check. Returns the offending words. */
export function titleCaseErrors(text: string): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  return words.filter((raw, i) => {
    const w = raw.replace(/^[("'‘“]+|[)"'’”,.:;!?]+$/g, "");
    if (!/[a-z]/i.test(w) || /\d/.test(w) || BRAND_SPELLINGS.has(w)) return false;
    if (/[A-Z]/.test(w.slice(1))) return false; // acronyms and brand spellings: LLM, D1, iPhone, ATHENA
    const edge = i === 0 || i === words.length - 1 || /:$/.test(words[i - 1] ?? "");
    const lower = w.toLowerCase();
    if (MINOR.has(lower) && !edge) return w !== lower;
    return w.split("-").some((part, j) => {
      if (j > 0 && w.split("-")[0].length === 1) return false; // E-commerce
      return /^[a-z]/.test(part);
    });
  });
}

describe("Title Case", () => {
  it("knows the rule", () => {
    assert.deepEqual(titleCaseErrors("Why the Pricing Math Is Not an LLM"), []);
    assert.deepEqual(titleCaseErrors("E-commerce Finance & Ops OS"), []);
    assert.deepEqual(titleCaseErrors("Sole builder"), ["builder"]);
    assert.deepEqual(titleCaseErrors("The Number Of Closes"), ["Of"]);
    assert.deepEqual(titleCaseErrors("sanaioke"), []);
    assert.deepEqual(titleCaseErrors("sanaioke party"), ["party"]);
  });

  it("is used for case names, tags, roles, headings, outcome labels and note titles", () => {
    const labels = work.flatMap((w) => [
      w.title,
      w.tag,
      w.role ?? "",
      ...(w.sections ?? []).map((s) => s.heading),
      ...(w.outcomes ?? []).map((o) => o.label),
      ...(w.notes ?? []).map((n) => n.title),
    ]);
    const bad = labels.filter((l) => l && titleCaseErrors(l).length);
    assert.deepEqual(bad, []);
  });

  it("is used for drawing note titles", () => {
    const titles = Object.values(drawings).flatMap((d) => Object.values(d.notes).map((n) => n.title));
    assert.deepEqual(titles.filter((t) => titleCaseErrors(t).length), []);
  });

  it("is used for status labels, nav, buttons, hero jobs and websites card titles", () => {
    const labels = [
      ...Object.values(STATUS_LABEL),
      ...siteConfig.nav.map((n) => n.label),
      siteConfig.ctaLabel,
      ...included.map((x) => x.title),
      ...steps.map((x) => x.title),
      ...heroJobs.flatMap((j) => [j.title, j.cta.label, ...j.proof.map((p) => p.label)]),
    ];
    assert.deepEqual(labels.filter((l) => titleCaseErrors(l).length), []);
  });
});

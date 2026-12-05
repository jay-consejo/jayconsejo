// Fails when the Cloudflare Worker bundle gets too big to deploy on the free plan.
// Run after `npm run cf:build`. Wrangler's dry run reports the same gzip size Cloudflare
// checks at deploy time; the limit leaves headroom under the free plan's 3 MiB.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const LIMIT_KIB = Number(process.env.WORKER_GZIP_LIMIT_KIB ?? 2867); // 2.8 MiB

const outdir = mkdtempSync(join(tmpdir(), "worker-size-"));
const run = spawnSync("npx", ["wrangler", "deploy", "--dry-run", "--outdir", outdir], {
  encoding: "utf8",
  env: { ...process.env, WRANGLER_SEND_METRICS: "false" },
});
rmSync(outdir, { recursive: true, force: true });

const output = `${run.stdout}\n${run.stderr}`;
const match = output.match(/Total Upload:\s*([\d.]+)\s*KiB\s*\/\s*gzip:\s*([\d.]+)\s*KiB/);
if (run.status !== 0 || !match) {
  console.error(output);
  console.error("[worker-size] wrangler dry run failed or printed no size; run `npm run cf:build` first.");
  process.exit(1);
}

const raw = Number(match[1]);
const gzip = Number(match[2]);
const line = `[worker-size] ${(raw / 1024).toFixed(2)} MiB raw, ${(gzip / 1024).toFixed(2)} MiB gzip (limit ${(LIMIT_KIB / 1024).toFixed(2)} MiB gzip)`;
if (gzip > LIMIT_KIB) {
  console.error(`${line}: too big. Find the new heavy import before deploying.`);
  process.exit(1);
}
console.log(`${line}: ok`);

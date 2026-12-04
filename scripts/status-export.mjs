// Turns the tables in docs/STATUS.md into one JSON file per dataset, for the
// live status page. Each table follows a `<!-- dataset: <id> -->` line.
//
// Usage:
//   node scripts/status-export.mjs [outDir] [--ref <gitref>]   export (default outDir: <os tmp>/cowos-status;
//                                                               --ref reads STATUS.md from git, e.g. origin/main)
//   node scripts/status-export.mjs --ref <gitref> --mark       after a successful upload: record which
//                                                               STATUS.md the page now shows (.claude/status-last-published)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const refAt = args.indexOf("--ref");
const ref = refAt >= 0 ? args[refAt + 1] : null;
const mark = args.includes("--mark");
const outDir = args.find((a, i) => !a.startsWith("--") && (refAt < 0 || i !== refAt + 1)) ?? join(tmpdir(), "cowos-status");

const source = ref
  ? execFileSync("git", ["show", `${ref}:docs/STATUS.md`], { cwd: root, encoding: "utf8" })
  : readFileSync(join(root, "docs", "STATUS.md"), "utf8");
const normalized = source.replace(/\r\n/g, "\n");
const hash = createHash("sha256").update(normalized).digest("hex");

if (mark) {
  writeFileSync(join(root, ".claude", "status-last-published"), hash + "\n");
  console.log(`marked as published: ${hash.slice(0, 12)}`);
  process.exit(0);
}

const lines = normalized.split("\n");
const cells = (line) =>
  line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

const datasets = {};
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/<!--\s*dataset:\s*([\w-]+)\s*-->/);
  if (!m) continue;
  let j = i + 1;
  while (j < lines.length && !lines[j].trim().startsWith("|")) j++;
  const header = cells(lines[j]);
  const rows = [];
  for (j += 2; j < lines.length && lines[j].trim().startsWith("|"); j++) {
    const c = cells(lines[j]);
    rows.push(Object.fromEntries(header.map((h, k) => [h, c[k] ?? ""])));
  }
  if (!rows.length) throw new Error(`dataset ${m[1]} has no rows`);
  datasets[m[1]] = rows;
}

mkdirSync(outDir, { recursive: true });
for (const [id, rows] of Object.entries(datasets)) {
  writeFileSync(join(outDir, `${id}.json`), JSON.stringify({ rows }, null, 2));
  console.log(`${id}: ${rows.length} rows -> ${join(outDir, id + ".json")}`);
}
console.log(`source: ${ref ?? "working tree"} (${hash.slice(0, 12)})`);

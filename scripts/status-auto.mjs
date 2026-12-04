// Run by GitHub Actions after every push to main (deploy-staging.yml, job "status").
// Rewrites the automatic section of docs/STATUS.md (between <!-- auto:start --> and
// <!-- auto:end -->) and the staging "last_deploy" cell in §5.
// Env: CI_RESULT, DEPLOY_RESULT, RUN_URL, SHA (all optional; missing values show as "unknown").
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = join(root, "docs", "STATUS.md");
const env = process.env;
const cell = (s) => String(s ?? "").replace(/\|/g, "/").replace(/\r?\n/g, " ").trim() || "none";
const now = new Date().toISOString().replace(/\.\d+Z$/, "Z");
const today = now.slice(0, 10);
const sha = (env.SHA || "").slice(0, 7) || "unknown";
const link = env.RUN_URL || "none";
const words = { success: "Passed", failure: "Failed", cancelled: "Cancelled", skipped: "Skipped" };
const word = (r) => words[r] ?? (r || "unknown");

const log = execFileSync("git", ["log", "-n", "40", "--no-merges", "--date=short", "--format=%h%x09%ad%x09%an%x09%s"], { cwd: root, encoding: "utf8" })
  .split("\n").filter(Boolean).map((l) => l.split("\t"))
  .filter(([, , , subject]) => !subject.includes("[skip ci]"))
  .slice(0, 10);

const auto = [
  "<!-- auto:start -->",
  "<!-- dataset: pipeline -->",
  "| check | result | commit | when | link |",
  "|-------|--------|--------|------|------|",
  `| CI: build and tests | ${word(env.CI_RESULT)} | ${sha} | ${now} | ${link} |`,
  `| Staging deploy | ${env.DEPLOY_RESULT === "not configured" ? "Not configured" : word(env.DEPLOY_RESULT)} | ${sha} | ${now} | ${link} |`,
  "",
  "<!-- dataset: commits -->",
  "| commit | date | author | message |",
  "|--------|------|--------|---------|",
  ...log.map(([h, d, a, s]) => `| ${cell(h)} | ${cell(d)} | ${cell(a)} | ${cell(s)} |`),
  "<!-- auto:end -->",
].join("\n");

let text = readFileSync(file, "utf8");
const eol = text.includes("\r\n") ? "\r\n" : "\n";
text = text.replace(/\r\n/g, "\n");
const re = /<!-- auto:start -->[\s\S]*?<!-- auto:end -->/;
if (!re.test(text)) throw new Error("docs/STATUS.md has no <!-- auto:start --> ... <!-- auto:end --> section");
// A function, so a "$&" in a commit subject is not read as a replacement pattern.
text = text.replace(re, () => auto);

if (env.DEPLOY_RESULT === "success") {
  // §5: set last_deploy (4th column) on the "Staging (AWS ...)" environment row.
  text = text.replace(/^\| Staging \(AWS[^\n]*$/m, (row) => {
    const c = row.split("|");
    c[4] = ` ${today} `;
    return c.join("|");
  });
}

writeFileSync(file, text.replace(/\n/g, eol));
console.log(`STATUS.md automatic section updated for ${sha} (CI ${env.CI_RESULT}, deploy ${env.DEPLOY_RESULT})`);

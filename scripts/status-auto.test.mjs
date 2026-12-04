// Run with: node --test scripts/status-auto.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const script = join(dirname(fileURLToPath(import.meta.url)), "status-auto.mjs");

test("a commit subject with replacement patterns is written as it is", (t) => {
  const root = mkdtempSync(join(tmpdir(), "cowos-status-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "scripts"));
  mkdirSync(join(root, "docs"));
  cpSync(script, join(root, "scripts", "status-auto.mjs"));
  const status = join(root, "docs", "STATUS.md");
  writeFileSync(status, "before\n<!-- auto:start -->\nold\n<!-- auto:end -->\nafter\n");
  const subject = "Escape $& and $' and $` in scripts";
  const git = (...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false", ...args], { cwd: root });
  git("init", "-q");
  git("commit", "-q", "--allow-empty", "-m", subject);

  execFileSync(process.execPath, [join(root, "scripts", "status-auto.mjs")]);

  const written = readFileSync(status, "utf8");
  assert.ok(written.includes(`| ${subject} |`), written);
  assert.equal(written.match(/<!-- auto:start -->/g).length, 1);
  assert.ok(written.startsWith("before\n") && written.endsWith("<!-- auto:end -->\nafter\n"), written);
});

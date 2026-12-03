// Claude Code hook (see .claude/settings.json). Keeps docs/STATUS.md and the live status page current.
// - PostToolUse on Bash `git commit`: remind Claude to update the hand-written sections of STATUS.md.
// - SessionStart, and PostToolUse on Bash `git push|pull|fetch|merge`: if this machine publishes the
//   page (.claude/status-last-published exists) and STATUS.md on origin/main differs from what the
//   page last showed, tell Claude to refresh the page.
// Prints nothing when there is nothing to do. Never fails the tool call.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const marker = join(root, ".claude", "status-last-published");
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 20000 });

function pageIsStale(fetchFirst) {
  if (!existsSync(marker)) return false;
  try {
    if (fetchFirst) git("fetch", "--quiet", "origin", "main");
    const text = git("show", "origin/main:docs/STATUS.md").replace(/\r\n/g, "\n");
    const hash = createHash("sha256").update(text).digest("hex");
    return hash !== readFileSync(marker, "utf8").trim();
  } catch {
    return false;
  }
}

const REFRESH =
  "docs/STATUS.md on origin/main has changed since the live status page was last refreshed. " +
  "Refresh the page now, following \"Keeping the status current\" in CLAUDE.md (export with --ref origin/main, upload, update the datasets, then --mark).";
const COMMIT =
  "A commit was just made. If it changed the status of coding, testing, CI, deployments, a decision or a waiting-on item, " +
  "and docs/STATUS.md was not updated in it, update the hand-written sections of docs/STATUS.md (§1–§8; never §9) and commit that too. " +
  "Skip this if the commit only touched docs/STATUS.md.";

let input = {};
try { input = JSON.parse(readFileSync(0, "utf8") || "{}"); } catch {}
const event = input.hook_event_name;
const notes = [];

if (event === "SessionStart") {
  if (pageIsStale(true)) notes.push(REFRESH);
} else if (event === "PostToolUse") {
  const cmd = String(input.tool_input?.command ?? "");
  if (/\bgit\s+commit\b/.test(cmd)) notes.push(COMMIT);
  if (/\bgit\s+(push|pull|fetch|merge)\b/.test(cmd) && pageIsStale(!/\bgit\s+(pull|fetch)\b/.test(cmd))) notes.push(REFRESH);
}

if (notes.length) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: notes.join("\n\n") } }));
}

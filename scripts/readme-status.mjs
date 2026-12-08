#!/usr/bin/env node
// Rebuilds the "Project status" section of README.md from the files the team
// already maintains. Run on every push to main by .github/workflows/readme-status.yml.
//
//   node scripts/readme-status.mjs          rewrite README.md
//   node scripts/readme-status.mjs --check  exit 1 if README.md is out of date
//
// Sources: docs/BACKLOG.md, docs/adr/README.md, docs/requirements/00-start-here.md,
// docs/requirements/changes/*.md, docs/sprints/README.md,
// docs/requirements/13-risks-open-questions-decisions.md and `git log`.
// Never edit README.md between the status markers: change the sources instead.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const START = '<!-- status:start -->';
const END = '<!-- status:end -->';
const NEXT_COUNT = 8;
const RECENT_COUNT = 10;

const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const cells = line => line.split('|').slice(1, -1).map(c => c.trim());
const isRow = line => /^\|/.test(line) && !/^\|[\s:|-]+\|$/.test(line);

// BACKLOG.md links are relative to docs/; README.md sits one level up.
const fromDocs = s => s.replace(/\]\((?!https?:|\/|#)([^)]+)\)/g, '](docs/$1)');

// ---------- sources
function parseBacklog() {
  const setup = [];
  const launch = [];
  const phase2 = [];
  let section = '';
  for (const line of read('docs/BACKLOG.md').split('\n')) {
    if (line.startsWith('## ')) { section = line.slice(3).trim(); continue; }
    if (!isRow(line)) continue;
    const c = cells(line);
    if (section.startsWith('Setup') && c.length === 2 && c[0] !== 'Item') setup.push({ item: fromDocs(c[0]), status: fromDocs(c[1]) });
    if (c.length === 5 && /^US-\d+\.\d+$/.test(c[1])) {
      const story = { order: c[0], id: c[1], title: c[2], approval: c[3], status: c[4], section };
      (section.startsWith('Phase 2') ? phase2 : launch).push(story);
    }
  }
  return { setup, launch, phase2 };
}

function parseSprints() {
  const file = 'docs/sprints/README.md';
  if (!fs.existsSync(path.join(ROOT, file))) return [];
  return read(file).split('\n')
    .filter(l => /^\| (\[\d+\]\([^)]+\)|\d+) \|/.test(l))
    .map(l => {
      const c = cells(l);
      const m = c[0].match(/^\[(\d+)\]\(([^)]+)\)$/);
      return { n: m ? m[1] : c[0], file: m ? `docs/sprints/${m[2]}` : null, dates: c[1], goal: c[2], items: c[3], status: c[4] };
    });
}

function parseAdrs() {
  return read('docs/adr/README.md').split('\n')
    .filter(l => /^\| \[\d{4}\]/.test(l))
    .map(l => { const c = cells(l); return { link: c[0].replace('](', '](docs/adr/'), decision: c[1], status: c[2], date: c[3] }; });
}

function parsePack() {
  const text = read('docs/requirements/00-start-here.md');
  const m = text.match(/Version ([\d.]+) \(([^)]+)\)[^\n]*Date: (\d{4}-\d{2}-\d{2})/);
  const version = m ? `v${m[1]}` : 'unknown';
  const dir = path.join(ROOT, 'docs/requirements/changes');
  const records = fs.readdirSync(dir).filter(f => /^C\d+-.*\.md$/.test(f)).sort()
    .map(f => fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)[0]).join('\n');
  const changes = [...records.matchAll(/^# (C\d+)\. (.+?) \(added (\d{4}-\d{2}-\d{2}), (v[\d.]+)\)/gm)]
    .map(x => ({ id: x[1], title: x[2], date: x[3], version: x[4] }));
  return { version, state: m ? m[2] : '', date: m ? m[3] : '', latest: changes.filter(c => c.version === version) };
}

function parseOpenQuestions() {
  const rows = read('docs/requirements/13-risks-open-questions-decisions.md').split('\n').filter(l => /^\| OQ\d+ \|/.test(l));
  const answered = rows.filter(l => /\*\*(Answered|Resolved|Scope decided|Decided)/i.test(l));
  return { total: rows.length, open: rows.length - answered.length };
}

function recentCommits() {
  try {
    const out = execFileSync('git', ['log', '--no-merges', `-n${RECENT_COUNT * 3}`, '--date=short', '--format=%ad%x09%h%x09%an%x09%s'], { cwd: ROOT, encoding: 'utf8' });
    return out.trim().split('\n').filter(Boolean)
      .map(l => { const [date, sha, author, subject] = l.split('\t'); return { date, sha, author, subject }; })
      .filter(c => !/github-actions/i.test(c.author) && !c.subject.startsWith('Update README status'))
      .slice(0, RECENT_COUNT);
  } catch { return []; }
}

// ---------- render
const esc = s => s.replace(/\|/g, '\\|');

function render() {
  const backlog = parseBacklog();
  const adrs = parseAdrs();
  const pack = parsePack();
  const oq = parseOpenQuestions();
  const commits = recentCommits();
  const sprints = parseSprints();
  const current = sprints.find(s => s.status === 'Active') || sprints.find(s => s.status === 'Planned');
  const sprintName = s => s.file ? `[Sprint ${s.n}](${s.file})` : `Sprint ${s.n}`;

  const all = [...backlog.launch, ...backlog.phase2];
  const count = (list, key, value) => list.filter(s => s[key] === value).length;
  const accepted = adrs.filter(a => a.status === 'Accepted');
  const proposed = adrs.filter(a => a.status === 'Proposed');
  const next = backlog.launch.filter(s => !['Done', 'Blocked'].includes(s.status)).slice(0, NEXT_COUNT);
  const drafts = all.filter(s => s.approval === 'Draft');
  const lastUpdate = commits[0] ? `${commits[0].date} (${commits[0].sha})` : 'unknown';

  const out = [];
  out.push('## Project status', '');
  out.push(`> Generated from \`main\` by \`scripts/readme-status.mjs\` on every push. Last change: ${lastUpdate}. Don't edit this section: change [BACKLOG.md](docs/BACKLOG.md), the [sprints](docs/sprints/README.md), the [ADRs](docs/adr/README.md) or the [requirements pack](docs/requirements/README.md) instead.`, '');

  out.push('### Where we are', '');
  if (current) out.push(`- **${current.status === 'Active' ? 'Current sprint' : 'Next sprint'}:** ${sprintName(current)}, ${current.dates.replace(' to ', ' to ')}: ${current.goal} ([all sprints](docs/sprints/README.md)).`);
  out.push(`- **Requirements pack:** ${pack.version} (${pack.state}, ${pack.date}).`);
  out.push(`- **Stories:** ${backlog.launch.length} for launch and ${backlog.phase2.length} for Phase 2. Done ${count(all, 'status', 'Done')}, in progress ${count(all, 'status', 'In progress')}, not started ${count(all, 'status', 'Not started')}. Approved ${count(all, 'approval', 'Approved')}, waiting for approval ${drafts.length}.`);
  out.push(`- **Decisions:** ${accepted.length} decided, ${proposed.length} still proposed.`);
  out.push(`- **Open questions:** ${oq.open} of ${oq.total} not yet answered ([pack 13](docs/requirements/13-risks-open-questions-decisions.md)).`, '');
  if (backlog.setup.length) {
    out.push('| Setup | Status |', '|-------|--------|');
    for (const s of backlog.setup) out.push(`| ${esc(s.item)} | ${esc(s.status)} |`);
    out.push('');
  }

  out.push('### Done so far', '');
  if (pack.latest.length) {
    out.push(`**Latest requirements changes (pack ${pack.version}):**`, '');
    for (const c of pack.latest) out.push(`- ${c.id} (${c.date}): ${c.title}`);
    out.push('');
  }
  out.push('**Decisions made:**', '', '| ADR | Decision | Date |', '|-----|----------|------|');
  for (const a of accepted) out.push(`| ${a.link} | ${esc(a.decision)} | ${a.date} |`);
  out.push('');
  if (commits.length) {
    out.push('**Recent changes on `main`:**', '');
    for (const c of commits) out.push(`- ${c.date} \`${c.sha}\` ${c.subject}`);
    out.push('');
  }

  out.push('### What comes next', '');
  if (current) {
    const upcoming = sprints.slice(sprints.indexOf(current), sprints.indexOf(current) + 4);
    out.push('**Sprints** (2 weeks each, from [docs/sprints](docs/sprints/README.md)):', '', '| Sprint | Dates | Goal | Status |', '|:------:|-------|------|--------|');
    for (const s of upcoming) out.push(`| ${sprintName(s)} | ${s.dates} | ${esc(s.goal)} | ${s.status} |`);
    out.push('');
  }
  out.push(`**Next stories to build** (from [BACKLOG.md](docs/BACKLOG.md)):`, '', '| # | Story | Title | Approval | Status |', '|:-:|-------|-------|----------|--------|');
  for (const s of next) out.push(`| ${s.order} | ${s.id} | ${esc(s.title)} | ${s.approval} | ${s.status} |`);
  out.push('');
  out.push(`**Waiting for the product owner's approval:** ${drafts.length ? drafts.map(s => s.id).join(', ') : 'none'}.`, '');
  out.push(`**Decisions still proposed:** ${proposed.length ? proposed.map(a => `${a.link} ${a.decision}`).join('; ') : 'none'}.`, '');
  out.push(`**Phase 2:** ${backlog.phase2.length ? backlog.phase2.map(s => `${s.id} ${s.title}`).join('; ') : 'none'}.`);
  return out.join('\n');
}

// ---------- write
const readmePath = path.join(ROOT, 'README.md');
const raw = fs.readFileSync(readmePath, 'utf8');
const crlf = raw.includes('\r\n');
const current = raw.replace(/\r\n/g, '\n');
const block = `${START}\n${render()}\n${END}`;
let updated;
if (current.includes(START) && current.includes(END)) {
  updated = current.slice(0, current.indexOf(START)) + block + current.slice(current.indexOf(END) + END.length);
} else {
  updated = current.replace(/\s*$/, '') + '\n\n' + block + '\n';
}

if (process.argv.includes('--check')) {
  if (updated !== current) { console.error('README.md status is out of date: run node scripts/readme-status.mjs'); process.exit(1); }
  console.log('README.md status is up to date');
} else {
  fs.writeFileSync(readmePath, crlf ? updated.replace(/\n/g, '\r\n') : updated);
  console.log(updated === current ? 'README.md status unchanged' : 'README.md status updated');
}

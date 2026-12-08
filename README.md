# Cowos

Website + booking app platform for coworking spaces, by SSPL.

- Requirements: [docs/requirements](docs/requirements/README.md)
- Picking this up? Start with the [handoff notes](docs/HANDOFF.md)

## Tooling setup

We use Claude Code with the [gstack](https://github.com/garrytan/gstack) skills (`/plan-eng-review`, `/plan-ceo-review`, `/plan-design-review` and others; `CLAUDE.md` says when to use each). gstack is not in this repo: install it once per computer, and it works in every project.

```bash
git clone https://github.com/garrytan/gstack.git ~/.claude/skills/gstack
cd ~/.claude/skills/gstack
git checkout e23f7b807   # v1.91.93.0, the version the team uses; omit for the latest
./setup --no-browser     # drop --no-browser to also install Chromium for /qa, /browse, /design-review
```

Then restart Claude Code (in VS Code, reload the window) and check that `/plan-eng-review` is listed.

- Needs Git, [Bun](https://bun.sh) and Node.js on your PATH. On Windows: `winget install --id Oven-sh.Bun -e`.
- On Windows, run `./setup` from Git Bash. `setup.ps1` fails in Windows PowerShell 5.1 with `unexpected EOF while looking for matching '"'`.
- Don't install gstack inside this repo: Claude Code doesn't load skills nested in `.claude/skills/gstack/`, and `.gitignore` excludes `.claude/skills/*`.

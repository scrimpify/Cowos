# Cowos

SSPL's product: a white-label website + booking app platform for independent coworking spaces (Directoo model applied to coworking). The repo holds the requirements pack and the Sprint 0 code skeleton (`api/`, `web/`, `infra/`).

## Start here
- `docs/BACKLOG.md`: the user stories in build order, with their status. Work is done one story at a time.
- `docs/STATUS.md`: where the project stands now (coding, testing, deployments, decisions, waiting on). It feeds the live status page https://claude.ai/artifact/NTGMr7bZKGHE7FwpqQQJ4m (artifact slug `adbab728-98dc-4ba5-a00f-002347e99f06`).
- `docs/HANDOFF.md`: current status, what is decided vs open, and where the strategy review stopped. Read first.
- `docs/original-brief.md`: the product owner's original brief and later clarifications.
- `docs/requirements/`: requirements pack v0.6 (start with `00-start-here.md`).

## Ground rules from the product owner
- "0% commission" means Cowos takes no share of a tenant's booking revenue. What tenants charge their customers (prices, promo codes, fees) is the tenant's decision.
- Tenants create their own promo codes in the Tenant Admin.
- Docs live at project level under `docs/`.
- Each tenant chooses how it pays SSPL (D1, revision 2 on 2026-11-04, Pricing Rule #12): a **Fixed plan** (one flat monthly fee set by SSPL; server usage unlimited and not metered for billing; messages included up to a monthly fair-use allowance per channel, then paid from the wallet) or a **Usage plan** (no fee; server usage and notifications metered in slabs whose prices SSPL configures, like an electricity bill). Switching applies from the next 1st. Every feature on both plans, no commission, no free pilot programme. Hosting is one app server plus managed PostgreSQL (D2, decided 2026-11-04).
- Owners build a grid seat map of their space (templates, paint desks/cabins/rooms) and customers pick a seat like a movie ticket, at launch (Pricing Rule #13 and "Seat maps (revision 2)" in the design doc).
- The owner wants every app finished before selling to tenants, as fast as possible: build with a small team using Claude Code, following `docs/requirements/14-build-plan.md` (launch target week 25, estimated; re-estimated for v0.6 on 2026-12-07, owner to confirm, pack 13 OQ42 and OQ50).
- The pack is v0.6 (2026-12-07). Revision 2 (v0.4) was reviewed on 2026-11-05 (CEO review 3, eng review 5, Design Review 3) and the v0.5 additions on 2026-11-11 (CEO review 4, eng review 6, Design Review 4). The records are in the design doc, which ends with "NO UNRESOLVED DECISIONS". Don't re-run these reviews on unchanged material.
- v0.5 additions (2026-11-11, `00-start-here.md` C15 to C19), reviewed and scheduled in the build plan on 2026-11-30 (14 §4a): tenants set floors and upload a floor plan per floor to trace the seat map over, define seat types (open, partition, cubicle) and price by seat type or unit; customers renew or extend and get "booking ending" alerts; tenants manage an amenity list; staff validate a booking by QR or 6-digit code inside a check-in window the tenant sets; SSPL gives the first 3 to 5 tenants a free period through offer codes (this is a discount code on the normal flow, not a separate pilot programme). Decided 2026-11-11: Cowos launches only when all the features are complete (all of v0.5 is launch scope; it adds about 11 developer-weeks and moves launch from week 20 to week 23, estimated), and the free duration is set on each offer code. The reviews settled OQ44 to OQ46 and part of OQ48; the rest of OQ42 to OQ49 in pack 13 is still open, including the owner's confirmation of the new launch week.
- v0.6 additions (2026-12-07, `00-start-here.md` C20 to C22, design doc "Revision 3"), decided by the owner but **not yet reviewed** (pack 13 OQ53): owners change any branding at any time after publishing, the background colour included, and one publish updates the website and booking app together; owners add up to 5 photos per seat, cabin or room in the seat map builder and customers see them on tap; 5 structural website themes, one per coworking business case (Loft, Metro, Courtyard, Campus, Suite), all at launch (D18); one booking app structure for every tenant, which takes only the tenant's branding, the brand font pair included (D19). Themes are registered in `web/packages/themes/src/registry.ts`; add a theme there, never by naming it in an app. Adds about 7 developer-weeks: launch week 23 → week 25, estimated (14 §4b).
- The approved design doc is `docs/designs/cowos-platform-v1.md` (premises, pricing and billing rules, chosen approach).
- Decisions D3–D16 in `docs/requirements/13-risks-open-questions-decisions.md` are still Proposed. Don't treat them as approved.

## Keeping the status current
- Whenever work changes the status of coding, testing, CI, deployments, a decision or a waiting-on item, update `docs/STATUS.md` §1–§8 in the same commit. Use the status words Done / In progress / Not started / Blocked / Waiting and dates as YYYY-MM-DD, change "Last updated" in §1 and add a line to the §8 change log. Leave the `<!-- dataset: ... -->` lines and table headers as they are. Never edit §9: GitHub Actions writes it after every push to main.
- Hooks in `.claude/settings.json` (script `.claude/hooks/status-hook.mjs`) remind you after `git commit`. On the machine that publishes the page, they also remind you when STATUS.md on `origin/main` differs from what the page shows. When reminded, refresh the page from `origin/main`, never from a branch:
  1. `git fetch origin main`, then `node scripts/status-export.mjs <scratch dir> --ref origin/main`.
  2. `upload_asset` every JSON file it wrote to the artifact.
  3. For each file, `db_get` then `update` `datasets/<id>` with the new `source.url` and `updated: {at, by}`. A file with no dataset yet needs one created (`set`) and a section on the page.
  4. `node scripts/status-export.mjs --ref origin/main --mark`.
- Only the artifact's owner can upload to it. Teammates who don't publish never get the refresh reminder, because they have no `.claude/status-last-published`.

## Fixed stack
ASP.NET Core (.NET 10 LTS) API, React + TypeScript, PostgreSQL, AWS (ap-south-1). Logs: Serilog to a self-hosted Seq server (D17).

## Code

### Work one user story at a time
- `docs/BACKLOG.md` is the ordered list of stories and their status. Take the first one that is not Done or Blocked. The order and the checkpoints come from `docs/requirements/14-build-plan.md`; weeks are estimates.
- Stories are in `docs/requirements/05-user-stories.md`. A story tagged **Draft, not approved** after its title is not approved: don't build it until the product owner approves it, then remove the tag and mark it Approved in `docs/BACKLOG.md`.
- Read the story and the requirements it cites (pack 04). Write a failing test for each acceptance criterion first, then the code.
- A story is **Done** only when every criterion has a test, CI is green, a second developer has reviewed it, it is deployed to staging and the product owner has accepted it. Until then it stays In progress.
- Update `docs/BACKLOG.md` and `docs/STATUS.md` in the same commit as the work.

### API layout (`api/`)
- One project per module in `src/Modules/`. A module reaches another only through its `Contracts` namespace or domain events, and never reads its tables. Everything else in a module is `internal`.
- `Cowos.SharedKernel` depends on no module. `Cowos.Composition` lists the modules for both hosts: `Cowos.Api` and `Cowos.Worker`.
- Services both hosts need go in `ICowosModule.AddServices`; web-only ones in `AddWebServices`.
- Endpoints require sign-in unless marked `AllowAnonymous`. Endpoints that touch tenant data call `RequireTenant()`, which runs them in one tenant transaction.

### Tenant isolation (never skip)
- Every tenant table has `tenant_id`, its entity implements `ITenantOwned`, and its migration calls `migrationBuilder.EnableTenantIsolation("<table>")`. Add composite foreign keys that include `tenant_id` where practical.
- The tenant comes from the verified host or the signed session or token, never from anything else the client sends.
- No session-level `SET`. Use `set_config(name, value, true)` inside the transaction.
- Jobs do each tenant's work in its own `TenantStep`.
- Data that is not tenant data goes in its own schema, outside `public`.
- A new way to read before the tenant is known (like the host or sign-in lookups) needs a policy that exposes only the one row named, and a test.

### Logging (D17, NFR-OBS-01)
- Log through `ILogger` with message templates and named properties (`"Booking {BookingId} paid"`), never string interpolation. Both hosts get the setup from `AddCowosLogging`; the renderer uses `createLog`.
- Tenant ID, user ID, route and trace ID are added for you; job steps get the tenant from `TenantStep`.
- Never log OTPs, passwords, tokens, keys or full phone numbers and email addresses. Masking is a safety net, not permission: it goes by property names and by the shape of the text, so it cannot spot a bare code in free text. Name such a property `Otp`, `Token`, `Password` or `Secret`.
- A new kind of sensitive value needs a masking rule in `SensitiveData` and the renderer's `mask`, and a case in `testdata/masking-cases.json`, which tests both.

### Migrations
- `dotnet ef migrations add <Name> --context <Module>DbContext --project src/Modules/Cowos.Modules.<Module> --startup-project src/Cowos.Api --output-dir Data/Migrations` (run `dotnet tool restore` first). The Identity module uses `Data/Migrations/Users` and `Data/Migrations/AuthServer`.
- Add packages by editing `api/Directory.Packages.props`.
- Migrations stay backward-compatible, so the previous release still runs after a rollback.

### Web (`web/`)
- pnpm workspace. API types are generated: after changing an endpoint, build the API, then run `pnpm api-client:generate` and commit both files.
- Design tokens are generated from `DESIGN.md`: after changing it, run `pnpm --filter @cowos/ui tokens`.

### Checks before a commit
```
cd api && dotnet build Cowos.slnx && dotnet test --solution Cowos.slnx    # Docker must be running
cd web && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm e2e
```
Infrastructure checks are in `infra/README.md`.

## Skill routing

When the user's request matches an available skill, invoke it via the Skill tool. Route only to skills in the session's available-skills list; answer directly for quick questions or small scoped edits.

Key routing rules:
- Product ideas/brainstorming → invoke /office-hours
- Strategy/scope → invoke /plan-ceo-review
- Architecture → invoke /plan-eng-review
- Design system/plan review → invoke /design-consultation or /plan-design-review
- Full review pipeline → invoke /autoplan
- Bugs/errors → invoke /investigate
- QA/testing site behavior → invoke /qa or /qa-only
- Code review/diff check → invoke /review
- Visual polish → invoke /design-review
- Ship/deploy/PR → invoke /ship or /land-and-deploy
- Save progress → invoke /context-save
- Resume context → invoke /context-restore
- Author a backlog-ready spec/issue → invoke /spec

## Design System
Read DESIGN.md before visual or UI work: it defines the fonts, colors, spacing, and
aesthetic direction. Ask the user before departing from it. When reviewing or QA-ing
UI, flag code that doesn't match DESIGN.md.

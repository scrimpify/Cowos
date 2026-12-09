# Cowos

SSPL's product: a white-label website + booking app platform for independent coworking spaces (Directoo model applied to coworking). The repo holds the requirements pack and the design docs. There is no application code yet.

**Current phase (2026-12-08): prototypes and requirements.** The product owner is making more design and requirements changes and wants prototypes of every app first. The Sprint 0 foundation code was abandoned on 2026-12-08; it is kept only in the git tag `archive/sprint-0-code` (was PR #2). Don't restore it unless the owner asks.

## Start here
- `docs/BACKLOG.md`: the user stories in build order, with their status. Work is done one story at a time.
- `docs/sprints/`: 2-week sprints. `README.md` is the sprint calendar (Sprints 1–2 prototypes, 3–15 the build, proposed); each sprint has its own folder `sprint-NN/` (plan in `README.md`, the owner's demo comments in `review-notes.md`), copied from `template/` at planning. Requirements stay in the feature documents; sprint plans link to them.
- `README.md` "Project status": current status, generated on every push to main. Read first, then the next sprint's plan in `docs/sprints/`.
- `docs/archive/`: retired documents, kept for history and not maintained (`HANDOFF-2026-10-30.md`, the October handover note).
- `docs/original-brief.md`: the product owner's original brief and later clarifications.
- `docs/requirements/`: requirements pack v0.7 (start with `00-start-here.md`).
- `docs/requirements/features/`: one document per feature area (F01 to F18), each holding its functional requirements, user stories and flows. 04, 05 and 06 keep only the shared rules and say where each item went.
- `docs/requirements/changes/`: one document per requirements change (C1 to C31). A new requirement gets the next number (C32 onwards) as a new file from `template.md` there, listed in its README and in 00 §2.
- `docs/adr/`: Architecture Decision Records, one per decision D1 onwards.

## Ground rules from the product owner
- "0% commission" means Cowos takes no share of a tenant's booking revenue. What tenants charge their customers (prices, promo codes, fees) is the tenant's decision.
- Tenants create their own promo codes in the Tenant Admin.
- Docs live at project level under `docs/`.
- Each tenant chooses how it pays SSPL (D1, revision 2 on 2026-11-04, Pricing Rule #12): a **Fixed plan** (one flat monthly fee set by SSPL; server usage unlimited and not metered for billing; messages included up to a monthly fair-use allowance per channel, then billed as invoice lines at slab prices, D27) or a **Usage plan** (no fee; server usage and notifications metered in slabs whose prices SSPL configures, like an electricity bill). Switching applies from the next 1st. Every feature on both plans, no commission, no free pilot programme. **Amended 2026-12-08 (D20, ADR-0020):** SSPL configures any number of plans in a plan catalogue, the Usage plan is shown only when the `usage_plan_enabled` flag is on, and trial and billing values are settings: no commercial change may need a code change. Hosting is one app server plus managed PostgreSQL (D2, decided 2026-11-04); from Phase 2 a tenant that asks gets a dedicated cell (own app server and database), charged as a monthly add-on SSPL prices (D24, ADR-0024). Cowos never buys domains for tenants.
- Owners build a grid seat map of their space (templates, paint desks/cabins/rooms) and customers pick a seat like a movie ticket, at launch (Pricing Rule #13 and "Seat maps (revision 2)" in the design doc).
- The owner wants every app finished before selling to tenants, as fast as possible: build with a small team using Claude Code, following `docs/requirements/14-build-plan.md` (launch target week 27, estimated; re-estimated for v0.7 and the CEO review 5 cuts by eng review 8 on 2026-12-08, owner to confirm, pack 13 OQ42, OQ50 and OQ59).
- The pack is v0.7 (2026-12-08). Revision 2 (v0.4) was reviewed on 2026-11-05 (CEO review 3, eng review 5, Design Review 3) and the v0.5 additions on 2026-11-11 (CEO review 4, eng review 6, Design Review 4). The records are in the design doc, which ends with "NO UNRESOLVED DECISIONS". Don't re-run these reviews on unchanged material.
- v0.5 additions (2026-11-11, `changes/` C15 to C19), reviewed and scheduled in the build plan on 2026-11-30 (14 §4a): tenants set floors and upload a floor plan per floor to trace the seat map over, define seat types (open, partition, cubicle) and price by seat type or unit; customers renew or extend and get "booking ending" alerts; tenants manage an amenity list; staff validate a booking by QR or 6-digit code inside a check-in window the tenant sets; SSPL gives the first 3 to 5 tenants a free period through offer codes (this is a discount code on the normal flow, not a separate pilot programme). Decided 2026-11-11: Cowos launches only when all the features are complete (all of v0.5 is launch scope; it adds about 11 developer-weeks and moves launch from week 20 to week 23, estimated), and the free duration is set on each offer code. The reviews settled OQ44 to OQ46 and part of OQ48; the rest of OQ42 to OQ49 in pack 13 is still open, including the owner's confirmation of the new launch week.
- v0.6 additions (2026-12-07, `changes/` C20 to C22, design doc "Revision 3"), decided by the owner; **CEO-reviewed (CEO review 5) and eng-reviewed (eng review 8) on 2026-12-08, design review still open** (pack 13 OQ53): owners change any branding at any time after publishing, the background colour included, and one publish updates the website and booking app together; owners add up to 5 photos per seat, cabin or room in the seat map builder and customers see them on tap; 5 structural website themes, one per coworking business case (Loft, Metro, Courtyard, Campus, Suite), all at launch (D18); one booking app structure for every tenant, which takes only the tenant's branding, the brand font pair included (D19). Themes are registered in one theme registry (pack 08); a theme is added there, never by naming it in an app. Adds about 7 developer-weeks: launch week 23 → week 25, estimated (14 §4b).
- v0.7 additions (2026-12-08, `changes/` C23 to C30, D20 to D24, design doc "Revision 4"), decided by the owner; **CEO-reviewed (CEO review 5, scope reduction) and eng-reviewed (eng review 8) on 2026-12-08, design review still open** (pack 13 OQ54): a configurable plan catalogue with the Usage plan behind a feature flag (D20); public sites never show usage units or slabs (D21); customer-specific promo codes in Tenant Admin; SSPL's manual verification of new tenants behind a feature flag (D23); the Tenant Admin leads pipeline and self-serve plans and billing move to Phase 2, and SSPL operates billing from Super Admin at launch (D22); customers can check themselves in by scanning a QR at the door, from a printed poster at launch (the door screen comes after, C28); the Tenant Admin domain screen has two radio buttons, a Cowos address or the tenant's own domain (C29). CEO review 5 deferred three items: server-meter rating until the Usage plan flag is first turned on, the prepaid wallet (messages are invoice lines, D27, ADR-0027) and the self check-in door screen (poster only at launch); it added a daily trial message cap and a booking count at first Confirmed. Eng review 8 moved the launch week to 27 (OQ59, estimated, owner to confirm) and decided the per-tenant trial override rule (lower below usage ends the trial; raise during TrialEnded returns to Trial).
- URLs and environments (2026-12-08, `changes/` C31, D25, ADR-0025, design `docs/designs/2026-12-08-urls-and-domains.md`; supersedes D4): every Cowos URL is on `scrimpifysoftware.com`; there is no `cowos.in`, `cowosadmin.in` or `cowos.site`. SSPL's apps: `cowos.` (marketing), `admin.cowos.` (Tenant Admin), `ops.cowos.` (Super Admin), `api.cowos.` (mobile apps and partners; web apps call `/api` on their own host), `hooks.cowos.` (webhooks). Tenants: `<slug>.sites.scrimpifysoftware.com` (website) and `<slug>.booking.scrimpifysoftware.com` (booking app), or `www.<domain>` and `booking.<domain>`; booking and admin are subdomains, never paths. Two environments only, test and prod; every test host has a `test.` prefix (`test.admin.cowos.…`, `test.<slug>.sites.…`).
- The approved design doc is `docs/designs/cowos-platform-v1.md` (premises, pricing and billing rules, chosen approach).
- Decisions D3, D5, D6 and D8–D15 in `docs/requirements/13-risks-open-questions-decisions.md` are still Proposed (D7, D16, D25, D26 and D27 were decided on 2026-12-08; D6, D13 and D14 are needed before Sprint 3, pack 13 OQ69; D4 was decided and then superseded by D25). Don't treat them as approved.
- Every decision is recorded as an ADR in `docs/adr/` (rules in `docs/adr/README.md`, template in `docs/adr/template.md`). ADR numbers match the D-numbers (D1 is ADR-0001). A new decision gets the next number in both the pack 13 §3 table and an ADR, in the same commit. Never rewrite an Accepted ADR: supersede it with a new one.

## Project status in README.md
- The "Project status" section of README.md (between `<!-- status:start -->` and `<!-- status:end -->`) is generated by `scripts/readme-status.mjs` from `docs/BACKLOG.md`, `docs/adr/README.md`, `docs/requirements/00-start-here.md`, pack 13 and `git log`. Never edit it by hand: change the source files.
- GitHub Actions (`.github/workflows/readme-status.yml`) rebuilds it on every push to `main` and commits it as github-actions[bot]. To preview it on a branch, run `node scripts/readme-status.mjs`; `--check` exits 1 if it is out of date.
- So the status stays true, keep the sources current in the same commit as the work: story approval and status in BACKLOG.md, sprint status in `docs/sprints/README.md`, decisions in pack 13 and the ADR index, requirements changes as change records in `docs/requirements/changes/`.

## Fixed stack
ASP.NET Core (.NET 10 LTS) API, React + TypeScript, PostgreSQL, AWS (ap-south-1). Logs: Serilog to a self-hosted Seq server (D17).

## Building (later, after the prototypes)
- `docs/BACKLOG.md` is the ordered list of stories and their status. The order and the checkpoints come from `docs/requirements/14-build-plan.md`; weeks are estimates.
- Stories are in the feature documents in `docs/requirements/features/` (the epic index is in `05-user-stories.md`). A story tagged **Draft, not approved** after its title is not approved: don't build it until the product owner approves it, then remove the tag and mark it Approved in `docs/BACKLOG.md`.
- When building starts: one story at a time, a failing test for each acceptance criterion first, then the code. A story is **Done** only when every criterion has a test, CI is green, a second developer has reviewed it, it is deployed to test and the product owner has accepted it.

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

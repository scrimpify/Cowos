# Cowos · Project Status

> **The one place for where Cowos stands:** coding, testing, deployments, decisions and what we are waiting on.
> Live page: [Cowos Project Status](https://claude.ai/artifact/NTGMr7bZKGHE7FwpqQQJ4m) (shows this file; see "How to update" at the end).
> Story by story progress: [BACKLOG.md](BACKLOG.md).
> Plan it is measured against: [14-build-plan.md](requirements/14-build-plan.md). History and reviews: [HANDOFF.md](HANDOFF.md).

Status words used everywhere below: **Done**, **In progress**, **Not started**, **Blocked**, **Waiting** (on someone outside the dev team).

## 1. Summary

<!-- dataset: summary -->
| item | value |
|------|-------|
| Last updated | 2026-12-07 |
| Current phase | Build: Sprint 0 (foundations) |
| Current week | Week 2 of 25 (week 1 counted from 2026-11-30, the Sprint 0 start) |
| Launch target | Week 25 [estimated] after the v0.6 additions (week 23 before them); owner still to confirm (pack 13 OQ42, OQ50) |
| Next checkpoint | End of week 4: first paid booking demoed end to end |
| Working branch | claude/angry-volhard-eacc73 (Sprint 0 and Seq logging), open as PR #2, not yet merged to main |
| Production | Not live |

## 2. Workstreams

<!-- dataset: workstreams -->
| area | status | detail | updated |
|------|--------|--------|---------|
| Requirements and reviews | In progress | Pack v0.6 (2026-12-07) adds C20–C22: rebrand at any time with a background colour, seat and unit photos, 5 structural themes at launch with one booking app (D18, D19). Not reviewed yet (OQ53). v0.5 was reviewed (CEO 4, eng 7, design 5) | 2026-12-07 |
| Design system | In progress | DESIGN.md updated for v0.6: shared font pair catalogue (Courtyard, Campus and Suite pairs proposed, OQ52), SeatSheet and PhotoField, theme contract; tokens regenerated, unchanged | 2026-12-07 |
| Coding | In progress | Sprint 0 foundations built: web apps, 15 API modules, tenant context + RLS, auth skeleton, background worker, code rules. Structured logging to Seq with masking (D17) built, in PR #2. Theme registry with the 5 launch theme manifests, shared font pair catalogue and contract test added to web/packages/themes (v0.6). Next: user stories in BACKLOG.md order, starting with US-1.1 | 2026-12-07 |
| Testing | In progress | Web lint, types, unit, build and 5/5 Playwright smoke tests pass locally; 69/69 .NET tests pass, including integration, tenant isolation, sign-in and worker jobs on PostgreSQL 17. New tests cover the renderer, deploy script, CloudFront function, status script and a mocked staging plan | 2026-12-04 |
| CI/CD | In progress | CI passed on GitHub for PR #2, including the Seq logging changes, the staging plan, deploy script tests and ARM64 image builds. Staging deploy has not run (needs the AWS account) | 2026-12-04 |
| Infrastructure | In progress | Terraform for staging passes fmt and validate (1.13.5); setup steps in infra/README.md. Never applied; no AWS account yet | 2026-12-04 |
| Deployments | Not started | Nothing deployed to staging or production | 2026-12-03 |
| External approvals | Waiting | Razorpay Partner, DLT, WhatsApp, SES, domains not started; owner to begin (build plan §5) | 2026-12-03 |

## 3. Sprint 0 checklist

Source: [sprint-0-handover.md](sprint-0-handover.md) §3 and §4.

<!-- dataset: sprint0 -->
| item | area | status | evidence |
|------|------|--------|----------|
| Web workspace: 5 apps, ui, api-client, themes | Coding | Done | Commit 13a17f4 |
| API solution with 15 modules and health checks | Coding | Done | Commit 13a17f4; dotnet build clean |
| Terraform for staging and bootstrap | Coding | Done | Commit 13a17f4 |
| CI and staging deploy workflows | Coding | Done | Commit 13a17f4 |
| Tenant context + row-level security (D6) | Coding | Done | Tested locally 2026-12-04; tenant comes from the verified host or the signed session or token |
| Auth skeleton: Identity + OpenIddict (D14) | Coding | Done | Tested locally 2026-12-04, API container checked with and without keys. MFA, breached-password check and customer OTP are later work |
| Hangfire worker host (D13) | Coding | Done | Tested locally 2026-12-04; API and worker containers ready against a migrated database |
| Code rules in CLAUDE.md | Coding | Done | Added 2026-12-04, with story-by-story working |
| infra/README.md bootstrap steps | Coding | Done | Added 2026-12-04 |
| Web lint, typecheck, unit tests, build | Testing | Done | Passed locally 2026-12-03 |
| Playwright smoke tests (one per app) | Testing | Done | 5 of 5 passed locally 2026-12-03 |
| Architecture tests (module boundaries) | Testing | Done | Passed locally 2026-12-03, with the new ban on session-level SET |
| Integration tests on PostgreSQL (Testcontainers) | Testing | Done | Passed locally 2026-12-03 |
| Tenant isolation tests | Testing | Done | Passed locally 2026-12-03; the RDS Proxy leak test (NFR-MT-09) has only run against a direct connection pool |
| terraform fmt and validate | Testing | Done | Passed locally 2026-12-04 with Terraform 1.13.5, after formatting two files |
| Logging to Seq: API, worker, renderer and deploy (D17) | Coding | Done | Tested locally 2026-12-04, including against a real Seq server; merged into the PR #2 branch through PR #3; second developer review remains |
| CI green on GitHub | Testing | Done | Passed on PR #2, 2026-12-04, including the Seq logging changes |
| Open the Sprint 0 PR to main | Deployment | Done | PR #2 opened 2026-12-04; second developer review and merge remain |
| AWS account, deploy role and repo variables | Deployment | Waiting | Owner creates them (owner answer 5, 2026-11-30) |
| First deploy to staging | Deployment | Blocked | Needs the AWS account and the merged PR |

## 4. Build plan progress

Weeks from [14-build-plan.md](requirements/14-build-plan.md) §4. Update the status as each Friday demo is accepted.

<!-- dataset: weeks -->
| weeks | goal | status |
|-------|------|--------|
| 1 | Sprint 0: foundations, empty apps deploy to staging | In progress |
| 2 | An owner can sign up and set up the business | Not started |
| 3 | The owner can list what they sell | Not started |
| 4 | First paid booking end to end (checkpoint) | Not started |
| 5 | The money is right | Not started |
| 6 | The owner's website | Not started |
| 7 | Go live on the owner's own domain | Not started |
| 8–10 | Seat maps with floors and seat types (checkpoint) | Not started |
| 8–9 | Notifications and enquiries (parallel) | Not started |
| 10 | Safe PDF floor plans (parallel) | Not started |
| 11 | Front desk, check-in, customers and offers | Not started |
| 12 | Renewals and ending alerts | Not started |
| 13–15 | SSPL billing with both plans and offer codes | Not started |
| 16 | Super Admin and the marketing site | Not started |
| 17–18 | Three more themes and seat photos (v0.6) | Not started |
| 19 | Feature freeze: finish and polish | Not started |
| 20–21 | Hardening: isolation suite, pen test, restore drill | Not started |
| 22–23 | First 3–5 real tenants on production | Not started |
| 24–25 | Launch: 10 tenants live | Not started |

## 5. Environments

<!-- dataset: environments -->
| environment | status | url | last_deploy | notes |
|-------------|--------|-----|-------------|-------|
| Local | Done | localhost | 2026-11-30 | Web and API build and test locally |
| Staging (AWS ap-south-1) | Not started | none yet | never | Terraform written; deploy job skips until AWS_DEPLOY_ROLE_ARN is set. Last deploy is filled in by CI |
| Production | Not started | none yet | never | First real tenants planned for week 22 |

## 6. Decisions

From [13-risks-open-questions-decisions.md](requirements/13-risks-open-questions-decisions.md) §3. "Owner-confirmed" means the owner chose the pack default for the build.

<!-- dataset: decisions -->
| id | topic | status | notes |
|----|-------|--------|-------|
| D1 | Commercial model | Decided | Fixed or Usage plan per tenant (2026-11-04) |
| D2 | Hosting model | Decided | One app server + managed PostgreSQL (2026-11-04) |
| D3 | Payment model | Proposed | Blocks day-one work; tenant's own Razorpay account |
| D4 | Domain structure | Proposed | Blocks day-one work; cowos.site + /book |
| D5 | Badge text | Proposed | "Powered by Cowos" |
| D6 | Database tenancy | Owner-confirmed | Shared schema + RLS (2026-11-30) |
| D7 | Messaging pricing | Proposed | Slab prices in the rate card |
| D8 | Refunds of SSPL charges | Proposed | OQ3 default |
| D9 | Builder approach | Proposed | Themes + sections |
| D10 | Website rendering | Proposed | Pre-render at publish |
| D11 | Mobile strategy | Proposed | PWA in Phase 2 |
| D12 | First-publish approval | Proposed | First publish only |
| D13 | Background jobs | Owner-confirmed | Hangfire on PostgreSQL (2026-11-30) |
| D14 | Auth server | Owner-confirmed | Identity + OpenIddict (2026-11-30) |
| D15 | Custom-domain edge | Owner-confirmed | CloudFront SaaS Manager; spike later (2026-11-30) |
| D16 | Trial publish | Proposed | Allowed on subdomain |
| D17 | Application logging | Decided | Self-hosted Seq on the app server; CloudWatch keeps a 1-year copy (2026-12-04) |
| D18 | Website themes at launch | Decided | 5 structural themes at launch: Loft, Metro, Courtyard, Campus, Suite (2026-12-07) |
| D19 | Booking app look | Decided | One booking app for every theme; tenant branding and font pair only (2026-12-07) |

## 7. Waiting on

Things outside the code that set the date ([14-build-plan.md](requirements/14-build-plan.md) §5) and open owner answers.

<!-- dataset: waiting -->
| item | owner | needed_by | status |
|------|-------|-----------|--------|
| Confirm launch week 25 (OQ42, OQ50) | Product owner | Week 2 | Waiting |
| Review pack v0.6 (CEO, eng, design) before branding and the theme registry are built (OQ53) | Product owner | Week 6 | Waiting |
| Confirm D3, D4, D5 and D7–D12, D16 (defaults used otherwise) | Product owner | End of week 1 | Waiting |
| AWS account, deploy role and repo variables for staging | Product owner | Week 1 | Waiting |
| Seq subscription before a second person uses a shared Seq server (D17) | Product owner | Before staging is shared | Not started |
| Buy cowos.in and cowos.site (D4) | Product owner | Week 2 | Not started |
| Razorpay Partner application (D3) | Product owner | Week 20 | Not started |
| TRAI DLT registration and SMS templates | Dev D | Week 9 | Not started |
| WhatsApp Business templates | Dev D | Week 9 | Not started |
| SES production access | Dev D | Week 4 | Not started |
| Designs: themes Loft and Metro, seat map screens | Designer | Weeks 6 and 8 | Not started |
| Designs for v0.6: background colour in branding; themes Courtyard, Campus, Suite; seat photo panel and sheet; font pairs checked (OQ52) | Designer | Weeks 6 and 16 | Not started |
| 3 to 5 real floor plans from candidate tenants | Product owner | Week 8 | Not started |
| Fixed plan fee, allowances and slab prices (OQ35) | Product owner | Week 13 | Not started |
| 10 launch tenants recruited | Product owner | Week 22 | Not started |

## 8. Change log

Newest first. One line per status change.

<!-- dataset: changelog -->
| date | change |
|------|--------|
| 2026-12-07 | The 31 draft stories moved from 05a-draft-stories.md into 05-user-stories.md under their epics, tagged "Draft, not approved"; 05a removed; the four v0.6 stories (US-2.9, US-2.10, US-4.15, US-6.9) are tagged Draft too; all 35 wait for approval |
| 2026-12-07 | Pack v0.6: rebrand at any time with a background colour, seat and unit photos, 5 structural themes at launch with one booking app (D18, D19 decided); launch estimate week 23 → 25, owner to confirm; theme registry and contract test added to the code; web checks pass locally |
| 2026-12-04 | PR #3 merged into the PR #2 branch without a review, so PR #2 now carries Sprint 0 and Seq logging; CI passed; review and merge remain |
| 2026-12-04 | Opened PR #3 (Seq logging), stacked on PR #2 |
| 2026-12-04 | Fixed the Seq logging review findings: wider masking shared by API and renderer, tenant and route on errors, an 8 GB disk and time limits for Seq on the server, delivery problems reported; 69/69 .NET tests pass locally |
| 2026-12-04 | Owner chose Seq for logging (D17): structured, masked logs from API, worker and renderer; Seq on the app server with CloudWatch as the 1-year copy; 64/64 .NET tests pass locally |
| 2026-12-04 | Fixed the PR #2 review findings (sign-in across tenants, user creation, public issuer, first staging deploy, rollback); 60/60 .NET tests and web checks pass locally |
| 2026-12-04 | Sprint 0 PR #2 opened; CI passed on GitHub on its first run; review and merge remain |
| 2026-12-04 | Fixed invalid YAML in deploy-staging.yml; every push had shown a failed run |
| 2026-12-04 | Work now goes story by story (BACKLOG.md): 59 approved launch stories plus 31 drafts waiting for approval |
| 2026-12-04 | Terraform checks pass; code rules and infra/README.md added |
| 2026-12-04 | Hangfire background worker built and wired into the deploy; 54/54 .NET tests pass locally |
| 2026-12-04 | Auth skeleton built (sign-in, session cookie, OIDC server); 51/51 .NET tests and web checks pass locally |
| 2026-12-03 | Tenant context and row-level security built; integration tests run for the first time; 42/42 .NET tests and web checks pass locally |
| 2026-12-03 | Status page and this file created; CI and Claude Code hooks keep them current |
| 2026-11-30 | Sprint 0 skeleton committed (13a17f4); owner confirmed D6, D13, D14, D15 |
| 2026-11-30 | DESIGN.md written; build plan re-estimated to week 23 |
| 2026-11-11 | Pack v0.5 reviewed (CEO 4, eng 6, design 4) |

## 9. Latest on main (automatic)

Written by GitHub Actions after every push to main (`.github/workflows/deploy-staging.yml`, job `status`). Don't edit by hand: the next run overwrites everything between the two markers.

<!-- auto:start -->
<!-- dataset: pipeline -->
| check | result | commit | when | link |
|-------|--------|--------|------|------|
| CI: build and tests | not run yet | none | never | none |
| Staging deploy | not run yet | none | never | none |

<!-- dataset: commits -->
| commit | date | author | message |
|--------|------|--------|---------|
| none | never | none | No push to main recorded yet |
<!-- auto:end -->

## How to update

**Automatic:**
- **Every push to main:** CI writes §9 and the staging "last deploy" date in §5, then commits STATUS.md with `[skip ci]`. Pull before your next push.
- **In Claude Code sessions:** project hooks (`.claude/settings.json`) remind Claude after each `git commit` to update the hand-written sections. On the machine that publishes the live page, they also remind Claude to refresh the page whenever STATUS.md on `origin/main` has changed since the last refresh: at session start and after a push, pull or fetch.

**By hand (or by Claude in the same commit as the work):** edit §1–§8 after a change in coding, testing, deployments or decisions.
- Use the status words from the list at the top and dates as YYYY-MM-DD.
- Change **Last updated** in §1 and add a line to §8.
- Keep each `<!-- dataset: ... -->` line and the table header rows as they are: the live page reads them.

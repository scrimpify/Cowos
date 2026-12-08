# Sprint 3 · Foundations, and an owner can sign up and set up the business (plan weeks 1–2)

> Dates: 2027-01-11 to 2027-01-22 · Planning: 2027-01-11 · Demo: 2027-01-22 · Status: Planned (proposed, see the [calendar](../README.md)) · [All sprints](../README.md)

## Goal

Foundations, and an owner can sign up and set up the business (plan weeks 1–2).

## Committed

| Item | What | Feature | Who | Status |
|------|------|---------|-----|--------|
| Setup | Foundations: skeleton apps, tenant isolation, sign-in, background worker, infrastructure code, logging to Seq, first test deploy (Sprint 0 of the build plan, 14 §8) | – | Dev A, B, C, D | Not started |
| Setup | Certificates for the test environment (D25): the `*.cowos.scrimpifysoftware.com` wildcard covers one level only, so it doesn't cover `test.admin.cowos…` and the other test hosts. Issue one certificate in the infrastructure code that lists each test host by name: `test.cowos.scrimpifysoftware.com`, `test.admin.cowos…`, `test.ops.cowos…`, `test.api.cowos…`, `test.hooks.cowos…` and `test.edge.cowos…` (`test.cdn.cowos…` added in Phase 2). Test tenant hosts get their own certificates from the custom-domain automation. Done when every test host serves a valid certificate. See [the URL design](../../designs/2026-12-08-urls-and-domains.md), section "Certificates" | [F04 · Publishing and domains](../../requirements/features/F04-publishing-and-domains.md) | Dev D | Not started |
| US-1.1 | Sign up and start a trial | [F02 · Sign-up, onboarding and verification](../../requirements/features/F02-sign-up-onboarding-and-verification.md) | to assign | Not started |
| US-1.2 | Choose my goal | [F02 · Sign-up, onboarding and verification](../../requirements/features/F02-sign-up-onboarding-and-verification.md) | to assign | Not started |
| US-1.3 | Enter business details with GSTIN | [F02 · Sign-up, onboarding and verification](../../requirements/features/F02-sign-up-onboarding-and-verification.md) | to assign | Not started |
| US-1.4 | Resume onboarding later | [F02 · Sign-up, onboarding and verification](../../requirements/features/F02-sign-up-onboarding-and-verification.md) | to assign | Not started |
| US-1.6 | Invite my staff and give them a role *(Draft: approve before the sprint starts)* | [F12 · Staff, reports, support and audit](../../requirements/features/F12-staff-reports-support-and-audit.md) | to assign | Not started |
| US-1.7 | Set my location and try with sample inventory *(Draft: approve before the sprint starts)* | [F02 · Sign-up, onboarding and verification](../../requirements/features/F02-sign-up-onboarding-and-verification.md) | to assign | Not started |
| US-8.13 | See who changed what *(Draft: approve before the sprint starts)* | [F12 · Staff, reports, support and audit](../../requirements/features/F12-staff-reports-support-and-audit.md) | to assign | Not started |
| US-2.8 | Upload photos that load fast *(Draft: approve before the sprint starts)* | [F03 · Website themes, branding and builder](../../requirements/features/F03-website-themes-and-builder.md) | to assign | Not started |

Status: Not started, In progress, In review, Done, Carried over. Update the story in [BACKLOG.md](../../BACKLOG.md) in the same commit.

## From the build plan (14 §4)

Who does what, as the weekly plan estimated it. Confirm at planning.

- **Week 1, Sprint 0: foundations. Empty apps deploy to test on every merge:** A: .NET solution, modules, auth skeleton, tenant context + RLS. B and C: React app shells, shared UI package from DESIGN.md tokens, generated API client. D: Terraform (app server, RDS, S3 + CloudFront), CI/CD, isolation test harness, CloudFront multi-tenant spike
- **Week 2, An owner can sign up and set up the business:** A: sign-up, OTP, Trial state. B: wizard steps 1–4, home checklist. C: sign-up page on cowos.scrimpifysoftware.com, booking app shell. D: SES email, media pipeline, audit log

## Outside the code

Due in this sprint, from [14 §5](../../requirements/14-build-plan.md) (plan weeks):

| Item | Needed by | Owner |
|------|-----------|-------|
| Decisions D3, D5, D6 and D8–D15 confirmed (defaults otherwise) | End of week 1 | Product owner |
| Delegate `cowos.`, `sites.` and `booking.scrimpifysoftware.com` to Route 53, and submit the Public Suffix List entries for `sites.` and `booking.` (D25) | Week 2 | Product owner and Dev D |

## Demo (filled in at the end)

- **Accepted by the product owner:**
- **Rejected or changed:** (record each comment in [review-notes.md](review-notes.md))
- **Carried over to the next sprint, and why:**

## Notes

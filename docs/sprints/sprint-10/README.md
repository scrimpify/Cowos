# Sprint 10 · SSPL billing operations and offer codes; Super Admin and the marketing site

> Dates: 2027-04-19 to 2027-04-30 · Planning: 2027-04-19 · Demo: 2027-04-30 · Status: Planned (proposed, see the [calendar](../README.md)) · [All sprints](../README.md)

## Goal

SSPL billing operations and offer codes; Super Admin and the marketing site (weeks 15–16).

## Committed

| Item | What | Feature | Who | Status |
|------|------|---------|-----|--------|
| US-10.9 | Give an early tenant a free period | [F13 · Plans, billing and metering](../../requirements/features/F13-plans-billing-and-metering.md) | to assign | Not started |
| US-10.18 | Operate a tenant's plan and payments from Super Admin *(Draft: approve before the sprint starts)* | [F13 · Plans, billing and metering](../../requirements/features/F13-plans-billing-and-metering.md) | to assign | Not started |
| US-9.11 | See what needs action on my account *(Draft: approve before the sprint starts)* | [F13 · Plans, billing and metering](../../requirements/features/F13-plans-billing-and-metering.md) | to assign | Not started |
| US-10.2 | Support access with consent | [F15 · Super Admin operations](../../requirements/features/F15-super-admin-operations.md) | to assign | Not started |
| US-10.3 | Suspend a fraudulent tenant | [F15 · Super Admin operations](../../requirements/features/F15-super-admin-operations.md) | to assign | Not started |
| US-10.5 | Triage demo requests | [F15 · Super Admin operations](../../requirements/features/F15-super-admin-operations.md) | to assign | Not started |
| US-10.6 | Track tenant success | [F15 · Super Admin operations](../../requirements/features/F15-super-admin-operations.md) | to assign | Not started |
| US-10.17 | Turn manual verification of new tenants on or off *(Draft: approve before the sprint starts)* | [F02 · Sign-up, onboarding and verification](../../requirements/features/F02-sign-up-onboarding-and-verification.md) | to assign | Not started |
| US-10.11 | Find a tenant and see everything about it *(Draft: approve before the sprint starts)* | [F15 · Super Admin operations](../../requirements/features/F15-super-admin-operations.md) | to assign | Not started |
| US-10.12 | Run billing follow-up *(Draft: approve before the sprint starts)* | [F13 · Plans, billing and metering](../../requirements/features/F13-plans-billing-and-metering.md) | to assign | Not started |
| US-10.13 | Run the platform *(Draft: approve before the sprint starts)* | [F15 · Super Admin operations](../../requirements/features/F15-super-admin-operations.md) | to assign | Not started |
| US-10.14 | Handle support tickets *(Draft: approve before the sprint starts)* | [F15 · Super Admin operations](../../requirements/features/F15-super-admin-operations.md) | to assign | Not started |
| US-1.8 | Learn about Cowos before signing up *(Draft: approve before the sprint starts)* | [F01 · Marketing website (cowos.scrimpifysoftware.com)](../../requirements/features/F01-marketing-website.md) | to assign | Not started |
| US-1.9 | Try a demo site and read help *(Draft: approve before the sprint starts)* | [F01 · Marketing website (cowos.scrimpifysoftware.com)](../../requirements/features/F01-marketing-website.md) | to assign | Not started |

Status: Not started, In progress, In review, Done, Carried over. Update the story in [BACKLOG.md](../../BACKLOG.md) in the same commit.

## From the build plan (14 §4)

Who does what, as the weekly plan estimated it. Confirm at planning.

- **Weeks 13–15, SSPL billing from the plan catalogue, operated by SSPL, and offer codes:** D: plan catalogue in the rate card version (FR-SA-020a), `usage_plan_enabled` and the other platform flags (FR-SA-041a), trial and billing settings (FR-SA-042), rate card with Fixed fees, allowances and slabs (plain editor with typed publish; drafts, diff and impact preview after launch, R3-C3), hold-and-alert for a missing plan period (R3-E1), metering jobs, rating on the 1st, server invoices, offer codes in Super Admin with the discount line and monthly message credit inside the rating run (R4-3). A: tenant states, dunning, Restricted and Suspended moves, Active with no payment method on a 100% code and the reminders before it ends (R4-2). B: SSPL billing operations screens in Super Admin instead of the self-serve billing screens (FR-SA-060): activate a tenant on a plan, choose or switch its plan from the next 1st, record how it pays, attach an offer code, top up its wallet; the status banner in Tenant Admin with the payment link and "Contact Cowos" (FR-TA-184). Plan choice, the Billing page, plan switch, the wallet page and the offer code field are Phase 2. C: Restricted and suspended pages in the themes. D also: a paid wallet top-up link credits the wallet automatically [proposed]
- **Week 16, Super Admin and the marketing site:** D: Super Admin tenant list, support grants, scorecard (cost view and business dashboard follow launch, R3-C2, R3-C5), `manual_verification_required` with go-live on the first publish when the automated checks pass and the manual queue when any check fails or can't run (FR-SA-010a). C: cowos.scrimpifysoftware.com pages, pricing page built from the plan catalogue (Usage plans only when the flag is on, plain words, no units or slab tables, FR-MW-013), demo form, help centre. A and B: gaps from earlier demos

## Outside the code

Due in this sprint, from [14 §5](../../requirements/14-build-plan.md) (plan weeks):

| Item | Needed by | Owner |
|------|-----------|-------|
| Designs for v0.6: the background colour in the branding editor; themes Courtyard, Campus and Suite; the seat photo panel and the seat preview sheet; font pairs checked (13 OQ52) | Week 6 (branding) and week 16 (themes, photos) | Designer |
| Launch value of `manual_verification_required` (OQ57) and whether `usage_plan_enabled` is on at launch | Week 16 | Product owner |
| Launch offer: 3 or 5 tenants, and the monthly message credit (OQ48) | Week 15 | Product owner |

## Demo (filled in at the end)

- **Accepted by the product owner:**
- **Rejected or changed:** (record each comment in [review-notes.md](review-notes.md))
- **Carried over to the next sprint, and why:**

## Notes

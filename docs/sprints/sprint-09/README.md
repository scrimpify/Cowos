# Sprint 9 · SSPL billing from the plan catalogue

> Dates: 2027-04-05 to 2027-04-16 · Planning: 2027-04-05 · Demo: 2027-04-16 · Status: Planned (proposed, see the [calendar](../README.md)) · [All sprints](../README.md)

## Goal

SSPL billing from the plan catalogue (weeks 13–14).

## Committed

| Item | What | Feature | Who | Status |
|------|------|---------|-----|--------|
| US-9.6 | Slab-priced server invoice | [F13 · Plans, billing and metering](../../requirements/features/F13-plans-billing-and-metering.md) | to assign | Not started |
| US-9.3 | Restricted after non-payment | [F13 · Plans, billing and metering](../../requirements/features/F13-plans-billing-and-metering.md) | to assign | Not started |
| US-9.4 | Suspension and data retention | [F13 · Plans, billing and metering](../../requirements/features/F13-plans-billing-and-metering.md) | to assign | Not started |
| US-10.7 | Edit the rate card | [F13 · Plans, billing and metering](../../requirements/features/F13-plans-billing-and-metering.md) | to assign | Not started |
| US-10.15 | Manage the plan catalogue and the Usage plan flag *(Draft: approve before the sprint starts)* | [F13 · Plans, billing and metering](../../requirements/features/F13-plans-billing-and-metering.md) | to assign | Not started |
| US-10.16 | Edit trial and billing settings *(Draft: approve before the sprint starts)* | [F13 · Plans, billing and metering](../../requirements/features/F13-plans-billing-and-metering.md) | to assign | Not started |

Status: Not started, In progress, In review, Done, Carried over. Update the story in [BACKLOG.md](../../BACKLOG.md) in the same commit.

## From the build plan (14 §4)

Who does what, as the weekly plan estimated it. Confirm at planning.

- **Weeks 13–15, SSPL billing from the plan catalogue, operated by SSPL, and offer codes:** D: plan catalogue in the rate card version (FR-SA-020a), `usage_plan_enabled` and the other platform flags (FR-SA-041a), trial and billing settings (FR-SA-042), rate card with Fixed fees, allowances and slabs (plain editor with typed publish; drafts, diff and impact preview after launch, R3-C3), hold-and-alert for a missing plan period (R3-E1), metering jobs, rating on the 1st, server invoices, offer codes in Super Admin with the discount line and monthly message credit inside the rating run (R4-3). A: tenant states, dunning, Restricted and Suspended moves, Active with no payment method on a 100% code and the reminders before it ends (R4-2). B: SSPL billing operations screens in Super Admin instead of the self-serve billing screens (FR-SA-060): activate a tenant on a plan, choose or switch its plan from the next 1st, record how it pays, attach an offer code, top up its wallet; the status banner in Tenant Admin with the payment link and "Contact Cowos" (FR-TA-184). Plan choice, the Billing page, plan switch, the wallet page and the offer code field are Phase 2. C: Restricted and suspended pages in the themes. D also: a paid wallet top-up link credits the wallet automatically [proposed]

## Outside the code

Due in this sprint, from [14 §5](../../requirements/14-build-plan.md) (plan weeks):

| Item | Needed by | Owner |
|------|-----------|-------|
| Designs for the v0.5 screens: floor tabs, type chips, line-up step, check-in screen, renewals, offer code (DR4 tokens) | Weeks 8 (seat map), 11 (check-in), 12 (renewals) and 13 (offer code) | Designer |
| Designs for v0.7: customer-specific promo code form and profile, Enquiries list, SSPL billing operations screens, plan catalogue and settings screens, status banner | Weeks 11 (promo codes, Enquiries) and 13 (Super Admin, banner) | Designer |
| Fixed plan fee, allowances and slab prices (OQ35, OQ21), entered as plans in the plan catalogue | Week 13 | Product owner |

## Demo (filled in at the end)

- **Accepted by the product owner:**
- **Rejected or changed:** (record each comment in [review-notes.md](review-notes.md))
- **Carried over to the next sprint, and why:**

## Notes

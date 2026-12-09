# ADR-0020: Plans, trial and billing values are configuration; the Usage plan is behind a feature flag

- **Status:** Accepted
- **Date:** 2026-12-08
- **Decided by:** product owner (SSPL)
- **Decision log:** D20 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Amends:** [ADR-0001](0001-commercial-model.md) (commercial model)

## Context

- ADR-0001 gives every tenant a choice of exactly two plans: a Fixed plan and a Usage plan. Their prices live in the rate card, but the two plans, the 14-day trial and the billing periods (reminder days, suspension on day 45, 10 days to pay, the −₹500 wallet floor) are written into the requirements as fixed values.
- The product owner wants nothing commercial to need a code change once the platform is built: plans, trial and offer percentages must all be configurable ([00 §C23](../requirements/00-start-here.md)).
- The owner also wants to choose whether the Usage plan is offered at all, without a release.

## Options considered

1. **Exactly the Fixed and Usage plans, values in the rate card.** The v0.6 position. Every price is configurable, but adding a plan, hiding the Usage plan or changing the trial length needs code.
2. **The two plans, every value configurable.** Trial and billing values become settings and a flag hides the Usage plan, but there can never be a third plan (for example an annual one or a hidden plan for one tenant).
3. **A plan catalogue.** SSPL creates any number of plans, each of type Fixed fee or Usage; Usage plans are offered only when a platform flag is on; trial and billing values are settings.

## Decision

Option 3, chosen by the product owner on 2026-12-08.

- SSPL keeps a plan catalogue in Super Admin (FR-SA-020a). Each plan has a name, description, type (Fixed fee or Usage), billing cycle (monthly; annual [proposed], OQ55), fee and per-channel message allowance for a Fixed fee plan, visibility (Public or Hidden), order and status (Draft, Active, Retired). Plans live in a rate card version, so a price change takes effect on a 1st and never changes a past bill.
- Plans differ only in price, never in features. Pricing Rule #2 (every feature for every tenant, no plan limits) stands.
- The platform flag `usage_plan_enabled` decides whether Usage plans are offered (FR-SA-041a). Metering runs either way, because it feeds the SSPL cost view and usage alerts.
- Trial length, TrialEnded reminder days, the suspension day, the invoice due period, dunning stage days, the wallet floor and the minimum top-up are Super Admin settings, with today's values as defaults (FR-SA-042).
- Offer codes keep their own discount %, months and credit (FR-SA-059), and may be limited to chosen plans [proposed].
- No commercial change needs a code change or a deploy (NFR-CFG-01).

## Consequences

- **Good:** SSPL can launch with only Fixed fee plans and add Usage plans later, try a new price, or create a hidden plan for one tenant, all without a release. 0% commission and "every feature for everyone" are unchanged.
- **Bad / accepted trade-offs:** more to build and test: a plan editor, settings with validation, flags with per-tenant overrides, and a rating job that reads the tenant's plan type instead of assuming two plans. A wrong setting can affect many tenants at once (R41). Annual plans raise billing and refund questions that are still open (OQ55, D8).
- **Follow-ups:** OQ55 (annual plans), OQ59 (re-estimate), OQ54 (review of v0.7). The product owner still sets the actual fees, allowances and slab prices before launch (OQ35, OQ21).

## References

- [00 §C23, §4](../requirements/00-start-here.md); [pack 13](../requirements/13-risks-open-questions-decisions.md) D1, D20, R41, OQ54, OQ55, OQ59
- [SRS](../requirements/04-software-requirements-specification.md) FR-SA-020, FR-SA-020a, FR-SA-041, FR-SA-041a, FR-SA-042, FR-SA-059, FR-PL-060 to FR-PL-062; [07](../requirements/07-non-functional-requirements.md) NFR-CFG-01
- [Design doc](../designs/cowos-platform-v1.md): Pricing and Billing Rules #2, #4, #7, #12, "Revision 4"
- [ADR-0001](0001-commercial-model.md)

## History

- 2026-12-08: decided by the product owner (pack v0.7). CEO-reviewed (CEO review 5) and eng-reviewed (eng review 8) on 2026-12-08; design review still open (OQ54).

# ADR-0022: Tenant Admin leads, plans and billing move to Phase 2; SSPL operates billing from Super Admin at launch

- **Status:** Accepted
- **Date:** 2026-12-08
- **Decided by:** product owner (SSPL)
- **Decision log:** D22 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)

## Context

- In v0.6 the Owner does everything about paying SSPL in Tenant Admin at launch: choosing and switching plans, adding a payment method, the Billing page, wallet top-ups, usage alerts and offer code entry (FR-TA-175 to FR-TA-183). Tenant Admin also has a leads pipeline at launch (FR-TA-112, FR-TA-113).
- The product owner wants the leads and the plan and billing features of Tenant Admin in Phase 2 ([00 §C27](../requirements/00-start-here.md)).
- A tenant still has to pay SSPL from launch, and notifications need wallet balance from day one (Pricing Rules #6, #7). Launch is planned with 10 tenants (Pricing Rule #1).

## Options considered

1. **Keep self-serve leads and billing at launch.** The v0.6 position.
2. **Phase 2 for the Tenant Admin screens; SSPL operates billing from Super Admin at launch.** Metering, rating, invoices, the wallet and dunning still run.
3. **Phase 2, with every tenant free until then.** No billing at launch; SSPL pays for messages or caps them.
4. **Phase 2, with SSPL invoicing outside Cowos.** Cowos only records usage at launch.

## Decision

Option 2, chosen by the product owner on 2026-12-08.

- Phase 2 in Tenant Admin: the leads pipeline and conversion, the Billing page, payment methods, the self-serve wallet page and top-up, the usage alert setting, plan choice and switch, and offer code entry.
- At launch SSPL, in Super Admin, sets or switches a tenant's plan (from the next 1st), activates the tenant from Trial or TrialEnded, records how it pays, sends invoice and top-up payment links, and attaches offer codes (FR-SA-060, FR-SA-059).
- The Owner still receives every invoice, low-balance notice and dunning reminder by email and WhatsApp with a Razorpay payment link; a paid top-up link credits the wallet automatically [proposed]. Tenant Admin shows a status banner when action is needed (FR-TA-184).
- Without the pipeline, enquiries go to the Owner by email and WhatsApp and appear in a read-only Enquiries list [proposed] (OQ58).

## Consequences

- **Good:** less Tenant Admin work before launch; billing logic is still built and tested from day one, so Phase 2 only adds screens. SSPL talks to each early tenant about its plan.
- **Bad / accepted trade-offs:** SSPL staff do billing work by hand for every tenant until Phase 2, which is slow and error-prone at scale (R42). Owners can't change plan, top up or see their usage on their own until Phase 2. Leads from the website aren't tracked through stages at launch.
- **Follow-ups:** OQ58 (is the Enquiries list enough), OQ59 (re-estimate the launch week), OQ54 (review). Super Admin needs billing operation screens that were not planned before.

## References

- [00 §C27, §5](../requirements/00-start-here.md); [pack 13](../requirements/13-risks-open-questions-decisions.md) D22, R42, OQ54, OQ58, OQ59
- [SRS](../requirements/04-software-requirements-specification.md) FR-TA-112, FR-TA-113, FR-TA-175 to FR-TA-184, FR-SA-059, FR-SA-060, FR-PL-062
- [12 release plan](../requirements/12-release-plan.md); [14 build plan §4c](../requirements/14-build-plan.md)
- [ADR-0001](0001-commercial-model.md), [ADR-0020](0020-plan-catalogue-and-commercial-settings.md)

## History

- 2026-12-08: decided by the product owner (pack v0.7). CEO-reviewed (CEO review 5) and eng-reviewed (eng review 8) on 2026-12-08; design review still open (OQ54).

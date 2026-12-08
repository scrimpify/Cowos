# ADR-0001: Tenants choose a Fixed plan or a Usage plan, and Cowos takes 0% commission

- **Status:** Accepted
- **Date:** 2026-11-04 (revision 2; first decided 2026-11-02, revised twice on 2026-11-04)
- **Decided by:** product owner (SSPL)
- **Decision log:** D1 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Done
- **Amended by:** [ADR-0020](0020-plan-catalogue-and-commercial-settings.md) (2026-12-08): plans become a catalogue SSPL configures, and the Usage plan is behind a feature flag

## Context

- The brief asked to charge tenants only for their AWS EC2 hosting cost, with no commission on bookings and a transparent cost breakdown in the UI. It also asked for "monthly/annual plans" in billing ([brief §6](../original-brief.md)).
- On a shared platform (D2, [ADR-0002](0002-hosting-model.md)) the pack estimates infrastructure cost at about ₹100 to ₹400 per small tenant per month at 200+ tenants [estimated]. The v0.1 pack said a pass-through charge of that size cannot fund support, development or sales ([00 §C1](../requirements/00-start-here.md), [00 §C2](../requirements/00-start-here.md)).
- "0% commission" is a promise from Cowos to the tenant: Cowos takes no share of booking revenue. What the tenant charges its own customers is the tenant's decision ([00 §C1](../requirements/00-start-here.md), Premise 2 in the [design doc](../designs/cowos-platform-v1.md)).
- CEO review 3 (2026-11-05) recorded that owners want a bill they can predict, and that messages are SSPL's largest variable cost (premises P-R2-1 and P-R2-2).

## Options considered

1. **(a) Pass-through server cost.** Chosen by the owner on 2026-11-02: each tenant pays a share of the production AWS bill plus messaging at cost. Cons recorded: no margin, so the model could not fund SSPL's support or development (accepted risk R1 at the time), and goal G3 (gross margin) could never be met (CEO review, finding T1).
2. **(b) Flat plans + 0% commission.** The v0.1 recommendation. Superseded on 2026-11-02 by the owner's choice of (a).
3. **(c) Commission-based.** Not chosen. It contradicts the product's main promise (Premise 2). The pack does not record further trade-offs.
4. **Metered slabs only** (first revision, 2026-11-04). Tenants pay only metered server usage (request and storage units) and notifications, each priced in slabs SSPL sets, which may include a margin. Con recorded in CEO review 3: a usage-only bill scares owners who want a fixed cost.
5. **Fixed or Usage plan, chosen by the tenant** (revision 2, 2026-11-04). Chosen.

## Decision

Each tenant chooses how it pays SSPL ([Pricing Rule #12](../designs/cowos-platform-v1.md), [00 §C1](../requirements/00-start-here.md)):

- **Fixed plan:** one flat monthly fee set by SSPL on the rate card; server usage unlimited and not billed; messages included up to a monthly fair-use allowance per channel, then paid from the prepaid wallet at Usage plan prices. Billed in arrears, prorated by day only in the first and last month.
- **Usage plan:** no fee; server request units, server storage units and notification units (OTP SMS, other SMS, WhatsApp, email) are metered and priced in telescopic slabs SSPL sets in the rate card (Pricing Rules #3 to #6).
- The Owner chooses at activation and can switch at any time, effective from the 1st of the next month. Every feature is on both plans; there are no feature tiers or plan limits and no commission (Pricing Rule #2).

Why: SSPL sets every price, so prices may include a margin, which removes the funding risk of option (a) (Premise 5, R1). The Fixed plan gives owners a bill they can plan for and SSPL a predictable income; the Usage plan keeps the entry cost low for small spaces. The Fixed plan reuses the rate card, invoice and wallet already designed, so it adds little build time ([design doc, Recommended Approach](../designs/cowos-platform-v1.md)).

## Consequences

- **Good:** predictable revenue from Fixed tenants; a low entry cost on the Usage plan; one SlabCalculator prices the Usage plan, over-allowance messages and the "other plan" comparison (CEO review 3, 0B). No plan limits to enforce (FR-PL-061).
- **Bad / accepted trade-offs:** a very busy Fixed tenant can cost SSPL more than its fee (R1); the message allowance caps the largest variable cost and SSPL can raise the fee in a new rate card version. Metering, the rate card, rating, server invoices, the wallet, dunning and self-serve sign-up are all launch scope (Pricing Rules #3 to #9). Tenants may dispute metered bills (R29) or be billed for bot traffic (R30). CEO review 3 deferred the SSPL cost view (Rule #10) to about 4 weeks after launch (R3-C2), so until then SSPL compares cost and revenue by hand.
- **Follow-ups:** the product owner sets the Fixed fee and allowances (OQ35) and the slab prices (OQ21) by week 13 ([14](../requirements/14-build-plan.md)). Still open: OQ20, OQ22, OQ23, OQ24, OQ26, OQ27, OQ29, OQ30, OQ31, OQ38. Messaging prices and refunds are D7 ([ADR-0007](0007-messaging-pricing.md)) and D8 ([ADR-0008](0008-refunds-of-sspl-charges.md)). SSPL offer codes waive charges for chosen tenants without changing 0% commission (00 §C19, FR-SA-059, FR-TA-183).

## References

- [00 §C1, §C2, §C19, §4](../requirements/00-start-here.md); [pack 13](../requirements/13-risks-open-questions-decisions.md) D1, R1, R29, R30, OQ1, OQ2, OQ35, OQ21
- [Design doc](../designs/cowos-platform-v1.md): revision notes, Premises 2 and 5, Pricing and Billing Rules #2 to #7, #10, #12, "What revision 2 replaces", CEO Review 3 (R3-C1, R3-C2)
- [BRD §7](../requirements/03-business-requirements.md); [SRS](../requirements/04-software-requirements-specification.md) FR-MW-002 to FR-MW-004, FR-PL-060 to FR-PL-062, FR-TA-175, FR-TA-176, FR-TA-182, FR-SA-020, FR-SA-021
- [Original brief §6](../original-brief.md); [HANDOFF §2, §3](../archive/HANDOFF-2026-10-30.md)

## History

- 2026-10-30: pack v0.1 recommends (b) flat plans + 0% commission ([HANDOFF §2](../archive/HANDOFF-2026-10-30.md)).
- 2026-11-02: product owner chooses (a), an equal share of the production AWS bill plus messaging at cost, with a free pilot programme for the first 20 owners (Premise 5 as first written).
- 2026-11-04: product owner revises to metered slab pricing with prices set by SSPL; the pilot programme is removed.
- 2026-11-04: product owner revises again (revision 2): Fixed or Usage plan, switching from the next 1st.
- 2026-11-05: revision 2 reviewed (CEO review 3, eng review 5, Design Review 3); both plans kept at launch (R3-C1).

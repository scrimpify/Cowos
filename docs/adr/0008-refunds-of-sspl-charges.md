# ADR-0008: Monthly server invoices are not refundable

- **Status:** Proposed
- **Date:** 2026-10-30 (proposed in pack v0.1)
- **Decided by:** not yet
- **Decision log:** D8 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Before the billing build ([12 §3](../requirements/12-release-plan.md) M4)

## Context

- SSPL charges a tenant in two ways ([ADR-0001](0001-commercial-model.md), [BRD §7](../requirements/03-business-requirements.md)):
  - a monthly server invoice, issued on the 1st in arrears: one Fixed plan line, or one line per server meter on the Usage plan, plus GST (Pricing Rule #5);
  - prepaid top-ups of the notification wallet, each with its own GST invoice (Pricing Rule #6, DR2-11A).
- The terms and the billing logic need a refund policy for these charges (OQ3, "Why it matters"). BRD §7.4 says only "Refunds of SSPL charges: decision D8 (Proposed)".
- Tools that exist in the pack whatever D8 says: Super Admin can issue credit notes on server invoices (FR-SA-021) and credit or debit a wallet with a reason (FR-SA-024). Messages the provider did not charge for are credited back to the wallet (eng re-review 3, R23).

## Options considered

The row says "Policy options in OQ3". The current OQ3 text names only these:

1. **Pro-rata refund of annual plan fees.** From the v0.1 pack. OQ3 says it no longer applies because there are no annual plan fees.
2. **Monthly server invoices are non-refundable.** The current OQ3 default.

The pack does not list other options or their trade-offs.

## Decision

Recommended, not approved: the OQ3 default as updated for D1: monthly server invoices are non-refundable.

Still needed: the product owner's approval. The recommendation does not cover:
- wallet balance left when a tenant cancels or is deleted;
- the Fixed plan fee (OQ3 was written before revision 2 brought back a plan fee).

## Consequences

- **Good:** billing logic needs no refund path for server invoices; corrections go through credit notes (FR-SA-021).
- **Bad / accepted trade-offs:** the pack does not record trade-offs.
- **Follow-ups:** decide whether unused wallet balance is refunded on cancellation. Counsel reviews the terms before launch (Pricing Rule #1; [14 §5](../requirements/14-build-plan.md), "Counsel: terms, DPA, privacy and refund templates", needed by week 21). The refund templates there are the policies Cowos generates for tenants' customers, not SSPL's own refund policy.

## References

- [Pack 13](../requirements/13-risks-open-questions-decisions.md): D8, OQ3
- [BRD §7.1, §7.3, §7.4](../requirements/03-business-requirements.md); [SRS](../requirements/04-software-requirements-specification.md) FR-SA-021, FR-SA-024, FR-TA-176
- [Design doc](../designs/cowos-platform-v1.md): Pricing and Billing Rules #1, #5, #6, #12; Design Review 2 (DR2-11A); Engineering Re-review 3 (R23)
- [12 §3](../requirements/12-release-plan.md) M4; [14 §3, §5](../requirements/14-build-plan.md)
- [ADR-0001](0001-commercial-model.md)

## History

- 2026-10-30: D8 and OQ3 are in the pack as Proposed and open ([HANDOFF §3](../archive/HANDOFF-2026-10-30.md)); the v0.1 options include a pro-rata refund of annual plans.
- After 2026-11-04 (exact date not recorded): OQ3 updated for D1; the default becomes "monthly server invoices: non-refundable". Still Proposed.

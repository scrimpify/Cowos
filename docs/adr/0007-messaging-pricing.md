# ADR-0007: Price messages per channel in slabs from the wallet, OTPs included

- **Status:** Accepted
- **Date:** 2026-12-08 (proposed in pack v0.1 on 2026-10-30)
- **Decided by:** product owner (SSPL)
- **Decision log:** D7 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Done
- **Amends / Amended by:** amended by [ADR-0027](0027-messages-billed-on-the-invoice.md) (messages are billed on the invoice at launch; the wallet waits for OQ67)

## Context

- Cowos sends OTP SMS, other SMS, WhatsApp messages and emails for each tenant. SSPL pays the providers per message. CEO review 3 agreed that messages are SSPL's largest variable cost (premise P-R2-2 in the [design doc](../designs/cowos-platform-v1.md)).
- OQ2 asked whether SSPL adds a margin (handling fee) on messaging or passes it through at cost. Before 2026-11-04 the pack used an at-cost prepaid wallet (first design review round, finding on "C1, D7, OQ2").
- D1 as revised on 2026-11-04 and Pricing Rules #4 and #6 (approved by the product owner on 2026-11-04) price notifications per channel in slabs that SSPL sets, which may include a margin, paid from a prepaid wallet. OQ2 is marked "Resolved by D1" ([pack 13 §2](../requirements/13-risks-open-questions-decisions.md)). D7 was accepted on 2026-12-08, confirming those rules.
- On the Fixed plan, messages are included up to a monthly allowance per channel, then paid from the wallet at Usage plan slab prices (Pricing Rule #12, [ADR-0001](0001-commercial-model.md)).

## Options considered

1. **At cost.** Messages charged at what the provider charges SSPL. Pros: simple to explain. Cons: no margin; the pack does not record further trade-offs.
2. **Cost + handling fee.** A fixed fee on top of cost. The pack does not record its trade-offs.
3. **Per-channel slab prices set by SSPL in the rate card.** Each channel has its own telescopic slab table; a ₹0 slab gives a free allowance; prices may include a margin (Pricing Rules #4, #6).

For OTPs, the row lists two sub-options: **OTPs included** (free to the tenant) or **charged** like other messages.

## Decision

Option 3, with OTPs charged from the wallet like other messages. Each message is debited at its channel's slab price for the tenant's month-to-date count, in one atomic step with the count (eng R4, FR-PL-042). The row says this follows from D1 and Pricing Rules #4 and #6.

Still to set: the prices themselves (slab prices, OQ21; Fixed plan allowances, OQ35).

## Consequences

- **Good:** one slab mechanism (the SlabCalculator) prices server units and every message channel. The wallet page shows the month-to-date count, current slab and price per channel (FR-TA-180).
- **Bad / accepted trade-offs:** tenants pay for the OTPs their customers trigger. Messaging spend may exceed what tenants expect (R19); mitigations are the prepaid wallet, per-event channel toggles and WhatsApp-first OTP where cheaper. The pack does not record further trade-offs.
- **Follow-ups:**
  - At zero balance SMS and WhatsApp fall back to email; OTPs and emails continue to −₹500. Sign-in OTP emails always send past the floor, at SSPL's cost (eng re-review 4, R25). Other messages past the floor are open (OQ23).
  - Messages the provider did not charge for are credited back to the wallet (eng re-review 3, R23).
  - GST on top-ups: resolved for the UI, CA to confirm (OQ32).
  - AI usage as a possible new meter (OQ38).

## References

- [Pack 13](../requirements/13-risks-open-questions-decisions.md): D7, OQ2, OQ21, OQ23, OQ32, OQ35, R19
- [Design doc](../designs/cowos-platform-v1.md): Pricing and Billing Rules #3, #4, #6, #12; CEO Review 3 (0A); Engineering Re-review 3 (R23); Engineering Re-review 4 (R25)
- [00 §C1, §4](../requirements/00-start-here.md); [BRD §7.1, §7.2](../requirements/03-business-requirements.md); [SRS](../requirements/04-software-requirements-specification.md) FR-PL-040, FR-PL-042, FR-TA-180, FR-SA-020, FR-SA-024
- [ADR-0001](0001-commercial-model.md)

## History

- 2026-10-30: D7 is in the decision log as Proposed ([HANDOFF §3](../archive/HANDOFF-2026-10-30.md)); the pack prices messages at cost from a prepaid wallet.
- 2026-11-02: the owner's first D1 decision keeps messaging at cost (Premise 5 as first written).
- 2026-11-04: D1 revised and Pricing Rules #4 and #6 approved; the D7 recommendation is updated to slab prices with OTPs charged. Still Proposed.
- 2026-12-08: accepted by the product owner.

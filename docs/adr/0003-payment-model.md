# ADR-0003: Customers pay tenants through each tenant's own Razorpay account, connected by OAuth

- **Status:** Proposed
- **Date:** 2026-10-30 (first written in pack v0.1, change C4)
- **Decided by:** not yet
- **Decision log:** D3 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Sprint 0 (start the Razorpay Partner application)

## Context

The original brief asks for a recommended payment model for tenant bookings, for example "Razorpay with tenant's own keys or Razorpay Route for split settlements" (original brief §4).

Constraints from the pack:
- Cowos takes 0% commission on bookings (D1, 00 §C1). There is no Cowos share to split out of a booking.
- SSPL does not want to be in the money flow. Customer money goes straight to the tenant's own gateway account and SSPL never holds customer funds (00 Q4).
- The product is India-only in v1 and uses Razorpay (00 Q2).
- Razorpay Partner approval and OAuth access can take weeks (11 §2.3). Razorpay Partner live is part of the production entry gate (Pricing Rule #1).
- Tenants may not have an activated Razorpay account yet; Razorpay onboarding takes 1 to 5 days (01 assumption A1).

## Options considered

1. **Razorpay Route (split settlement).** SSPL collects the money and splits it to linked accounts. Con: with 0% commission there is nothing to split. It puts SSPL in the money flow, so SSPL becomes responsible for refunds, chargebacks, disputes and settlement reconciliation for every tenant, and needs linked-account KYC for each tenant (00 §C4). Risk R5 records this liability.
2. **Tenant's own Razorpay account via Partner OAuth.** Cowos registers as a Razorpay Technology Partner. The tenant clicks "Connect Razorpay", logs into its own account and approves access. Cowos gets a scoped token to create orders and refunds on the tenant's account. Money settles to the tenant's bank, and the tenant's Razorpay KYC covers the merchant (00 §C4, 11 §2.1). Con: needs partner approval, which can take weeks (R4).
3. **Tenant API keys only.** The tenant pastes its key ID and secret. Works, but tenants paste secrets into a form, which brings support burden, leaked keys, and keys that rotate and break silently (00 §C4).

## Decision

Recommended: option 2, the tenant's own Razorpay account through Partner OAuth, with option 3 (API key and secret, stored encrypted with a dedicated AWS KMS key) as the fallback for tenants whose account cannot use OAuth. Razorpay Route is not used. This is not yet approved by the product owner.

Why, as the pack gives it: it keeps SSPL out of the money flow, which Route would not, and it avoids asking every tenant to paste secrets, which keys-only would not (00 §C4).

The build plan uses this default unless the owner changes it by the end of build week 1 (14 §1).

## Consequences

- **Good:**
  - SSPL never holds funds and takes no commission; settlement goes to the tenant's bank (11 §2.1, R5 mitigation).
  - Razorpay Checkout is hosted or modal, so card data never touches Cowos servers and PCI-DSS scope stays at SAQ-A level (00 §C4).
  - The gateway sits behind `IPaymentGateway` with capability flags, so Cashfree or PhonePe PG can be added in Phase 2 (11 §2.3).
- **Bad / accepted trade-offs:**
  - Live payments depend on Razorpay Partner approval (R4). Mitigation: apply in sprint 0, the API-key fallback, and Enquire, Request and offline-payment modes that let a tenant publish without a live gateway (R4, 11 §2.3, design 33A).
  - Two connection paths (OAuth and keys) must be built and supported.
- **Follow-ups:**
  - Submit the Razorpay Partner application in week 1 (12 §1 Sprint 0; 14 §5, due by week 20 for live payments).
  - Confirm in the spike whether partner-level webhooks cover connected accounts or each tenant account needs its own webhook (11 §2.3). Reconciliation jobs must cover gaps either way (R11).
  - Offline payment recording (cash, bank transfer, UPI outside the gateway) ships alongside (00 §C4, C11).
  - SSPL's own platform billing uses SSPL's own Razorpay account and is a separate matter (D1, Pricing Rules #5, #6).

## References

- [00 §C4](../requirements/00-start-here.md), 00 §1 Q2 and Q4, 00 §3
- [11 §2 Payment gateway: Razorpay](../requirements/11-integrations.md)
- [13 §1 risks R4, R5, R11; §3 D3](../requirements/13-risks-open-questions-decisions.md)
- [01 assumption A1](../requirements/01-product-vision-and-scope.md)
- [12 §1 Sprint 0, §3 M0](../requirements/12-release-plan.md); [14 §1, §5](../requirements/14-build-plan.md)
- [Design doc](../designs/cowos-platform-v1.md): Pricing Rule #1 (production entry gate), reviewer concern R3-26, design decision 33A
- [Original brief §4](../original-brief.md)

## History

- 2026-10-30: Recommended in pack v0.1 (00 §C4), per the handoff note of that date.
- Date not recorded (design doc spec review, round 3; the handoff note says the design doc was approved on 2026-11-02 after 3 rounds): concern R3-26 noted that the design doc's Problem Statement and Premise 2 present tenant-direct Razorpay payment as settled while D3 stays Proposed; remedy: D3 stays Proposed until the decision log is updated.

# C26. SSPL's manual verification of a new tenant is behind a feature flag (added 2026-12-08, v0.7)

> Cowos requirements change record · added 2026-12-08, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-08):** we decided earlier that Cowos verifies each new tenant manually. Add a feature flag: either manual verification is required, or the tenant goes live straight after entering all its business details.

**What the pack now says (decided 2026-12-08, D23):**
- **Platform flag `manual_verification_required`** in Super Admin (FR-SA-041a). Its value at launch is set by the product owner (13 OQ57); the pack assumes **on**, which is today's behaviour.
- **On:** the tenant's first publish goes to SSPL's review queue, as now (FR-SA-010, D12).
- **Off:** when the Owner has entered all the business details (legal name, GSTIN or PAN, address, contact) and the automated checks pass (GSTIN or PAN verification, phone and email verified, and the content scan), the first publish goes live at once with no SSPL step (FR-SA-010a). The payment-gateway rule doesn't change: a tenant may publish while Razorpay KYC is pending, with online payment off until it completes (33A).
- **A failed check still goes to a person.** If any automated check fails or can't run (for example the GSTIN service is down), the tenant goes to the manual review queue with the reason, whatever the flag says.
- **Per-tenant override [proposed].** SSPL can require manual review for one tenant even when the flag is off. SSPL can always unpublish or suspend a live tenant (FR-SA-011).
- Turning the flag on or off is audited and does not affect tenants already waiting in the queue [proposed].

D12 (review the first publish only, not every publish) still applies whenever manual review happens.

Affects: 04 SRS (FR-SA-010, FR-SA-010a, FR-SA-041a, FR-TA-041, FR-TA-042), 05 stories (US-1.x onboarding, US-3.1, US-10.x review queue), 06 Flow 1, 13 (D23, R40, OQ57).

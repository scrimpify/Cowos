# ADR-0023: SSPL's manual verification of a new tenant is controlled by a feature flag

- **Status:** Accepted
- **Date:** 2026-12-08
- **Decided by:** product owner (SSPL)
- **Decision log:** D23 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)

## Context

- Today a tenant's first publish goes to an SSPL review queue with automated check results (GSTIN/PAN verification, phone and email verified, gateway connected, content scan), and SSPL approves, rejects or asks for changes (FR-SA-010, 00 §C8). D12 ([ADR-0012](0012-first-publish-approval.md)) proposes that only the first publish is reviewed.
- Manual review protects against fake or fraudulent sites (R14) but needs SSPL staff and delays a new tenant going live.
- The product owner wants a feature flag: either manual verification is required, or the tenant goes live straight after entering all its business details ([00 §C26](../requirements/00-start-here.md)).

## Options considered

1. **Always manual.** The v0.6 position.
2. **A platform flag.** On: manual review as today. Off: go live once the business details are in and the automated checks pass.
3. **Never manual.**

For option 2 with the flag off, two variants were weighed: the automated checks must pass first (chosen), or the tenant goes live at once and checks only raise alerts afterwards.

## Decision

Option 2, chosen by the product owner on 2026-12-08, with the automated checks required.

- `manual_verification_required` is a platform flag in Super Admin (FR-SA-041a). The pack assumes it is on at launch; the owner confirms the value (OQ57).
- On: the first publish goes to the review queue, as now (FR-SA-010).
- Off: when the Owner has entered all business details and the automated checks pass, the first publish goes live at once (FR-SA-010a). Publishing while Razorpay KYC is pending stays allowed, with online payment off until it completes (33A).
- A failed or unavailable check sends the tenant to the manual queue with the reason, whatever the flag says.
- SSPL can require manual review for one tenant even when the flag is off [proposed], and can always unpublish or suspend (FR-SA-011).
- Flag changes are audited and don't affect tenants already in the queue [proposed].
- D12 still decides what is reviewed whenever review happens.

## Consequences

- **Good:** SSPL can switch off manual review when it trusts the automated checks, so tenants go live in minutes without extra staff; it can switch it back on without a release.
- **Bad / accepted trade-offs:** with the flag off, a fake site that passes the automated checks goes live without a person seeing it (R40). The automated checks become critical and need a fallback when a provider is down.
- **Follow-ups:** OQ57 (value at launch). D12 is still Proposed.

## References

- [00 §C8, §C26](../requirements/00-start-here.md); [pack 13](../requirements/13-risks-open-questions-decisions.md) D12, D23, R14, R40, OQ57
- [SRS](../requirements/04-software-requirements-specification.md) FR-SA-010, FR-SA-010a, FR-SA-011, FR-SA-041a, FR-TA-041, FR-TA-042
- [06 Flow 1](../requirements/06-user-flows.md); [ADR-0012](0012-first-publish-approval.md), [ADR-0016](0016-trial-publish.md)

## History

- 2026-12-08: decided by the product owner (pack v0.7). CEO-reviewed (CEO review 5) and eng-reviewed (eng review 8) on 2026-12-08; design review still open (OQ54).

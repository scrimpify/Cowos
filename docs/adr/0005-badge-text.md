# ADR-0005: The footer badge reads "Powered by Cowos"

- **Status:** Proposed
- **Date:** 2026-10-30 (first written in pack v0.1, change C6)
- **Decided by:** not yet
- **Decision log:** D5 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Before theme design

## Context

The original brief says every tenant website and booking app must show a "Powered by SSPL" footer badge linking to Cowos (original brief §1).

The pack treats the badge as a growth channel: every tenant site advertises the product (00 §C6). Goal G5 measures the share of new sign-ups attributed to badge referrals, with a target of at least 15% (01 G5, BRD BO-4).

The problem the pack records: visitors searching "SSPL" will find nothing useful, and SSPL is a generic acronym shared by other companies (00 §C6). Customers will not know who SSPL is (00 Q3). Risk R23 says a "Powered by SSPL" badge does little for acquisition.

## Options considered

1. **"Powered by SSPL"**, as in the brief. Con: the name does not lead visitors to the product (00 §C6, R23).
2. **"Powered by Cowos"**, linking to the Cowos marketing site with a referral code. 00 Q3 mentions "Cowos by SSPL" as an optional variant. The pack records no cons for this option.

## Decision

Recommended: option 2, "Powered by Cowos", linking to `cowos.scrimpifysoftware.com/?ref=<tenant-slug>` (D25) for attribution, with "a product of SSPL" kept on the Cowos marketing site. This is not yet approved by the product owner.

Why, as the pack gives it: the badge is meant to bring in new tenants, and the Cowos name, with a referral link, can be found and tracked where "SSPL" cannot (00 §C6, R23).

Rules that come with it (00 §C6, BR-07, FR-TW-003, FR-BA-043, design 30A):
- Mandatory for every tenant in v1; tenants cannot remove or hide it.
- Last line of every website footer, and under the booking app's pay bar and on the confirmation page.
- Small, accessible (footer text colour at 4.5:1 or more, light and dark versions, 44px minimum tap height), theme-aware.
- Rendered by the platform, so themes and custom CSS cannot hide it; checked at publish.

## Consequences

- **Good:** each tenant site becomes a tracked referral source (G5, BO-4).
- **Bad / accepted trade-offs:** tenants accept a mandatory badge (01 assumption A2). There are no paid tiers, so selling badge removal would need a change to D1 (01 A2).
- **Follow-ups:**
  - OQ4: is badge removal ever sold? Default: not in v1; revisit with data.
  - Publish checks include "badge present" (00 §C8).
  - Design decision 29A keeps "Cowos" out of customer-facing text except the badge and "Powered by" lines.

## References

- [00 §C6, §1 Q3, §3](../requirements/00-start-here.md)
- [01 goal G5, assumption A2](../requirements/01-product-vision-and-scope.md)
- [03 BO-4, BR-07](../requirements/03-business-requirements.md)
- [04 FR-TW-003, FR-BA-043](../requirements/04-software-requirements-specification.md)
- [13 §1 R23; §2 OQ4; §3 D5](../requirements/13-risks-open-questions-decisions.md)
- [Design doc](../designs/cowos-platform-v1.md): approved design decisions 29A and 30A
- [Original brief §1](../original-brief.md)

## History

- 2026-10-30: Recommended in pack v0.1 (00 §C6), per the handoff note of that date.

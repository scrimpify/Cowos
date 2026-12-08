# ADR-0012: SSPL approves only a tenant's first publish

- **Status:** Proposed
- **Date:** 2026-10-30 (proposed in pack v0.1)
- **Decided by:** not yet
- **Decision log:** D12 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Week 8

## Context

- The brief gives the Super Admin Portal "publishing approvals" ([brief §2](../original-brief.md)).
- Manual review of every publish creates a queue SSPL staff must clear 7 days a week, and tenants wait to fix a typo ([00 §C8](../requirements/00-start-here.md)).
- Fraudulent tenants could use Cowos to run fake booking sites that collect payments (R14).
- Goal G1 targets under 1 day from sign-up to published site, first-publish approval included ([01](../requirements/01-product-vision-and-scope.md)).

## Options considered

1. **Manual review of every publish.** Pros: SSPL sees every change. Cons: a 7-day queue for SSPL staff, and tenants wait for every change (00 §C8).
2. **First publish reviewed, then automated checks.** Pros: blocks fake sites at the start; later edits go live at once. Cons: after the first approval, content is checked only by automated checks and takedown.

## Decision

Recommended, not approved: option 2 ([00 §C8](../requirements/00-start-here.md)).

- **First publish:** a KYC check (GSTIN or PAN validation, phone and email verified, payment gateway connected) plus a quick manual review by SSPL support, target under 4 working hours (FR-TA-042, FR-SA-010, BR-20).
- **Later publishes:** live immediately, with automated checks (badge present, no blocked words or links, images scanned) and a full audit trail. Super Admin can unpublish at any time (FR-SA-011).
- **Custom domain change:** re-verified automatically through DNS, with no manual approval.

Still needed: the product owner's approval. v0.6 already assumes this rule: only the first publish goes to SSPL review (00 §C20, FR-TA-022a).

## Consequences

- **Good:** no review queue for routine edits; rebranding and other changes go live in about 2 minutes (FR-TA-042, 00 §C20).
- **Bad / accepted trade-offs:** SSPL support must meet the review target; support hours are open, default Mon to Sat 9:00 to 19:00 IST (OQ8). Content added after approval relies on automated checks and takedown tooling (R14).
- **Follow-ups:** the first-publish review queue is built in week 7 ([14 §3](../requirements/14-build-plan.md)). Screens follow design decision 11A: "In review · typical under 4 working hours · you can keep editing", changes requested, approved. Stories US-3.1 and US-10.1. Suspending a tenant during review pauses it (FR-SA-011, CEO-A1).

## References

- [00 §C8, §C20, Q11](../requirements/00-start-here.md); [pack 13](../requirements/13-risks-open-questions-decisions.md) D12, R14, OQ8
- [BRD BR-20](../requirements/03-business-requirements.md); [SRS](../requirements/04-software-requirements-specification.md) FR-TA-041, FR-TA-042, FR-TA-022a, FR-SA-010, FR-SA-011
- [User stories](../requirements/05-user-stories.md) US-3.1, US-10.1; [user flows](../requirements/06-user-flows.md) Flow 1b
- [Design doc](../designs/cowos-platform-v1.md): Design Review decision 11A; CEO review (CEO-A1)
- [14 §3](../requirements/14-build-plan.md)

## History

- 2026-10-30: recommended in pack v0.1 as change C8 ([HANDOFF §2](../archive/HANDOFF-2026-10-30.md)); D12 Proposed.
- 2026-12-07: pack v0.6 (00 §C20) builds on the rule. Still Proposed.

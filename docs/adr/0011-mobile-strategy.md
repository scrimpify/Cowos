# ADR-0011: Mobile is responsive web at launch and an installable PWA in Phase 2, not per-tenant native apps

- **Status:** Proposed
- **Date:** 2026-10-30 (first written in pack v0.1, change C9)
- **Decided by:** not yet
- **Decision log:** D11 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Phase 2 planning

## Context

The original brief asks for the tenant booking app and website as responsive web, and to "evaluate PWA vs native mobile for later phases" (original brief §2).

Cowos is white-label: each tenant's customers see the tenant's brand. Per-tenant native apps would mean one Apple Developer and one Google Play listing per tenant, store review for each release, and Apple's guideline 4.2.6, which rejects apps generated from a template (00 §C9).

## Options considered

1. **Per-tenant native apps.** Cons: a store listing per tenant, store review per release, and rejection under Apple guideline 4.2.6 (00 §C9). The pack puts them out of scope (01 §6.2).
2. **PWA.** Installable web app with push notifications. iOS supports web push for home-screen apps since iOS 16.4 (00 §C9). One web app per tenant host, as the booking app already is.
3. **A single "Cowos Member" native app,** one app with the tenant chosen at login. The pack keeps this only as something to revisit if PWA engagement data shows the need (00 §C9).

## Decision

Recommended: responsive web in Phase 1, an installable PWA with push notifications in Phase 2, and a single member app only if PWA engagement data supports it. This is not yet approved by the product owner.

Why, as the pack gives it: per-tenant native apps carry the store and review costs above and conflict with Apple's template rule (00 §C9). The pack does not record further trade-offs between the PWA and a single member app.

## Consequences

- **Good:** no app store accounts or reviews per tenant; one booking app build serves every tenant (08 §3, §9).
- **Bad / accepted trade-offs:** no installable app or push notifications at launch. The pack does not record further trade-offs.
- **Follow-ups:**
  - Phase 2 PWA scope (08 §9, FR-BA-042): service worker for shell caching, Add to Home Screen, a web app manifest per tenant (name, icons, theme colour), Web Push via VAPID.
  - Phase 1 already registers a service worker scoped to the desk pass route only, so an opened pass and its QR work offline; it is cleared when the booking ends. The full PWA stays in Phase 2 (eng re-review R14, NFR-PRIV-14).
  - Phase 2 success measure: PWA installs measurable (12 §1). Cut-list rule: add install and push once booking volume shows repeat use (12 §5).

## References

- [00 §C9, §1 Q10](../requirements/00-start-here.md)
- [01 §6.2 out of scope](../requirements/01-product-vision-and-scope.md)
- [04 FR-BA-037, FR-BA-042](../requirements/04-software-requirements-specification.md)
- [07 NFR-PRIV-14](../requirements/07-non-functional-requirements.md)
- [08 §9 booking app architecture](../requirements/08-architecture.md)
- [12 §1, §5](../requirements/12-release-plan.md)
- [13 §3 D11](../requirements/13-risks-open-questions-decisions.md)
- [Design doc](../designs/cowos-platform-v1.md): Engineering Re-review (2026-11-03), R14; design decision 17A
- [Original brief §2](../original-brief.md)

## History

- 2026-10-30: Recommended in pack v0.1 (00 §C9), per the handoff note of that date.
- 2026-11-03: Eng re-review R14 moved a pass-only service worker into Phase 1; the full PWA stays in Phase 2. D11 stays Proposed.

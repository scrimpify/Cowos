# ADR-0009: Tenants build their website from themes and sections, not a drag-and-drop editor

- **Status:** Proposed
- **Date:** 2026-10-30 (first written in pack v0.1, BRD §6 and change C12)
- **Decided by:** not yet
- **Decision log:** D9 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Sprint 0

## Context

The original brief asks for a template-based approach (several prebuilt themes the tenant customises) rather than a free-form drag-and-drop builder for v1, and asks for the choice to be justified (original brief §4).

The builder's users are coworking space owners who are not designers. Tenant websites must be mobile-friendly, fast, findable in search and accessible to WCAG 2.1 AA (BRD §6, 07). Every site carries the "Powered by Cowos" badge, which tenants must not be able to hide (BR-07, [ADR-0005](0005-badge-text.md)).

## Options considered

The comparison is from BRD §6:

| Factor | Themes + sections | Drag-and-drop |
|--------|-------------------|---------------|
| Time to a good result for a non-designer | About 1 hour; looks professional by default | Hours, and often looks worse than a template |
| Mobile quality | Guaranteed by the theme | Tenants break mobile layouts without knowing |
| Performance and SEO | Controlled HTML, image sizes, semantic headings | Arbitrary nesting, oversized images, missing headings |
| Accessibility | Built into themes; colour contrast checked on input | Tenants can create inaccessible combinations |
| Build cost | About 2 to 3 months for builder and 5 themes | 6 to 12 months for a competent editor |
| Support cost | Low; "how do I change X" has one answer | High; every site is unique |
| Badge integrity | Badge is part of the footer section | Tenants can cover or hide it |
| Upgrades | Theme improvements roll out to every tenant | Each custom site must be checked |

## Decision

Recommended: themes and sections. This is not yet approved by the product owner.

Each theme is a fixed set of section types (Hero, About, Spaces, Amenities, Gallery, Pricing, Testimonials, FAQ, Location, Contact, CTA band, Footer). Tenants switch sections on or off, reorder them within allowed slots, edit content through forms, and set branding (colours, background colour, fonts, button shape, light/dark) at any time (BRD §6, BR-06). Content is theme-independent, so switching theme keeps it (FR-TA-021).

Escape hatches so tenants do not feel boxed in (BRD §6): custom pages from a rich-text and image template; a "Custom code" slot for analytics IDs only (GA4, Meta Pixel, GTM as fields, not free HTML); AI-assisted copy in Phase 2.

The number of themes at launch is a separate, decided matter: five (D18).

## Consequences

- **Good:** the factors in the table above; and one theme codebase serves both the admin preview and the renderer, so preview equals production (08 §8).
- **Bad / accepted trade-offs:** tenants have less layout freedom. R16 records the risk that themes feel generic; mitigations are designer-made themes, strong photo handling, custom pages, five structural themes at launch, and collecting requests before adding flexibility.
- **Follow-ups:**
  - Free HTML embed blocks are a later feature and need a content security policy review (BRD §6).
  - Themes are packages in a registry, so more can be added without platform changes (FR-TA-020a, 08 §8).
  - Who designs the themes is OQ9.

## References

- [03 BRD §6, BR-06, BR-07](../requirements/03-business-requirements.md)
- [00 §C12, §C22](../requirements/00-start-here.md)
- [01 §6.2 out of scope](../requirements/01-product-vision-and-scope.md)
- [04 FR-TA-020, FR-TA-020a, FR-TA-021](../requirements/04-software-requirements-specification.md)
- [08 §8](../requirements/08-architecture.md)
- [13 §1 R16; §2 OQ9; §3 D9, D18](../requirements/13-risks-open-questions-decisions.md)
- [Original brief §4](../original-brief.md)

## History

- 2026-10-30: Recommended in pack v0.1 (BRD §6, 00 §C12), per the handoff note of that date.
- 2026-12-07: BRD §6 updated for five structural themes at launch (D18, 00 §C22). The builder approach itself did not change and D9 stays Proposed.

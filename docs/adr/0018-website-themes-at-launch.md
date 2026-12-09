# ADR-0018: Five structural website themes at launch

- **Status:** Accepted
- **Date:** 2026-12-07
- **Decided by:** product owner (SSPL)
- **Decision log:** D18 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)

## Context

On 2026-12-07 the product owner asked for 3 to 5 structural themes for tenant websites, based on coworking business cases. The design and code must allow more structural themes later ([00 §C22](../requirements/00-start-here.md); [design doc](../designs/cowos-platform-v1.md), "Revision 3", request 3).

Before this, design decision 24A named four theme directions (Loft, Metro, Courtyard, Campus). CEO review decision CEO-S3 (answered 2026-11-03) launched with 2 themes and added themes 3 and 4 about 6 weeks after launch, after validation with 3 owners, to keep design work out of the launch-gate weeks ([design doc](../designs/cowos-platform-v1.md), "CEO-S3").

Cowos launches only when every feature is complete (decided 2026-11-11), so whatever is chosen for launch moves the launch week ([14 §4b](../requirements/14-build-plan.md)).

## Options considered

1. **2 themes at launch, 2 about 6 weeks later** (CEO-S3). Pros: frees about 2 weeks of one front-end developer and designer time before launch [estimated] (CEO-S3). Cons: themes 3 and 4 arrive after launch.
2. **3 themes at launch, 2 later**. The pack does not record its pros and cons.
3. **5 themes at launch**. Pros: one theme for each of the five business cases at launch (00 §C22). Cons: about 4 developer-weeks [estimated] and a later launch.

## Decision

The owner chose option 3 on 2026-12-07: five themes at launch, Loft, Metro, Courtyard, Campus and the new Suite. Each is made for one kind of coworking business. This reverses CEO-S3.

A theme is a page structure, not a colour scheme: it sets section order and defaults, hero layout, primary action (Book or Book a tour), how Spaces & Pricing shows products, and density. Colours, background, logo and fonts always come from the tenant's branding. Content is theme-independent, so switching theme keeps everything (FR-TA-020, FR-TA-021).

Themes are packages. Each has a manifest and registers in one theme registry; the builder, preview and renderer find themes only through it. One contract test runs on every registered theme. Adding a theme needs no database migration and no change to the booking app, builder, renderer or API. A new theme stays hidden until SSPL releases it in the Super Admin catalog after its Lighthouse, axe and screen-reader checks pass (FR-TA-020a, FR-SA-040).

## Consequences

- **Good:** more themes can be added later as packages without platform changes (FR-TA-020a). Addresses risk R16 (template themes feel generic).
- **Bad / accepted trade-offs:** about 4 developer-weeks [estimated] for Courtyard, Campus and Suite with a demo site each, split across two developers in weeks 17 and 18. Together with the rest of v0.6, launch moves from week 23 to week 25 [estimated] (14 §4b). Risk R37: v0.6 adds launch scope on a plan whose pace is unproven; if it slips, the launch week moves rather than a theme being cut.
- **Follow-ups:**
  - Pack v0.6 has not been through CEO, engineering or design review yet. OQ53 recommends all three before week 6, when branding and the theme registry are built.
  - OQ50: the owner is to confirm launch at week 25, together with OQ42.
  - OQ52: font pairs for Courtyard, Campus and Suite, each checked for the ₹ glyph and an Indic companion and approved in the v0.6 design review before week 16.
  - Designs for Courtyard, Campus and Suite are needed by week 16; design time is not in the estimate (14 §4b).

## References

- [Pack 13 §3](../requirements/13-risks-open-questions-decisions.md) D18; §1 risks R16, R37; §2 OQ50, OQ52, OQ53
- [00 §C22](../requirements/00-start-here.md)
- [04 FR-TA-020, FR-TA-020a, FR-SA-040](../requirements/04-software-requirements-specification.md)
- [14 §4b](../requirements/14-build-plan.md)
- [Design doc](../designs/cowos-platform-v1.md): "Revision 3" (RV3-1, RV3-2), decision 24A, "CEO-S3"
- [ADR-0009](0009-builder-approach.md) (builder approach), [ADR-0019](0019-booking-app-look.md) (booking app look)

## History

- 2026-11-03: CEO-S3 answered: 2 themes at launch, themes 3 and 4 about 6 weeks later.
- 2026-12-07: Accepted by the product owner (SSPL), option (c). Reverses CEO-S3.

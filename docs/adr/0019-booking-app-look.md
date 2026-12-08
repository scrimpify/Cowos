# ADR-0019: One booking app structure, with the tenant's branding and font pair

- **Status:** Accepted
- **Date:** 2026-12-07
- **Decided by:** product owner (SSPL)
- **Decision log:** D19 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)

## Context

On 2026-12-07 the product owner asked that the booking app stay the same for every tenant, with tenants changing only colours, background, logos and the like ([design doc](../designs/cowos-platform-v1.md), "Revision 3", request 3; [00 §C22](../requirements/00-start-here.md)). The same day the owner chose five structural website themes at launch (D18, [ADR-0018](0018-website-themes-at-launch.md)).

Until then, design decision 16A (2026-11-03) gave each theme package a booking shell: a header and footer matching the website, the theme's type scale and fonts, and a product hero-image treatment. Engineering re-review item R13 (answered 2026-11-03) loaded only the tenant's shell as a separate chunk through a ThemeShellLoader, each chunk up to 40 KB gzip, to keep the booking app's main bundle within 200 KB gzip (NFR-PERF-04).

## Options considered

1. **A booking shell per theme** (16A, with the R13 loader). Pros: the booking app matches each theme's header, footer and type. Cons: a shell, a chunk and its tests for every theme; one extra download per visit (eng R13).
2. **One booking app for every theme, tenant branding only, platform fonts**. The pack does not record its pros and cons.
3. **One booking app for every theme, tenant branding including the brand font pair**. The pack does not record its pros and cons beyond the effort figure below.

## Decision

The owner chose option 3 on 2026-12-07. This replaces design decision 16A and engineering re-review item R13. (R13 here is the engineering review item in the design doc, not risk R13 in pack 13 §1, which is about DPDP compliance.) The pack does not record why option 3 beat option 2.

What the pack now says (FR-BA-045; [08 §9](../requirements/08-architecture.md)):

- Every tenant's booking app has the same structure, screens and layout, whatever website theme the tenant uses. The header shows the tenant logo, location name and a link back to the website; the footer shows the tenant's contact details and the badge.
- It takes only the tenant's branding from the published site version: logo, favicon, colour roles including the background colour, font pair, button shape and light/dark mode. One publish updates the website and the booking app together, and a rollback restores both (FR-TA-022a).
- The edge inlines the branding CSS variables, logo URL and font-face rules with site-config, so there is no unbranded flash. No per-theme code is downloaded and there is no ThemeShellLoader.
- Font pairs form one shared catalogue. Each theme suggests 2 pairs, the owner may pick any, and the chosen pair applies to the website and the booking app (FR-TA-022; 25A as amended). Money keeps Public Sans with tabular figures on every surface, whatever pair the owner chooses.

## Consequences

- **Good:** a new theme needs no booking app change (FR-BA-045). Saves about 0.5 developer-weeks [estimated] against a shell per theme (14 §4b). The 200 KB main bundle budget stays (NFR-PERF-04).
- **Bad / accepted trade-offs:** the booking app no longer matches each theme's header, footer or type scale; only the branding carries across. The pack does not record further trade-offs.
- **Follow-ups:**
  - Pack v0.6 has not been through CEO, engineering or design review yet. OQ53 recommends all three before week 6, when branding and the theme registry are built.
  - CI checks the main bundle (200 KB gzip, NFR-PERF-04) and the inlined brand payload (4 KB gzip, NFR-PERF-12). Visual-regression tests cover the booking app under sample brandings: light, dark, a dark background colour and a wide logo (FR-BA-045, 14 §4b).
  - OQ52: font pairs for Courtyard, Campus and Suite in the shared catalogue, approved in the v0.6 design review before week 16.
  - Risk R38: owner background colours may make pages hard to read; derived roles are checked for contrast (23A).

## References

- [Pack 13 §3](../requirements/13-risks-open-questions-decisions.md) D19; §1 risk R38; §2 OQ52, OQ53
- [00 §C20 and §C22](../requirements/00-start-here.md)
- [04 FR-BA-045, FR-TA-022, FR-TA-022a](../requirements/04-software-requirements-specification.md)
- [07 NFR-PERF-04, NFR-PERF-12](../requirements/07-non-functional-requirements.md)
- [08 §3 and §9](../requirements/08-architecture.md)
- [14 §4b](../requirements/14-build-plan.md)
- [Design doc](../designs/cowos-platform-v1.md): "Revision 3" (RV3-3), decisions 16A and 25A, "R13: how the booking app loads each tenant's theme shell"
- [ADR-0018](0018-website-themes-at-launch.md) (five themes at launch)

## History

- 2026-11-03: design decision 16A (booking shell per theme) and engineering re-review R13 (load only the tenant's shell) approved.
- 2026-12-07: Accepted by the product owner (SSPL), option (c). Replaces 16A and R13.

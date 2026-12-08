# C22. Five structural website themes for different kinds of coworking business, and one booking app for all (added 2026-12-07, v0.6)

> Cowos requirements change record · added 2026-12-07, v0.6 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-07):** add 3 to 5 structural themes for tenant websites, based on coworking business cases. The booking site stays the same for every tenant; tenants change only the colours, background colour, logos and so on. The design and code must make it possible to add more structural themes later.

**What the pack now says:**
- **Five themes at launch (decided 2026-12-07, D18).** Each theme gives a different page structure for one kind of coworking business, not just a colour scheme. They differ in section order and which sections are on by default, hero layout, how spaces and prices are shown, the primary action, density and type:

| Theme | Made for | Structure |
|-------|----------|-----------|
| Loft | Creative and maker spaces in converted buildings; studios | Full-bleed photo hero with a solid scrim; Gallery straight after the hero; About and Testimonials before Spaces & Pricing; bold condensed type |
| Metro | Business-district and tech-park spaces selling desks and meeting rooms by the hour or day | Split hero with today's seats left and the next free meeting room; Spaces & Pricing straight after the hero as dense rows; Location and transit high; primary action Book |
| Courtyard | Boutique, neighbourhood and wellness-led spaces; small teams; women-first spaces | Calm split hero; About and Amenities before prices; Testimonials prominent; generous spacing and warm humanist type |
| Campus | Startup hubs, incubators and community spaces selling memberships and day passes | Photo-led hero with the community line; Gallery and member Testimonials early; monthly plans and day passes lead Spaces & Pricing; FAQ high |
| Suite | Managed offices, private cabins and virtual offices sold through tours and quotes | Quiet split hero with Book a tour as the primary action; cabins and suites first in Spaces & Pricing, enquire-only products allowed; Contact form and trust lines (address, GSTIN, hours) high |

  The content stays theme-independent, so switching theme keeps everything (FR-TA-021). Every theme meets the shared rules: the first-screen contract, hero rules, word limits and the badge (FR-TA-033 to FR-TA-035, FR-TW-003).
- **One booking app for every tenant (decided 2026-12-07, D19).** The booking app no longer takes a header, footer or type scale from the website theme. This replaces design 16A and eng re-review R13. Every tenant's booking app has the same screens and layout, and takes only the tenant's branding: logo, colours, background colour, font pair, button shape and light/dark mode (FR-BA-045).
- **Fonts are a brand choice.** Font pairs now form one shared catalogue instead of 2 per theme. Each theme suggests 2 pairs, and the owner may pick any pair in the catalogue. The chosen pair applies to the website and the booking app (FR-TA-022; 25A as amended).
- **Built so more themes can be added.** A theme is a self-contained package that registers itself in the theme registry. It has a manifest (key, name, business case, supported sections with their order and defaults, hero kind, density, primary action, suggested font pairs and version), its section components, and CSS that may use only the branding tokens. One shared contract test runs on every registered theme. Adding a theme means adding one package and passing those checks: no database migration and no change to the booking app, builder, renderer or API. SSPL releases the theme in the Super Admin catalog once its Lighthouse, axe and screen-reader checks pass (FR-TA-020a, FR-SA-040).

This reverses CEO-S3 (2 themes at launch, themes 3–4 six weeks later) and the four-direction limit in 24A.

Affects: 01, 03 (BR-06, §6), 04 SRS (FR-MW-007, FR-TA-020, FR-TA-020a, FR-TA-022, FR-BA-045, FR-SA-040), 05 stories (US-2.1, US-2.10), 07 (NFR-PERF-02, NFR-PERF-04, NFR-PERF-12, NFR-A11Y-08), 08 §8–§9, 09 data model (Theme, ThemeVersion), 12 release plan, 13 (D18, D19, R37, OQ52), 14 build plan §4b, design doc "Revision 3", DESIGN.md, `web/packages/themes`.

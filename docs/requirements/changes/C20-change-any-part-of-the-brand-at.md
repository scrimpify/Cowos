# C20. Change any part of the brand at any time, on the website and the booking app (added 2026-12-07, v0.6)

> Cowos requirements change record · added 2026-12-07, v0.6 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-07):** after the site is built, the owner can still edit it, including the background colour and the logo: everything on the website and the booking app.

**What the pack now says:**
- **Everything stays editable after publishing.** The owner can edit the theme, branding, sections, pages and content in the draft at any time. The live site doesn't change until the owner publishes (FR-TA-040, FR-TA-022a). Only the first publish goes to SSPL review; later publishes go live within about 2 minutes (FR-TA-042).
- **Background colour.** The branding editor adds a page background colour for light mode and, optionally, one for dark mode (FR-TA-022). Surfaces, text and borders are derived from it and checked for contrast the same way as the other colours. If a choice fails, its lightness is adjusted and the owner sees a before/after (23A).
- **One publish updates both apps.** Branding (logo, favicon, colours, background, font pair, button shape and light/dark mode) is part of the published site version. The booking app reads it from that same version, so one publish updates the website and the booking app together, and a rollback restores both (FR-TA-022a, FR-BA-045). A booking-only tenant (FR-TA-006) publishes branding for its booking app the same way.
- **Tenant Admin keeps its own background.** Tenant Admin uses the owner's colour on buttons and navigation (DESIGN.md) but not the owner's background colour, so the screens staff work in stay plain and readable.

Affects: 04 SRS (FR-TA-022, FR-TA-022a, FR-BA-045), 05 stories (US-2.2, US-2.9), 08 §9, 09 data model (Site branding), DESIGN.md, 13 (R38).

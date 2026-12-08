# C24. Public sites show the Usage plan without its units (added 2026-12-08, v0.7)

> Cowos requirements change record · added 2026-12-08, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-08):** for the Usage plan, the marketing site and other public sites should not show how the usage price is worked out: no unit measurements.

**What the pack now says (decided 2026-12-08, D21):**
- **The Cowos pricing page (`cowos.scrimpifysoftware.com`) and every other public page** (marketing pages, help centre, sign-up) describe a Usage plan in plain words only: its name, its description from the plan catalogue and, if SSPL enters one, a typical monthly figure such as "most small spaces pay ₹X to ₹Y a month" [proposed]. They never show request units, storage units, meter definitions or slab tables (FR-MW-013).
- **Fixed fee plans** show their fee and what is included in plain words, for example "includes 1,000 WhatsApp messages a month".
- **Units stay visible where a bill is checked.** A tenant on a Usage plan still sees the units per meter and the slab breakdown on its own server invoice and, from Phase 2, on its Billing page in Tenant Admin (FR-TA-175). Super Admin shows everything. This keeps the brief's "transparent cost breakdown" for the tenant who pays.
- The commission savings calculator stays on the pricing page.

This replaces "the pricing page shows the rate card in force, with one slab table per meter" (FR-MW-013, Pricing Rule #4).

Affects: 03 BRD §7, 04 SRS (FR-MW-003, FR-MW-013), design doc Pricing Rule #4 and design decision 28A, 13 (D21, OQ56).

# C19. Launch offer: Cowos gives the first 3 to 5 tenants a free period through offer codes (added 2026-11-11, v0.5)

> Cowos requirements change record · added 2026-11-11, v0.5 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-11-11):** for the first three or five tenants Cowos is free; Cowos gives them promo codes.

**What the pack now says:** SSPL creates offer codes in the Super Admin (discount %, months, number of tenants, last date to redeem) and a tenant enters one on the Billing page after signing in; there is no code field on the public sign-up form (FR-SA-059, FR-TA-183; eng review 6). A 100% code makes the server invoices ₹0 for the covered months. These tenants use the same sign-up, plans and tenant states as everyone else, so the pilot machinery removed in v0.3 does not come back.

This changes the v0.3 statement "no free pilot programme": there is still no separate pilot programme, but SSPL can now waive its charges for chosen tenants with a code. It does not change "0% commission" (C1) or the tenant's own promo codes for its customers (FR-TA-150). The free duration is set on each code (decided 2026-11-11). Decided in CEO review 4: a tenant on a 100% code needs no payment method until the free period ends, and a code can carry a monthly message credit so the offer is free for messages too. The number of tenants and the credit amount are values SSPL enters on the code (13 OQ48).

Affects: 04 SRS (FR-SA-059, FR-TA-183), 05 stories (US-10.9), 09 data model, 13 (OQ48), 14 build plan weeks 17–18.

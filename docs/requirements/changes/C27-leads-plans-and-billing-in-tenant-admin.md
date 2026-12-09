# C27. Leads, plans and billing in Tenant Admin move to Phase 2; SSPL bills tenants from Super Admin at launch (added 2026-12-08, v0.7)

> Cowos requirements change record · added 2026-12-08, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-08):** in the Tenant Admin, the leads and the plan and billing features should be in Phase 2.

**What the pack now says (decided 2026-12-08, D22):**
- **Moved to Phase 2 in Tenant Admin:** the leads pipeline and lead conversion (FR-TA-112, FR-TA-113, the "new leads" dashboard tile, lead conversion reports), the Billing page (FR-TA-175), payment methods (FR-TA-176), the self-serve wallet page and top-up (FR-TA-180), the usage alert setting (FR-TA-181), plan choice and switch (FR-TA-182) and offer code entry (FR-TA-183).
- **Enquiries at launch [proposed].** Without the pipeline, a website contact form, an Enquire product or a tour request is sent to the Owner by email and WhatsApp (platform message, not charged) and kept as a read-only list "Enquiries" in Tenant Admin (FR-TA-184), so nothing is lost. Phase 2 turns these into leads (13 OQ58).
- **Billing still runs at launch, operated by SSPL in Super Admin (FR-SA-060).** Metering, the rate card and plan catalogue, monthly rating, server invoices, the notification wallet and dunning stay launch scope. What changes is who acts: SSPL, not the Owner, chooses or switches the tenant's plan (from the 1st of the next month), activates the tenant at the end of its trial, records how it pays, attaches offer codes (FR-SA-059) and tops up the wallet when the tenant pays.
- **The Owner still gets every bill and pays online.** Invoices, payment links, wallet low-balance notices and dunning reminders go to the Owner by email and WhatsApp, each with a Razorpay payment link. These are platform messages, never charged to the tenant's wallet, so they still reach an Owner whose wallet is empty. A paid wallet top-up link credits the wallet automatically [proposed]. Tenant Admin shows only a status banner when something needs action (trial ending, wallet low, invoice past due), with the payment link and "Contact Cowos" (FR-TA-184).
- **Tenant states don't change.** At launch the move from Trial or TrialEnded to Active is made by SSPL in Super Admin when the tenant has agreed a plan (FR-PL-062). Phase 2 returns these actions to the Owner, with the same rules.

Affects: 03 BRD §7, 04 SRS (FR-TA-112, FR-TA-113, FR-TA-173, FR-TA-174, FR-TA-175, FR-TA-176, FR-TA-180 to FR-TA-184, FR-SA-060, FR-PL-062), 05 stories (E9, lead and billing stories), 06 flows, 12 release plan, 14 build plan, BACKLOG, 13 (D22, OQ58, OQ59).

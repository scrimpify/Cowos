# F01 · Marketing website (cowos.scrimpifysoftware.com)

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

The Cowos marketing site: pages, pricing, sign-up entry, demo requests and help.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Marketing site (was 04 §2)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-MW-001 | The site shall present product pages: home, features (website builder, booking app, payments, invoices, CRM), pricing, demo sites, about SSPL, contact, legal (terms, privacy, DPA, refund policy). | M | P1 |
| FR-MW-002 | **Changed v0.7 (00 §C23, §C24):** the plans listed are the plan catalogue's, not a fixed pair, and a Usage plan is shown in plain words only. The pricing page shall open with the 0% commission headline, one supporting line and one primary button "Start free trial". Then one plain list of the plans whose visibility is Public and status is Active (FR-SA-020a), in their display order, each as a row, not a card. A Fixed fee plan shows its name, its fee and what is included in plain words, for example "₹<fee>/month · unlimited website and booking-app traffic · includes <n> WhatsApp, <n> SMS, <n> emails a month"; the word "unlimited" never stands alone. A Usage-type plan is shown only while `usage_plan_enabled` is on (FR-SA-041a) and as FR-MW-003 says. What every plan includes (website, booking app, seat maps, hosting, SSL, backups, updates) follows the list. The v0.6 comparison table of sample space profiles with computed Usage totals is not shown (D1, D20, D21, 28A, Pricing Rules #2, #12; Design Review 3: DR3-9A). | M | P1 |
| FR-MW-003 | **Changed v0.7 (00 §C24, 13 D21):** replaces "the pricing page shows the rate card in force, with one slab table per meter". The pricing page and every other public page (marketing pages, help centre, sign-up) shall describe a Usage-type plan in plain words only: its name, its description from the plan catalogue (FR-SA-020a) and, if SSPL enters one, a typical monthly figure such as "most small spaces pay ₹X to ₹Y a month" [proposed] (13 OQ56). They never show request units, storage units, meter definitions, slab tables or per-unit prices. Fixed fee plans show their fee and what is included in plain words (FR-MW-002). Units and slab breakdowns are shown only where a bill is checked: on the tenant's own server invoice, on its Billing page from Phase 2 (FR-TA-175) and in Super Admin. | M | P1 |
| FR-MW-004 | The pricing page shall include a commission savings calculator with editable inputs (bookings/month, average booking value, aggregator commission %). It serves tenant recruitment at launch (CEO review). | S | P1 |
| FR-MW-005 | The site shall offer sign-up with name, work email, mobile number, business name, city, slug (FR-MW-012), and a password or Google sign-in; email and mobile are verified by OTP before the trial starts (trial days, trial booking count and grace days set in Super Admin, default 14 trial days, FR-SA-042; D26, 00 §C32). Sign-up creates the tenant in Trial (FR-PL-062), adds an edge_sync row (FR-PL-010) and opens the onboarding wizard (FR-TA-001) (Pricing Rules #7, #9). **Changed v0.7 (00 §C37):** sign-up asks only for the account, in three steps: (1) Google, or a work email verified by a 6-digit code; (2) full name and a password (none with Google); (3) mobile with country code, verified by a code by SMS or WhatsApp. Codes last 10 minutes, allow 5 wrong tries and can be resent after 30 seconds. Business name, city and slug are asked in the setup wizard (FR-TA-001), not here. Verifying the mobile creates the tenant in Trial and opens the wizard. | M | P1 |
| FR-MW-006 | The site shall capture referral codes (`?ref=`) and UTM parameters, persist them for 30 days in a first-party cookie, and attach them to the tenant at sign-up (Pricing Rule #9). | M | P1 |
| FR-MW-007 | The site shall link to one live demo tenant site per launched theme (5 at launch, FR-TA-020), with sample inventory and test-mode payments (CEO-S3). | S | P1 |
| FR-MW-008 | The site shall provide a "Book a demo" request form (name, phone, email, space, city, message, and an optional checkbox "We need dedicated hosting", v0.7 00 §C30). Protection as FR-TW-006: honeypot, 5 requests per IP per hour, invisible challenge. Validation: required fields, phone in +91 E.164, message up to 2,000 characters. Each request is saved to the Super Admin "Demo requests" list (FR-SA-057) before sales is notified through the email outbox with retry; a failed email leaves the request visible in Super Admin. A repeat from the same phone within 24 hours updates the existing request and sends one notification. The form shows a privacy notice with purpose, 12-month retention and grievance contact. Input is stored as plain text and rendered escaped. Success message: "We'll contact you within 2 working days" (CEO-A2). | M | P1 |
| FR-MW-009 | The site shall be pre-rendered for SEO, with structured data (Organization, SoftwareApplication, FAQPage) and a sitemap. | M | P1 |
| FR-MW-010 | The site shall host a help centre (searchable articles: DNS guides per registrar, Razorpay connection, GST setup, and "How to buy a domain" with steps for common Indian registrars and no prices, v0.7 00 §C30). | S | P1 |
| FR-MW-011 | The site shall host a blog / SEO landing pages ("coworking software India", city pages). | C | P2 |
| FR-MW-012 | The site shall show a domain availability check during sign-up for the platform subdomain slug, shown as `<slug>.sites.scrimpifysoftware.com`; slugs that clash with platform hosts are reserved (FR-SA-041, 00 §C31) (Pricing Rule #9). **Changed v0.7 (00 §C37):** the availability check is on the setup wizard's "Your web address" step (FR-TA-001), not on sign-up. | M | P1 |
| FR-MW-013 | **Changed v0.7 (00 §C30):** under the plans, one line "Need your own server and database? Talk to us" opens the Book a demo form with "We need dedicated hosting" ticked; no dedicated hosting price is shown. **Changed v0.7 (00 §C23, §C24):** the pricing page shall be rebuilt from the plan catalogue (FR-SA-020a) and the published rate card (FR-SA-020) when SSPL publishes a version, when a version takes effect on the 1st, when a plan's visibility, status or display order changes, and when `usage_plan_enabled` changes (FR-SA-041a). It lists only Public, Active plans, and no Usage-type plan while that flag is off. It never shows units, meter definitions or slab tables (FR-MW-003), any tenant's usage, the tenant count or SSPL's AWS bill. If a rebuild fails, the page keeps the last published content (Pricing Rule #4, 28A, D21). | M | P1 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E1 · Tenant sign-up and onboarding -->
**US-1.8 Learn about Cowos before signing up** (FR-MW-001, FR-MW-004, FR-MW-009) · **Draft, not approved**
As a coworking owner, I want clear pages and a savings calculator so that I can decide whether to try Cowos.
- **Given** I visit cowos.scrimpifysoftware.com, **when** I browse, **then** I can reach home, features, pricing, demo sites, about, contact and the terms, privacy, DPA and refund pages.
- **Given** I enter 100 bookings a month, ₹500 average and 25% commission, **when** the calculator updates, **then** it shows ₹12,500 a month paid in commission.
- **Given** a search engine fetches a page, **when** it reads the HTML, **then** content, structured data and the sitemap are there without running scripts.

<!-- E1 · Tenant sign-up and onboarding -->
**US-1.9 Try a demo site and read help** (FR-MW-007 S, FR-MW-010 S) · **Draft, not approved**
As a coworking owner, I want a live demo and help articles so that I can see it work and set it up myself.
- **Given** I open demo sites, **when** I pick a launch theme, **then** I can browse its sample inventory and book with a test payment.
- **Given** I search the help centre for "GoDaddy", **when** results show, **then** the DNS guide for GoDaddy is listed.
## Related

- Changes: [C23](../changes/C23-plans-trial-and-offers-are-configuration-and.md), [C24](../changes/C24-public-sites-show-the-usage-plan-without.md), [C29](../changes/C29-domains-two-choices-in-tenant-admin-and.md), [C30](../changes/C30-dedicated-hosting-for-a-tenant-that-asks.md), [C31](../changes/C31-all-urls-on-scrimpifysoftware-com.md)

# Requirements changes

Each change to the Cowos requirements has its own document here: what was asked, what the pack now says, and which requirements it adds or changes. This folder is where every new requirement starts.

## Rules

- **One change per file**, named `CNN-short-title.md` (two digits, so the files sort in order), using [template.md](template.md). The ID inside the file is written without the zero: `C31`.
- **A new requirement takes the next number** (C38 onwards). Add the file, add its row to the index below and to the table in [00-start-here.md §2](../00-start-here.md), and make the pack edits it lists (FRs in 04, stories in 05, flows in 06 and so on) in the same commit.
- **The heading ends with `(added YYYY-MM-DD, vX.Y)`.** `scripts/readme-status.mjs` reads it to list the latest changes in the README project status.
- **A decision the change needs** gets an ADR and a row in pack 13 §3 in the same commit ([ADR rules](../../adr/README.md)).
- **Don't rewrite a decided change to reverse it.** Write a new change that amends it and add a one-line "Amended by Cnn" note to the old one, as C5 has for C29.
- The detailed requirements live in the [feature documents](../features/README.md) (functional requirements, stories, flows) and in 07 (non-functional requirements), each with its ID. A change file says which IDs it touches; it does not copy them.

## Index

| ID | Change | Added |
|----|--------|-------|
| [C1](C01-pricing-a-fixed-plan-or-a-usage.md) | Pricing: a Fixed plan or a Usage plan (metered server usage and notifications in slabs) + 0% commission | decided, D1 |
| [C2](C02-hosting-one-ec2-per-tenant-shared-multi.md) | Hosting: one EC2 per tenant → shared multi-tenant platform on one app server (hybrid later) | decided, D2 |
| [C3](C03-tenant-websites-must-be-server-rendered-or.md) | Tenant websites must be server-rendered or pre-rendered, not a client-side SPA | original recommendation, pack v0.1 |
| [C4](C04-payments-razorpay-route-split-settlement-tenant-s.md) | Payments: Razorpay Route (split settlement) → tenant's own Razorpay account via OAuth | original recommendation, pack v0.1 |
| [C5](C05-domain-structure-fix-the-wildcard-certificate-trap.md) | Domain structure: fix the wildcard certificate trap and isolate tenant sites from the admin domain | original recommendation, pack v0.1 |
| [C6](C06-badge-powered-by-sspl-powered-by-cowos.md) | Badge: "Powered by SSPL" → "Powered by Cowos" | original recommendation, pack v0.1 |
| [C7](C07-booking-modes-not-everything-should-be-book.md) | Booking modes: not everything should be "Book and pay now" | original recommendation, pack v0.1 |
| [C8](C08-publishing-approvals-approve-the-tenant-once-not.md) | Publishing approvals: approve the tenant once, not every publish | original recommendation, pack v0.1 |
| [C9](C09-mobile-pwa-not-per-tenant-native-apps.md) | Mobile: PWA, not per-tenant native apps | original recommendation, pack v0.1 |
| [C10](C10-embedding-in-an-existing-website-subdomain-link.md) | Embedding in an existing website: subdomain link first, widget second, no raw iframes for checkout | original recommendation, pack v0.1 |
| [C11](C11-things-missing-from-the-brief-that-coworking.md) | Things missing from the brief that coworking tenants will ask for in week one | original recommendation, pack v0.1 |
| [C12](C12-things-in-the-brief-that-are-expensive.md) | Things in the brief that are expensive for the value, moved later | original recommendation, pack v0.1 |
| [C13](C13-seat-maps-owners-draw-their-space-customers.md) | Seat maps: owners draw their space, customers pick a seat like a movie ticket | decided, revision 2 |
| [C14](C14-conversational-assistants-chat-that-fills-the-form.md) | Conversational assistants: chat that fills the form, one per app | after launch; added 2026-11-11 |
| [C15](C15-layout-floors-an-uploaded-floor-plan-to.md) | Layout: floors, an uploaded floor plan to trace over, and prices by seat type | added 2026-11-11, v0.5 |
| [C16](C16-renewals-and-booking-ending-alerts.md) | Renewals and "booking ending" alerts | added 2026-11-11, v0.5 |
| [C17](C17-amenities-the-tenant-configures.md) | Amenities the tenant configures | added 2026-11-11, v0.5 |
| [C18](C18-validating-a-booking-at-the-desk-qr.md) | Validating a booking at the desk: QR or code, inside a check-in window | added 2026-11-11, v0.5 |
| [C19](C19-launch-offer-cowos-gives-the-first-3.md) | Launch offer: Cowos gives the first 3 to 5 tenants a free period through offer codes | added 2026-11-11, v0.5 |
| [C20](C20-change-any-part-of-the-brand-at.md) | Change any part of the brand at any time, on the website and the booking app | added 2026-12-07, v0.6 |
| [C21](C21-photos-of-each-seat-cabin-and-room.md) | Photos of each seat, cabin and room | added 2026-12-07, v0.6 |
| [C22](C22-five-structural-website-themes-for-different-kinds.md) | Five structural website themes for different kinds of coworking business, and one booking app for all | added 2026-12-07, v0.6 |
| [C23](C23-plans-trial-and-offers-are-configuration-and.md) | Plans, trial and offers are configuration, and the Usage plan is behind a feature flag | added 2026-12-08, v0.7 |
| [C24](C24-public-sites-show-the-usage-plan-without.md) | Public sites show the Usage plan without its units | added 2026-12-08, v0.7 |
| [C25](C25-promo-codes-for-a-particular-customer.md) | Promo codes for a particular customer | added 2026-12-08, v0.7 |
| [C26](C26-sspl-s-manual-verification-of-a-new.md) | SSPL's manual verification of a new tenant is behind a feature flag | added 2026-12-08, v0.7 |
| [C27](C27-leads-plans-and-billing-in-tenant-admin.md) | Leads, plans and billing in Tenant Admin move to Phase 2; SSPL bills tenants from Super Admin at launch | added 2026-12-08, v0.7 |
| [C28](C28-customers-check-themselves-in-by-scanning-a.md) | Customers check themselves in by scanning a QR at the door | added 2026-12-08, v0.7 |
| [C29](C29-domains-two-choices-in-tenant-admin-and.md) | Domains: two choices in Tenant Admin, and Cowos addresses on `cowos.in` | added 2026-12-08, v0.7 |
| [C30](C30-dedicated-hosting-for-a-tenant-that-asks.md) | Dedicated hosting for a tenant that asks for it, and tenants buy their own domains | added 2026-12-08, v0.7 |
| [C31](C31-all-urls-on-scrimpifysoftware-com.md) | All URLs on `scrimpifysoftware.com`, booking and admin as subdomains, a public API host, test and prod | added 2026-12-08, v0.7 |
| [C32](C32-the-trial-ends-at-a-booking-or-day-milestone.md) | The trial is the full product until a booking or day milestone, then a grace period | added 2026-12-08, v0.7 |
| [C33](C33-walk-ins-verify-the-phone-with-an-otp.md) | Walk-ins verify their phone with an OTP | added 2026-12-17, v0.7 |
| [C34](C34-desks-and-a-cabin-or-room-in-one-booking.md) | Desks and a cabin or room in one booking | added 2026-12-17, v0.7 |
| [C35](C35-check-in-always-needs-the-code-or-qr.md) | Check-in always needs the code or the QR | added 2026-12-17, v0.7 |
| [C36](C36-the-booking-app-as-redesigned-in-the-prototype.md) | The booking app as redesigned in the prototype | added 2026-12-17, v0.7 |
| [C37](C37-shorter-owner-sign-up-and-a-4-step-setup-wizard.md) | Shorter owner sign-up and a 4-step setup wizard | added 2026-12-17, v0.7 |
| [C38](C38-a-shorter-booking-path-like-cinema-apps.md) | A shorter booking path, like cinema and coworking apps [withdrawn 2026-12-17] | added 2026-12-17, v0.7 |
| [C39](C39-ideas-from-wework-and-myhq.md) | Ideas from WeWork and myHQ: deadlines, refunds and arrival [proposed, OQ76] | added 2026-12-17, v0.7 |
| [C40](C40-day-pass-packs-and-meeting-room-guests.md) | Day-pass packs and meeting-room guests [proposed, OQ77] | added 2026-12-17, v0.7 |
| [C41](C41-a-payments-tab-and-the-tenants-own-razorpay-account.md) | A Payments tab, and the tenant's own Razorpay account [proposed, OQ78] | added 2026-12-17, v0.7 |

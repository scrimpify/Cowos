# 10 · API Module List

> Cowos requirements pack · v0.7 draft · Modules and key endpoints only; full OpenAPI specs come during design. Endpoints are P1 unless marked.

## 1. Conventions

| Area | Prefix | Tenant from | Auth |
|------|--------|-------------|------|
| Public (website + booking app) | `/api/v1/public/...` on the tenant's website or booking host | Host (`X-Cowos-Host` set by CloudFront) | Anonymous or customer token |
| Customer account | `/api/v1/me/...` on the booking host | Host | Customer token |
| Tenant admin | `/api/v1/admin/...` on `admin.cowos.scrimpifysoftware.com` | Token claim (`tid`) | Tenant user session (BFF cookie) |
| Platform (Super Admin) | `/api/v1/platform/...` on `ops.cowos.scrimpifysoftware.com` | Explicit `{tenantId}` in path | SSPL SSO session |
| Marketing site (`cowos.scrimpifysoftware.com`) | `/api/v1/marketing/...` | n/a (platform data, no tenant) | Anonymous, rate-limited |
| Public API (mobile apps, partners) | `api.cowos.scrimpifysoftware.com/v1/...` | Token claim | Bearer token only; no cookies (00 §C31) |
| Webhooks | `hooks.cowos.scrimpifysoftware.com/{provider}/...` | Resolved from provider account | Provider signature |
| Internal (renderer) | `/internal/...` | n/a | IAM / private network only |

- Web apps call `/api` on their own host (same origin: no CORS, host-only `__Host-` cookies). Test hosts take a `test.` prefix (`test.api.cowos…`, `test.hooks.cowos…`) (00 §C31, 08 §6).
- JSON, camelCase; errors as RFC 9457 problem details; cursor pagination (`?cursor=&limit=`).
- `Idempotency-Key` header required on POSTs that create holds, bookings, payments, refunds, invoices, sign-ups and wallet top-ups, including the SSPL billing operations in Super Admin (FR-SA-060).
- Commercial values (plans, prices, trial and billing settings, flags) are read from configuration at run time; no endpoint hard-codes one (NFR-CFG-01). Feature flags are evaluated on the server (FR-PL-061).
- Optimistic concurrency with `If-Match` / ETag on drafts and configuration resources, including draft rate card versions.
- Tenant state guard: Removed in v0.3. Trial, PastDue, Restricted and Suspended are all in use from launch (Pricing Rules #7, #8).
- Publishing while Suspended returns 409 with "Your site is suspended. Contact SSPL support." and the reason (CEO-A1).
- Every request runs in one explicit transaction that sets the tenant first (08 §5.2, R3).

## 2. Modules and key endpoints

### 2.1 Identity & Auth

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/v1/auth/tenant/signup` | Create tenant in Trial + Owner (marketing sign-up); the Owner accepts the ToS and DPA (FR-MW-005, Pricing Rules #7, #9) |
| GET | `/api/v1/auth/invitations/{token}` | Check a staff invitation; expired or used → 410 (FR-TA-172) |
| POST | `/api/v1/auth/invitations/{token}/accept` | Accept: phone OTP, set password and MFA. Single use |
| POST | `/api/v1/auth/otp/send` · `/verify` | Email/phone OTP (invite acceptance, sign-up, customer login) |
| POST | `/api/v1/auth/tenant/login` · `/logout` · `/refresh` | Tenant user session (BFF) |
| POST | `/api/v1/auth/tenant/mfa/setup` · `/mfa/verify` | TOTP |
| POST | `/api/v1/auth/password/forgot` · `/reset` | |
| POST | `/api/v1/public/auth/otp/send` · `/verify` | Customer login on tenant host |
| GET | `/api/v1/auth/platform/login` | SSO redirect for SSPL staff |

### 2.2 Tenancy & Onboarding

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/v1/public/slugs/{slug}/availability` | Slug check (FR-MW-012) |
| GET/PUT | `/api/v1/admin/tenant` | Business details (GSTIN format/checksum and PAN derivation) |
| POST | `/api/v1/admin/tenant/gstin/verify` | GSTIN legal-name lookup (CEO-S2) |
| GET | `/api/v1/admin/onboarding` | Owner "left to do" checklist status (FR-TA-002): Razorpay KYC/OAuth, GSTIN/PAN, DNS, ToS, DPA; each item re-checked on load |
| GET | `/api/v1/admin/onboarding/handoff` | Removed in v0.3 (first-login handoff for pilots removed with the pre-handover setup grant, R19) |
| PUT | `/api/v1/admin/onboarding/steps/{step}` | Save wizard step (4A, CEO-S2) |
| GET | `/api/v1/admin/tenant/limits` | Removed in v0.2 (no plan limits, D1) |

### 2.3 Sites (builder, preview, publish)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/v1/admin/themes` | Available themes: every released theme with its business case and suggested font pairs, for every tenant (D1, FR-TA-020) |
| GET/PUT | `/api/v1/admin/site/branding` | Branding tokens, background colours included; saved to the draft, live on publish for the website and booking app (FR-TA-022a) |
| PUT | `/api/v1/admin/site/theme` | Switch theme |
| GET/PUT | `/api/v1/admin/site/draft` | Draft content (ETag) |
| PATCH | `/api/v1/admin/site/draft/sections/{sectionId}` | Edit one section |
| CRUD | `/api/v1/admin/site/pages` | Custom pages |
| POST | `/api/v1/admin/site/preview-links` | Shareable preview token |
| POST | `/api/v1/admin/site/publish/checks` | Run pre-publish checks |
| POST | `/api/v1/admin/site/publish` | Publish. The first publish goes to SSPL's review queue when `manual_verification_required` is on, when SSPL set a manual-review override for the tenant [proposed], or when an automated check failed or couldn't run; otherwise it goes live once all business details are in (FR-SA-010, FR-SA-010a, D23). The response says which route was taken and why. 409 while Suspended (CEO-A1) |
| GET | `/api/v1/admin/site/versions` | History |
| POST | `/api/v1/admin/site/versions/{n}/restore` | Roll back; 409 while Suspended (CEO-A1) |
| POST | `/api/v1/admin/media/uploads` | Presigned upload |
| GET/PATCH/DELETE | `/api/v1/admin/media/{id}` | Alt text, delete |
| GET | `/internal/sites/{tenantId}/versions/{n}/render-input` | Renderer input |

### 2.4 Domains

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/v1/admin/domains` | List, including the Cowos addresses (`<slug>.sites…`, `<slug>.booking…`) |
| POST | `/api/v1/admin/domains` | Add own domain: the website host `www.<domain>` and the booking host `booking.<domain>`, or `booking.<domain>` alone for a booking-only tenant (00 §C31) |
| GET | `/api/v1/admin/domains/{id}/instructions` | Provider-specific DNS records |
| POST | `/api/v1/admin/domains/{id}/check` | Check DNS now |
| DELETE | `/api/v1/admin/domains/{id}` | Remove |

### 2.5 Inventory

| Method | Endpoint | Purpose |
|--------|----------|---------|
| CRUD | `/api/v1/admin/locations` | Locations |
| PUT | `/api/v1/admin/locations/{id}/hours` | Operating hours |
| CRUD | `/api/v1/admin/locations/{id}/holidays` | Holidays |
| CRUD | `/api/v1/admin/products` | Products (type, mode, rules) |
| CRUD | `/api/v1/admin/products/{id}/units` · POST `.../units:bulk` | Units |
| PUT | `/api/v1/admin/products/{id}/prices` | Price rules |
| CRUD | `/api/v1/admin/products/{id}/addons` | Add-ons |
| CRUD | `/api/v1/admin/products/{id}/availability-rules` · `/maintenance-blocks` | Availability |
| CRUD | `/api/v1/admin/locations/{id}/seat-maps` | Seat maps per location: name, size, order; at most 10 per location (FR-TA-068, FR-TA-068d) |
| GET/PUT | `/api/v1/admin/seat-maps/{id}/draft` | Read or save the draft: grid size, non-unit cells, seat and block placements with labels, tags, status, photos (FR-TA-068m) and product or unit links; optional `template` on first save (FR-TA-068 to 068b) |
| POST | `/api/v1/admin/seat-maps/{id}/publish` | Validate and publish the draft (FR-TA-068c); returns 409 with the blocking bookings when a seat or block with future bookings would be removed or reassigned |
| GET | `/api/v1/admin/seat-maps/{id}/occupancy?date=` | Today on the map: per seat and block, free, booked, checked in or out of service, with booking references (FR-TA-068e) |
| PUT | `/api/v1/admin/units/{id}/photos` | Set the photos of a unit that is not on a map (media asset ids, alt text, order; at most 5), live on save. Units on a map change photos through the map draft (FR-TA-068m) |
| POST | `/api/v1/admin/bookings/{id}/move-seat` | Move a booking to another free seat or unit of the same product for the same time; notifies the customer (FR-TA-068e) |
| CRUD | `/api/v1/admin/tour-slot-rules` | Tour availability |
| CRUD | `/api/v1/admin/policies/cancellation` | Cancellation policies |
| CRUD | `/api/v1/admin/policies/documents` | Privacy/terms/house rules |

### 2.6 Public catalog & availability (booking app, website)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/v1/public/site-config` | Branding tokens, locations, products summary, policies, contacts |
| GET | `/api/v1/public/products?locationId=` | Catalog |
| GET | `/api/v1/public/products/{slug}` | Product detail |
| GET | `/api/v1/public/products/{id}/availability?from=&to=&quantity=&duration=` | Start times for a chosen duration, merged across units unless a unit is chosen (1A) / day capacity / monthly availability |
| GET | `/api/v1/public/seat-maps/{id}/availability?productId=&start=&end=` | Live seat map for the chosen time: layout plus each seat's or block's state (free, booked, out of service), label, tags and a has-photos flag; no customer data. Cached for a few seconds per map and time (FR-BA-013, NFR-PERF-07) |
| GET | `/api/v1/public/units/{id}/photos` | Photos of one published seat, cabin or room (responsive variant URLs, alt text), or its seat type's photo when it has none; cacheable (FR-BA-013b) |
| POST | `/api/v1/public/quotes` | Price breakdown for a selection (coupon, add-ons, GST) |
| GET | `/api/v1/public/tours/availability?locationId=&date=` | Tour slots |
| POST | `/api/v1/public/enquiries` | Contact form, Enquire product or tour request (was `/public/leads`). At launch saves an Enquiry and sends it to the Owner by email and WhatsApp (platform messages, not charged) [proposed]; from Phase 2 it creates a lead (FR-TA-184, D22, 13 OQ58) |

### 2.7 Booking

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/v1/public/bookings/holds` | Create hold (Instant) + payment order, after phone OTP (customer token required); re-quotes the price and returns any difference before Razorpay opens; if the slot was taken, returns the next free times (2A). Optional `seatIds` (picked seats or units, one per quantity); without them a free seat is assigned when the product's seat_choice is not Off. If a picked seat was taken, returns 409 with the refreshed seat states (Pricing Rule #13) |
| GET | `/api/v1/me/checkout/{bookingRef}/status` | Resumable checkout state for UPI return or reload; requires the customer's session, another customer gets 404 (9A, R16) |
| GET | `/api/v1/public/passes/{token}` | Desk pass: opaque purpose-bound token; returns first name + last initial, date/time, room, logo and a short-lived check-in code; expired, revoked, wrong-tenant or wrong-purpose → not found (17A, R10) |
| DELETE | `/api/v1/public/bookings/holds/{id}` | Release hold |
| POST | `/api/v1/public/bookings/requests` | Request to Book |
| GET | `/api/v1/me/bookings` · `/me/bookings/{id}` | Customer bookings |
| POST | `/api/v1/me/bookings/{id}/cancel-preview` · `/cancel` | Refund preview, cancel |
| POST | `/api/v1/me/bookings/{id}/reschedule-preview` · `/reschedule` | Reschedule |
| GET | `/api/v1/admin/bookings?from=&to=&status=&productId=` | Calendar/list |
| GET | `/api/v1/admin/bookings/today` | Front desk view |
| POST | `/api/v1/admin/bookings` | Staff-created booking |
| POST | `/api/v1/admin/bookings/{id}/approve` · `/decline` | Requests |
| POST | `/api/v1/admin/bookings/{id}/cancel` | Cancel (with optional override) |
| POST | `/api/v1/admin/bookings/{id}/reschedule` | |
| POST | `/api/v1/admin/bookings/{id}/check-in` · `/no-show` | Front desk |
| POST | `/api/v1/admin/check-ins/scan` | Validate the pass QR check-in code against the scanning tenant only (R10) |
| GET/PUT | `/api/v1/admin/locations/{id}/self-check-in` | Self check-in on or off and the door QR type; poster download; "Make a new poster" replaces the token (v0.7, FR-TA-096b) |
| POST | `/api/v1/admin/locations/{id}/door-screens` · DELETE `/door-screens/{id}` | Link or revoke a door screen device (FR-TA-096b) |
| GET | `/api/v1/door-screen/code` | Door screen only (device link): the current 30-second QR code for its location; no customer data (FR-TA-096b) |
| POST | `/api/v1/admin/check-ins/{id}/undo` | Undo a self check-in with a reason; Owner or Manager; audited [proposed] |
| POST | `/api/v1/public/self-check-in` | Body: door code, and either the pass token or the signed-in session. Runs the FR-TA-096a checks against the door code's tenant and location; returns the result or the bookings to choose from; rate-limited (v0.7, FR-BA-048) |
| GET | `/api/v1/admin/bookings/{id}/timeline` | Event history |

### 2.8 Payments

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/v1/admin/payment-gateways` | Connections |
| GET | `/api/v1/admin/payment-gateways/razorpay/oauth/start` · `/callback` | Partner OAuth |
| POST | `/api/v1/admin/payment-gateways/razorpay/keys` | Fallback key entry |
| DELETE | `/api/v1/admin/payment-gateways/{id}` | Disconnect |
| POST | `/api/v1/public/payments/verify` | Client-side success verification |
| POST | `/api/v1/public/payment-links/{token}/order` | Pay an approved request / invoice |
| GET | `/api/v1/admin/payments` | Payments list |
| POST | `/api/v1/admin/payments/offline` | Record offline payment |
| POST | `/api/v1/admin/refunds` · GET `/admin/refunds` | Refunds |
| POST | `hooks.cowos…/razorpay/tenant` | Tenant-account events (payment, refund, order) |
| POST | `hooks.cowos…/razorpay/platform` | SSPL account events: server invoice payment links, UPI Autopay / e-mandate debits and wallet top-ups, including top-up links SSPL sends from Super Admin, which credit the wallet when paid [proposed] (Pricing Rules #5, #6, FR-SA-060) |

### 2.9 Invoicing

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET/PUT | `/api/v1/admin/invoice-settings` | Series, prefixes, footer, bank details |
| GET | `/api/v1/admin/invoices` · `/admin/invoices/{id}` | List/detail |
| GET | `/api/v1/admin/invoices/{id}/pdf` | Presigned PDF |
| POST | `/api/v1/admin/invoices/{id}/resend` | Email/WhatsApp again |
| POST | `/api/v1/admin/invoices/{id}/credit-notes` | Manual credit note |
| GET | `/api/v1/admin/exports/gstr1?period=` (P2) | GST export |
| GET | `/api/v1/me/invoices` · `/me/invoices/{id}/pdf` | Customer invoices |

### 2.10 CRM (customers, companies, leads, privacy)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| CRUD | `/api/v1/admin/customers` | Customers |
| POST | `/api/v1/admin/customers/import` | CSV import (async) |
| CRUD | `/api/v1/admin/companies` · `/companies/{id}/members` | Companies |
| GET | `/api/v1/admin/enquiries` · `/admin/enquiries/{id}` | Enquiries list, read-only (FR-TA-184) [proposed] |
| GET | `/api/v1/admin/customers/{id}/promo-codes` | Promo codes given to the customer and whether each was used (FR-TA-150a) |
| POST | `/api/v1/admin/customers/{id}/promo-codes/{couponId}/send` | Send a customer-specific code to the customer by WhatsApp, SMS or email; charged to the wallet like any other message (Pricing Rule #6) [proposed] |
| CRUD | `/api/v1/admin/leads` · POST `/leads/{id}/activities` · `/leads/{id}/convert` (P2) | Leads (D22) |
| CRUD | `/api/v1/admin/tours` (P2) | Tours, with the leads pipeline (D22) |
| GET/POST | `/api/v1/admin/data-requests` · `/data-requests/{id}/complete` | DPDP queue |
| GET/PUT | `/api/v1/me/profile` · `/me/consents` | Customer profile, consent |
| POST | `/api/v1/me/data-requests` | Access / erasure requests |
| CRUD | `/api/v1/me/company/members` (P2) | Company admin |

### 2.11 Memberships & Promotions

| Method | Endpoint | Purpose |
|--------|----------|---------|
| CRUD | `/api/v1/admin/coupons` | Coupons. Optional `customerIds` limits a code to named customers and forces it Private (FR-TA-150a, FR-TA-156) |
| POST | `/api/v1/public/coupons/validate` | Validate coupon in quote. A customer-specific code is valid only for a signed-in customer on its list; anyone else gets the same "This code isn't valid" reply as for an unknown code [proposed]. On a staff-created booking it is checked against the booking's customer (FR-TA-159) |
| CRUD | `/api/v1/admin/membership-plans` (P2) | Plans |
| CRUD | `/api/v1/admin/memberships` · POST `/memberships/{id}/credits/adjust` (P2) | Memberships, credits |
| GET | `/api/v1/me/memberships` (P2) | Customer membership + credits |

### 2.12 Notifications

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET/PUT | `/api/v1/admin/notification-settings` | Channel toggles per event |
| GET/PUT | `/api/v1/admin/notification-templates/{event}/{channel}` | Email customisation |
| GET | `/api/v1/admin/messages?bookingId=` | Delivery log |
| POST | `hooks.cowos…/sms/{provider}` · `/whatsapp/{provider}` · `/ses` | Delivery receipts, inbound STOP |

### 2.13 Staff, audit, support, reports

| Method | Endpoint | Purpose |
|--------|----------|---------|
| CRUD | `/api/v1/admin/staff` · POST `/staff/invitations` | Staff |
| POST | `/api/v1/admin/owner-transfer` | Ownership transfer |
| GET | `/api/v1/admin/audit-events` | Tenant audit log |
| GET/POST | `/api/v1/admin/support-grants` · `/support-grants/{id}/approve` · `/revoke` | Support access |
| GET | `/api/v1/admin/dashboard` | Dashboard KPIs |
| GET | `/api/v1/admin/reports/{report}?from=&to=` | Reports (P2 for most) |
| POST | `/api/v1/admin/exports` · GET `/admin/exports/{id}` | Full data export |

### 2.14 Platform billing (tenant side)

At launch SSPL operates billing from Super Admin (§2.15, FR-SA-060), and the Owner gets every bill, payment link and reminder by email and WhatsApp. Only the status endpoint is P1; the Owner's self-serve billing endpoints are Phase 2 (D22).

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/v1/admin/billing/status` | Launch status banner (FR-TA-184): whether something needs action (trial ending, wallet low, invoice past due), the matching Razorpay payment link, and "Contact Cowos". Nothing when no action is needed |
| GET | `/api/v1/admin/billing` (P2) | Billing page (5A): current plan and any scheduled switch, last month's cost on the other plan (Pricing Rule #12); Usage plan: month-to-date units per server meter with slab breakdown and estimate (updated daily, "as of"); Fixed plan: messages used against each allowance; last invoice and its status, next issue date (the 1st), payment method, "₹0 commission" line, wallet summary; trial end date during Trial. Never other tenants' usage (Pricing Rules #5, #7) |
| GET | `/api/v1/public/platform-plans` | Removed in v0.2 (no plans, D1) |
| GET/PUT/DELETE | `/api/v1/admin/billing/plan` (P2) | Read the current plan; offers only Public, Active plans, and Usage plans only while `usage_plan_enabled` is on (FR-SA-041a); PUT chooses a plan at activation or schedules a switch from the next 1st; DELETE cancels a scheduled switch. Owner only, audited (FR-TA-182, Pricing Rule #12) |
| PUT | `/api/v1/admin/billing/payment-method` (P2) | Payment link details or UPI Autopay / e-mandate (₹5,000 maximum, RBI pre-debit notice); adding one moves a Trial tenant to Active (Pricing Rules #5, #7) |
| GET | `/api/v1/admin/billing/invoices` · `/{id}` · `/{id}/pdf` (P2) | SSPL server invoices: the Fixed fee plan line, or one line per server meter with units and slab breakdown; GST, due date, status (Pricing Rules #5, #12) |
| GET | `/api/v1/admin/billing/wallet` (P2) | Wallet balance and transactions; month-to-date count and current slab per notification channel (Pricing Rule #6) |
| POST | `/api/v1/admin/billing/wallet/top-ups` (P2) | Wallet top-up through Razorpay on SSPL's account (Pricing Rule #6) |
| GET | `/api/v1/admin/billing/usage?month=` (P2) | Daily usage per meter for a month: the detail behind an invoice or the month to date (NFR-MTR-01, Pricing Rules #3, #5) |
| GET | `/api/v1/admin/billing/rate-card` (P2) | The rate card version in force: the plans offered to the tenant with their fees and allowances, and the slab table per meter. Units and slabs are shown here because this is where the tenant checks a bill (Pricing Rules #4, #12, D21) |
| POST | `/api/v1/admin/billing/offer-code` (P2) | Owner enters a Cowos offer code (FR-TA-183); 5 attempts per hour per tenant |

### 2.15 Platform (Super Admin)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/v1/platform/tenants?state=&q=` | Tenant list |
| GET | `/api/v1/platform/tenants/{id}` | Tenant detail |
| GET | `/api/v1/platform/reviews` · POST `/reviews/{id}/approve` · `/reject` · `/request-changes` | First-publish queue, with the reason each tenant is in it: flag on, tenant override, or a failed or unavailable automated check (FR-SA-010, FR-SA-010a, D23) |
| POST | `/api/v1/platform/tenants/{id}/suspend` · `/reinstate` · `/unpublish` | Enforcement (FR-SA-011, with reason, audited). Suspend and reinstate raise `TenantStateChanged`, which triggers the TenantStateCtaService render (CEO-A1). A repeat suspend is a no-op |
| POST | `/api/v1/platform/tenants/{id}/trial-extension` · `/credits` | Commercial actions: trial extension, server invoice credits (Pricing Rules #5, #7) |
| GET/PUT/DELETE | `/api/v1/platform/tenants/{id}/plan` | SSPL billing operations (FR-SA-060): read the tenant's plan; PUT chooses a plan at activation or schedules a switch from the 1st of the next month; DELETE cancels a scheduled switch. A Usage-type plan returns 409 while `usage_plan_enabled` is off. Audited and confirmed to the Owner by email (13 R42) |
| POST | `/api/v1/platform/tenants/{id}/activate` | Moves a Trial or TrialEnded tenant to Active once it has agreed a plan; opens its first TenantPlanPeriod (FR-SA-060, FR-PL-062). Audited, Owner told by email |
| PUT | `/api/v1/platform/tenants/{id}/billing-profile` | Record how the tenant pays: payment link, or UPI Autopay / e-mandate (₹5,000 maximum, RBI pre-debit notice) (FR-SA-060, Pricing Rule #5) |
| POST | `/api/v1/platform/tenants/{id}/wallet/top-up-links` · `/wallet/top-ups` | Send the Owner a Razorpay top-up payment link, which credits the wallet automatically when paid [proposed]; or record a top-up the tenant paid another way, with a reason (FR-SA-060, Pricing Rule #6) |
| POST/DELETE | `/api/v1/platform/tenants/{id}/offer-codes` · `/offer-codes/{redemptionId}` | Attach or remove an offer code on a tenant, with a reason (FR-SA-059, FR-SA-060) |
| GET/PUT/DELETE | `/api/v1/platform/tenants/{id}/feature-flags/{key}` | Per-tenant override of a flag that allows one, with a reason; for example require manual review for one tenant [proposed] (FR-SA-041a, D23). Audited |
| POST | `/api/v1/platform/tenants/{id}/support-grants` | Request access |
| POST | `/api/v1/platform/tenants/{id}/deletion` · `/deletion/{id}/approve` | Two-person deletion |
| POST | `/api/v1/platform/pilots` | Removed in v0.3 (Create pilot removed with the pilot programme; tenants sign up self-serve, Pricing Rule #9) |
| POST | `/api/v1/platform/pilots/{tenantId}/owner-invite` | Removed in v0.3 (no Owner invite by SSPL, Pricing Rule #9) |
| GET | `/api/v1/platform/demo-requests` · PATCH `/demo-requests/{id}` | Demo requests list and status (CEO-A2) |
| GET | `/api/v1/platform/scorecard?month=` · `/scorecard.csv` | Tenant scorecard: all live tenants per month and roll-up with the expansion gate (10 tenants at 10+ paid online bookings for 3 consecutive months), "as of" time; CSV export (CEO-A4, R20) |
| CRUD | `/api/v1/platform/plans` | Removed in v0.2 (no plans, D1). v0.7 brings plans back as the plan catalogue inside rate card versions (`/rate-cards/{id}/plans` below, D20) |
| GET | `/api/v1/platform/billing/cost-pools` · `/cost-pools/{month}` | Removed in v0.3 (no AWS-cost split; see `/platform/cost-view`, Pricing Rule #10) |
| GET | `/api/v1/platform/billing/server-invoices` · `/dunning` | Finance: server invoices with lines and slab breakdown, payment status, dunning (Pricing Rules #5, #8; FR-SA-023) |
| CRUD | `/api/v1/platform/themes` | Theme catalog |
| GET/PUT | `/api/v1/platform/settings` | Platform settings (FR-SA-041) and commercial settings (FR-SA-042): trial length, TrialEnded reminder days, Suspend day, invoice due period, dunning stage days, wallet floor, minimum top-up, each with its default. PUT is audited and applies to trials started and invoices issued after it [proposed] |
| GET · PUT | `/api/v1/platform/feature-flags` · `/feature-flags/{key}` | Platform-wide flags, including `usage_plan_enabled` and `manual_verification_required`. PUT sets the platform value, is audited and does not affect tenants already in the review queue [proposed]; turning `usage_plan_enabled` on or off rebuilds the pricing page (FR-SA-041a) |
| CRUD | `/api/v1/platform/offer-codes` | Cowos offer codes for tenants: discount %, what it covers, monthly message credit, months, number of tenants, last date, pause; optional limit to chosen plans [proposed] (FR-SA-059) |
| GET | `/api/v1/platform/metrics/health` | Health dashboard |
| GET | `/api/v1/platform/metrics/business` | Sign-ups, trials, conversions, churn, referrals (FR-SA-051, CEO-A4) |
| GET | `/api/v1/platform/metrics/cost-recovery` | Removed in v0.3 (replaced by `/platform/cost-view`, Pricing Rule #10) |
| GET | `/api/v1/platform/audit-events` | Global audit |
| GET/POST · PUT | `/api/v1/platform/rate-cards/{id}/plans` · `/rate-cards/{id}/plans/{planId}` | Plan catalogue in a Draft version (FR-SA-020a): name, description, type (Fixed fee or Usage), billing cycle (monthly; annual [proposed]), fee and per-channel allowance for a Fixed fee plan, visibility (Public, Hidden), display order, status (Draft, Active, Retired). A Published version's plans → 409 |
| GET/POST · PUT | `/api/v1/platform/rate-cards/{id}/add-ons` · `/rate-cards/{id}/add-ons/{addOnId}` | Dedicated hosting and custom domain add-ons in a Draft version (v0.7, FR-SA-020b) (P2) |
| GET/PUT | `/api/v1/platform/tenants/{id}/add-ons` | Assign or end a tenant's add-ons from a date, with a reason; audited (FR-SA-020b) (P2) |
| POST | `/api/v1/platform/tenants/{id}/cell-moves` · GET `/cell-moves/{moveId}` | Schedule and follow a move to or from a dedicated cell: provision, copy, check, switch (FR-SA-054) (P2) |
| GET/POST | `/api/v1/platform/rate-cards` · GET/PUT `/rate-cards/{id}` · POST `/rate-cards/{id}/publish` | Rate card versions (Super Admin edits; Finance views): the plans of the catalogue with their fees and allowances, slab table per meter, `effective_from` the 1st of a month. Only a Draft can be changed; PUT on a Published version → 409. Publish checks every meter has a complete, contiguous slab table and every Active Fixed fee plan has a fee and allowances, and rebuilds the pricing page (Pricing Rule #4, NFR-MTR-02) |
| GET | `/api/v1/platform/tenants/{id}/usage?month=` | A tenant's daily usage per meter (Super Admin, Finance) (NFR-MTR-01) |
| GET | `/api/v1/platform/billing/rating-runs` · POST `/rating-runs/{month}/retry` | Rating runs per month: status, tenants rated, invoices issued, failures; retry a failed run, which is idempotent (Pricing Rule #5, NFR-MTR-05) |
| GET | `/api/v1/platform/cost-view?month=` | SSPL cost view: production AWS cost (CUR 2.0) and messaging-provider cost next to billed server and notification revenue per month (Super Admin; Finance views). Not used for tenant bills (Pricing Rule #10) |

### 2.16 Internal / edge

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/internal/edge/routes/sync` | Removed in v0.2: no job or endpoint pushes to KeyValueStore; the EdgeSyncWorker job does (§2.18, R17) |
| POST | `/internal/renderer/jobs/{id}/complete` | Renderer callback; the API then runs the pointer switch with the state check and the `data_seq` rule (08 §8, CEO-A1, CEO-A3, R18) |
| GET | `/healthz` · `/readyz` | Health checks |

### 2.17 Marketing site (`cowos.scrimpifysoftware.com`)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/v1/marketing/demo-requests` | Book-a-demo form (FR-MW-008; optional `wantsDedicatedHosting`, v0.7): honeypot, 5 per IP per hour, invisible challenge; validates name, phone (+91 E.164), email, space, city, message ≤ 2,000 characters (400 with inline errors); saves the request before notifying sales through the email outbox; same phone within 24 h updates the existing request; DB unavailable → 503 and no email (CEO-A2) |
| POST · GET | `/api/v1/admin/dedicated-hosting-request` | Owner only (P2): send or read the tenant's dedicated hosting request; saved as a tagged demo request with the tenant linked (FR-TA-185) |
| GET | `/api/v1/marketing/plans` | Public, Active plans of the version in force, in display order, for the pricing page build and sign-up: name, description, type, billing cycle; for a Fixed fee plan the fee and what is included in plain words; for a Usage plan only the optional typical monthly figure [proposed]. Usage plans only while `usage_plan_enabled` is on. Never returns units, meter definitions, slab tables or slab prices (D21, FR-MW-013). Cacheable |

The pricing page shows the Public plans in plain words and the savings calculator, never units or slab tables (D21). It is rebuilt when a version is published, when a version takes effect on the 1st and when `usage_plan_enabled` changes (08 §12, Pricing Rule #4), not served live by an API call.

### 2.18 Worker jobs with no HTTP endpoint

| Job | Purpose |
|-----|---------|
| EdgeSyncWorker | Single consumer of the `edge_sync` outbox: reads each tenant's current DB pointer and state and writes them to CloudFront KeyValueStore with `UpdateKeys` and `IfMatch`, retrying on 409, batching tenants (08 §6, R17) |
| Request log metering | Daily per IST day: CloudFront standard logs from S3 → host to tenant → request usage in UsageDaily, excluding WAF-blocked, SSPL monitoring and `/api/*` requests (08 §4.1, NFR-MTR-03 to 05) |
| Storage snapshot | Daily: each tenant's stored media and files for storage units (08 §4.1) |
| Month-to-date estimate | Daily after metering: units, slab breakdown and estimate for Super Admin and, from Phase 2, the Billing page (Pricing Rule #5, D22) |
| Rating | 1st of each month (IST), after the last day's metering: previous month's server usage → slabs of the version in force (Usage plan) or the plan's fee (Fixed fee plan) → ServerInvoice + lines + GST → payment link or mandate debit, sent to the Owner by email and WhatsApp (08 §4.1, Pricing Rules #4, #5) |
| Pricing page rebuild | When a rate card version is published or takes effect, and when `usage_plan_enabled` changes: rebuilds the marketing pricing page from the Public plans in force, with no units or slabs (Pricing Rule #4, D21) |
| SSPL cost view load | Daily after the CUR 2.0 refresh: PlatformCostMonth for the cost view (Pricing Rule #10) |
| Server dunning | Daily 06:00 IST: reminders and automatic Restricted / Suspended moves (BRD §7.3, Pricing Rule #8) |

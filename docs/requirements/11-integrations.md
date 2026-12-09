# 11 · Integrations

> Cowos requirements pack · v0.7 draft · Every external provider sits behind an internal interface (`IPaymentGateway`, `ISmsSender`, `IWhatsAppSender`, `IEmailSender`, `IGstVerifier`, `IGeoService`) so it can be swapped without touching domain code.

## 1. Summary

| Integration | Purpose | Recommended provider (v1) | Alternatives | Phase |
|-------------|---------|---------------------------|--------------|:---:|
| Payment gateway (tenant bookings) | Customers pay tenants directly | Razorpay (Partner OAuth on the tenant's own account) | Cashfree, PhonePe PG (P2) | P1 |
| Payment gateway (SSPL billing) | Tenants pay SSPL's monthly server invoices and top up the notification wallet | Razorpay (SSPL account): Payment Links, optional UPI Autopay / e-mandate (D1, Pricing Rules #5, #6) | Cashfree payment links / mandates | P1 |
| CloudFront standard logs | Request-unit metering for tenant website and booking-app hosts | CloudFront standard logs from the tenant distribution to S3, read by the daily metering job (Pricing Rule #3) | — | P1 |
| AWS cost data | SSPL cost view only: actual AWS cost next to billed revenue. Not used to bill tenants | AWS Data Exports (CUR 2.0) from the production account to S3 (Pricing Rule #10) | — | P1 |
| Edge routing table | Host → tenant, live version, state at the edge | CloudFront KeyValueStore, written only by the EdgeSyncWorker (R17) | Caddy on-demand TLS edge if the spike fails (R5) | P1 |
| SMS | OTP, booking confirmations, reminders | DLT-compliant CPaaS (e.g. MSG91, Gupshup, Kaleyra) | Twilio (higher India cost) | P1 |
| WhatsApp | Confirmations, reminders, payment links, OTP | Meta WhatsApp Cloud API directly, or a BSP (Gupshup, Interakt, AiSensy) | — | P1 (platform number), P2 (tenant numbers) |
| Email | Transactional email | Amazon SES (ap-south-1) | Postmark, SendGrid | P1 |
| Maps | Address autocomplete, map pin, embed, directions | Google Maps Platform | Mappls (MapmyIndia), OpenStreetMap + MapLibre | P1 |
| GSTIN verification | Validate tenant/customer GSTIN | Local format + checksum (P1); online legal-name lookup via a GST Suvidha Provider (GSP) or KYC API vendor (onboarding lookup, CEO-S2) | Manual check by reviewer | P1 |
| Calendar | Add booking to customer calendar | `.ics` + Google Calendar link | Google/Outlook API push (P3) | P1 / P3 |
| Analytics (tenant) | Tenant's own tracking | GA4, GTM, Meta Pixel by ID | — | P1 |
| Application logs | Structured logs from the API, worker and renderer | Seq (Datalust), self-hosted on the app server (D17) | CloudWatch Logs Insights over the archive | P1 |
| Error monitoring | Frontend + backend errors | Sentry | CloudWatch RUM | P1 |
| Help desk | Tenant support tickets | Freshdesk or Zoho Desk | Built-in simple tickets | P1 |
| Malware scan | Uploaded files | ClamAV in worker, or a managed S3 malware scanning service | — | P1 |
| E-invoicing (IRN) | Large tenants' B2B invoices | GSP integration | — | P3 |
| Accounting | Export / sync | Tally XML export, Zoho Books API | — | P3 |
| Google Business Profile | Local SEO | Guidance + link (no API in v1) | GBP API for hours/posts sync | P1 / P3 |
| Access control / Wi-Fi | Door access, captive portal | Partner integrations (vendor APIs) | — | P3 |

## 2. Payment gateway: Razorpay

### 2.1 Model (see 00 §C4)
- **Tenant bookings:** Cowos registers as a Razorpay Technology Partner. Tenants connect their own Razorpay account through OAuth. Cowos creates orders and refunds on the tenant's account with a scoped access token. Settlement goes to the tenant's bank. SSPL never holds funds and takes no commission.
- **Fallback:** tenant enters key ID + secret; encrypted with a dedicated KMS key.
- **Server invoices and wallet top-ups:** SSPL's own Razorpay account. SSPL charges no subscription, plan fee or commission, so Razorpay Subscriptions are not used for platform billing (D1). Each monthly ServerInvoice (issued on the 1st for the previous month, due in 10 days) is paid by a Razorpay payment link, or by an optional UPI Autopay or e-mandate (eNACH) the tenant sets up, with a ₹5,000 per-tenant maximum and the RBI pre-debit notice before each debit (Pricing Rule #5). Wallet top-ups are paid through Razorpay on the same account (Pricing Rule #6). At launch SSPL operates billing from Super Admin (D22, FR-SA-060): it activates the tenant once a plan is agreed and records how it pays. Every server invoice, wallet low-balance notice and dunning reminder goes to the Owner by email and WhatsApp with a Razorpay payment link, and SSPL can send a wallet top-up payment link from Super Admin. A paid top-up link credits the wallet automatically through the platform webhook [proposed]. From Phase 2 the Owner adds a payment method and tops up in Tenant Admin (Pricing Rule #7).

### 2.2 Flows used
| Flow | Razorpay feature |
|------|------------------|
| Instant booking | Orders API + Standard Checkout (modal) |
| Request-to-Book payment, staff "send payment link", membership renewals | Payment Links API (on tenant account) |
| Refunds | Refunds API (normal speed; instant refunds optional, at tenant's cost) |
| Reconciliation | Payments/Settlements fetch APIs |
| Server invoice payment and wallet top-up (SSPL account) | Payment Links API, including top-up links SSPL sends from Super Admin (FR-SA-060); UPI Autopay / e-mandate debits against a mandate the tenant set up (not Subscriptions) |
| Events | Webhooks: `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`, `refund.failed`, `payment_link.paid`, plus payment link and mandate events on the SSPL account |

### 2.3 Requirements and risks
- Start the Razorpay Partner application in sprint 0; OAuth access and webhook setup per connected account need partner approval and can take weeks. Razorpay Partner live is part of the production entry gate (Pricing Rule #1).
- Test runs Razorpay in test mode only; the E2E suite runs on test in test mode (R6).
- For server invoices, confirm at build time which Razorpay API carries UPI Autopay and e-mandate debits on the SSPL account, and how the pre-debit notice is sent (Pricing Rule #5).
- Webhooks for connected accounts: confirm in the spike whether partner-level webhooks cover connected accounts or each tenant account needs a webhook registered via API. Reconciliation jobs must cover gaps either way.
- Tenant KYC and activation happen at Razorpay. Tenants without an activated account can publish with Enquire / Request / offline-payment modes only.
- Test mode used for preview and demo sites; live mode required for Instant Book in production.
- Abstract behind `IPaymentGateway` with capabilities (`SupportsOAuth`, `SupportsPaymentLinks`, `SupportsInstantRefund`) so Cashfree/PhonePe can be added in Phase 2.

## 3. SMS (India)

- **TRAI DLT** registration is mandatory: SSPL registers as the principal entity, registers headers (sender IDs, e.g. `COWOSB`) and every template with variables (`{#var#}`). Unregistered content is blocked by operators.
- Templates (v1): OTP, booking confirmation, booking reminder, cancellation, refund, payment link, request approved/declined, tour confirmation. Tenant name is a variable.
- Use transactional/service-implicit category for booking messages; promotional SMS only with consent (P2 broadcasts).
- Delivery reports via webhook; the provider's cost per message is recorded and feeds the SSPL cost view only (Pricing Rule #10). The tenant pays the slab price: every SMS is debited from the tenant's wallet before sending at the slab price for its meter (OTP SMS or other SMS) and the tenant's month-to-date count. SMS notifications need the balance to stay at or above 0, otherwise they go by email; OTPs may take it down to the wallet floor (−₹500 by default, FR-SA-042) (Pricing Rules #3, #6, R4).
- DLT entity, header and template approvals are part of the production entry gate (Pricing Rule #1).
- Lead time: DLT entity + header + template approval typically takes days to a few weeks; do it in sprint 0.

## 4. WhatsApp

- **MVP:** one Cowos WhatsApp Business number (Meta-verified business: SSPL) sending utility and authentication templates with the tenant's name ("Your booking at *Acme Hub* is confirmed..."). Customer replies are routed to the tenant via email/admin notification with a "Reply on your WhatsApp" link to the tenant's own number.
- **Phase 2:** tenant-owned WhatsApp numbers via Embedded Signup (Meta Cloud API) or a BSP, so messages come from the tenant's number and the tenant can chat with customers.
- Pricing: Meta charges per delivered template message by category (marketing, utility, authentication) for India; utility templates sent inside an open customer service window may be free. Confirm current rates at build time; they are SSPL's cost, recorded per message for the cost view (Pricing Rule #10), and inform the WhatsApp slab prices SSPL sets in the rate card (Pricing Rule #4).
- Opt-in captured at booking ("Get updates on WhatsApp", default on for transactional updates where counsel agrees it's covered by the booking; marketing opt-in separate and unticked). Honour STOP.
- Fallback: WhatsApp failed/undelivered within 2 minutes → send SMS for critical events (confirmation, OTP).
- Each WhatsApp message is debited from the tenant's wallet at the WhatsApp slab price for the tenant's month-to-date count, with a floor of 0; at zero balance a WhatsApp notification goes by email (Pricing Rule #6, R4). A WhatsApp message followed by its SMS fallback counts once on each meter (Pricing Rule #3). The provider's cost per message is recorded for the cost view (Pricing Rule #10).
- WhatsApp approvals are part of the production entry gate (Pricing Rule #1).

## 5. Email: Amazon SES

- Sending domains `notify.cowos.scrimpifysoftware.com` (email to customers on a tenant's behalf: display name is the tenant, Reply-To the tenant's email) and `mail.cowos.scrimpifysoftware.com` (email to tenants from SSPL: sign-up, invoices, alerts), each with its own SPF, DKIM, DMARC (`p=quarantine` then `reject`) and custom MAIL FROM, so neither affects the other's reputation or the company mail on `scrimpifysoftware.com` (00 §C31). Test sends from `test.mail.cowos…` and `test.notify.cowos…` and never messages real customers.
- Configuration sets for bounce/complaint events → suppress addresses, show "email bouncing" on customer profiles.
- Request SES production access early (sandbox by default). SES production access is part of the production entry gate (Pricing Rule #1).
- Every email is a notification unit on the email meter, debited from the wallet at the email slab price; emails and OTPs continue down to the wallet floor (−₹500 by default, FR-SA-042) (Pricing Rules #3, #6). SES cost per message is recorded for the cost view (Pricing Rule #10).
- Templates rendered by the Notifications module (MJML or React Email compiled to HTML) with tenant branding; plain-text alternative always included.
- Phase 2: tenant custom sending domain (DKIM CNAMEs added during domain setup).

## 6. Google Maps Platform

| Use | API | Cost note |
|-----|-----|-----------|
| Address autocomplete in onboarding (FR-TA-004, CEO-S2) | Places API (Autocomplete + Place Details), session tokens | Per session; admin-only, low volume |
| Map pin placement in admin | Maps JavaScript API | Admin-only |
| Map on tenant website | **Maps Embed API** (iframe, no per-load charge) or a static map image that links to Google Maps | Use Embed/static to avoid per-load JS map costs across thousands of visitors |
| "Get directions" | Plain `https://www.google.com/maps/dir/?api=1&destination=lat,lng` link | Free |

- Restrict API keys by HTTP referrer and API; separate keys for admin and public.
- Load the map lazily (FR-TW-010).
- Alternative: Mappls for India-specific address accuracy if Google costs become material.

## 7. Calendar

| Phase | Capability |
|-------|------------|
| P1 | `.ics` attachment on confirmation and reschedule emails (with `METHOD:REQUEST`, stable `UID`, `SEQUENCE` increments on change, `METHOD:CANCEL` on cancellation); "Add to Google Calendar" and "Add to Outlook" links on confirmation page |
| P2 | Tenant staff calendar feed (read-only iCal URL per location/product) so staff can subscribe in Google/Outlook |
| P3 | One-way push of meeting-room bookings to the tenant's Google Workspace / Microsoft 365 resource calendars (OAuth per tenant, service account or Graph app). Two-way sync (external events block Cowos availability) only if tenants ask for it; requires watch channels/subscriptions and conflict rules |

## 8. GSTIN verification

- Format + checksum validation locally (free, instant).
- Online verification (legal name, status Active/Cancelled, state, registration type) through a GSP or KYC API vendor, called during onboarding (legal-name lookup, CEO-S2) and before the first publish; customer GSTINs verified on entry for B2B invoices (cached 30 days). With `manual_verification_required` off, a passed GSTIN or PAN check is one of the automated checks that let the first publish go live without an SSPL step (FR-SA-010a, D23).
- Fallback if the API is down: accept with "Unverified" flag; reviewer checks manually on the public GST portal. An Unverified result counts as a check that couldn't run, so the tenant goes to the manual review queue whatever the flag says (D23).

## 9. Analytics and marketing tags (tenant-owned)

- Tenants enter IDs only (GA4 measurement ID, GTM container ID, Meta Pixel ID). Cowos injects the official snippets after consent (FR-TW-011) and fires standard events from the booking app: `view_item`, `begin_checkout`, `purchase` (value, currency, booking reference; no personal data).
- Cowos's own product analytics (admin portal usage) via a privacy-respecting tool (e.g. PostHog self-hosted or Plausible), never on tenant public sites without disclosure.

## 10. Other integrations

| Integration | Notes |
|-------------|-------|
| Seq | Events in compact JSON (CLEF) over HTTP inside the app server's private network; personal data masked before sending; 30-day retention; UI through an AWS Systems Manager port forward only. Server setting `Cowos:Seq:ServerUrl` (renderer: `SEQ_URL`) |
| Sentry | Separate projects per app; tenant tag; PII scrubbing on |
| Help desk | Tenant identity passed via signed widget token; ticket links to tenant ID in Super Admin |
| Malware scanning | Scan before media becomes public; quarantine bucket for flagged files |
| E-invoicing (P3) | For tenants above the e-invoicing turnover threshold: generate IRN + signed QR via GSP before invoice issue; store IRN, ack number |
| Tally / Zoho Books (P3) | Tally: XML voucher export per period. Zoho Books: OAuth, push invoices and payments |
| Google Business Profile | P1: guidance and deep link to add the website and booking URL to the GBP listing ("Book" button link). P3: GBP API to sync hours and holidays |
| Access control (P3) | Webhook-based integration with door access vendors (generate PIN/QR at check-in), Wi-Fi vouchers |

## 11. AWS Data Exports (CUR 2.0)

- **Purpose:** the SSPL cost view in Super Admin only. It shows the production AWS account's actual monthly cost, net of AWS credits, with a service breakdown, plus messaging-provider cost (SMS, WhatsApp and SES cost recorded per message), next to billed server and notification revenue per month, so SSPL can set slab prices (Pricing Rule #10, goal G3). CUR is never used to bill a tenant; tenant bills come from metered usage and the rate card (Pricing Rules #3 to #6).
- **Setup:** a CUR 2.0 export from the production account only to an S3 bucket, refreshed daily, loaded into PlatformCostMonth. A month is shown as final once the CUR 2.0 column `bill_invoice_id` is populated; until then the view marks it provisional.
- **Access:** Super Admin; Finance views (02 §3.1). Never shown to tenants.
- **Tests:** loads from fixture exports cover a provisional and a final month, and credits netted from the cost.

## 11A. CloudFront standard logs (P1)

- **Purpose:** request-unit metering for tenant website and booking-app hosts (Pricing Rule #3).
- **Setup:** the tenant distribution writes CloudFront standard logs to a private S3 bucket in the production account. A daily metering job reads each IST day's logs once they have arrived, maps each request's host to its tenant, and writes request usage to UsageDaily (08 §4.1).
- **Counting rules:** requests blocked by WAF and SSPL's own health checks, synthetic checks and monitoring are excluded; page views (HTML document requests) and `/api/*` calls on tenant hosts are both counted from these logs, only with a 2xx or 304 status; each request is counted once (NFR-MTR-03, NFR-MTR-04, R21, R22).
- **Retention:** the daily usage rows are kept as the record behind each invoice (NFR-MTR-01). How long raw log files are kept is to be set with counsel, since logs hold visitor IP addresses (NFR-PRIV-07).
- **Tests:** log fixtures with blocked, monitoring, `/api/*`, unknown-host and late-arriving entries; a re-run for a day replaces its rows (NFR-MTR-05).

## 12. CloudFront KeyValueStore (P1)

- **Purpose:** the edge routing table (host → tenant, live version, state) read by the viewer-request CloudFront Function (08 §6). Depends on the sprint-0 spike passing (R5); otherwise the Caddy edge replaces it.
- **Single writer (R17):** only the EdgeSyncWorker writes KVS. Publish, rollback, data refresh, domain, state and tenant sign-up jobs add an `edge_sync` outbox row instead of calling KVS.
- **UpdateKeys with IfMatch:** `UpdateKeys` needs the whole store's current ETag in `IfMatch`, so concurrent writers get 409. The worker re-reads the ETag (`DescribeKeyValueStore`) and retries on 409, and batches many tenants into one `UpdateKeys` call within KVS batch limits.
- **Value written:** the tenant's current DB pointer and state, read at send time, so a retry can never write a stale value.
- **Tests:** KVS writes forced into the reverse of the DB commit order end with KVS equal to DB; a worker restart mid-batch resends current values; 409 handling retries with a fresh ETag.

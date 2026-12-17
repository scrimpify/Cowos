# F02 · Sign-up, onboarding and verification

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

Tenant sign-up, the onboarding wizard, business details, and SSPL's review of a new tenant (with the manual verification flag).

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Account, onboarding wizard (was 04 §3.1)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-001 | For a self-serve tenant, the first login shall start an onboarding wizard in this order: (1) Goal: full website + booking app, or booking app only; (2) Business details and GSTIN; (3) Location and hours; (4) Theme, previewed with the owner's logo, uploaded photos and demo spaces; (5) Branding; (6) Inventory (at least one product); (7) Policies; (8) Payments, with MFA set up inline; (9) Preview; (10) Your web address; (11) Publish (4A, Pricing Rule #9). **Changed v0.7 (00 §C30):** step 10 shows the two domain choices of FR-TA-050 with "Use a Cowos address" preselected; under "Use my own domain" a line says the Owner can buy a domain from a registrar (for example GoDaddy, Hostinger or BigRock) and enter it here at any time, with a link to the "How to buy a domain" help article (FR-MW-010). It shows no domain price, and it can be skipped. Every step's data stays editable afterwards in the matching settings screen. **Changed v0.7 (00 §C37):** the wizard has 4 steps, shown before the rest of the Tenant Admin until finished: (1) Your business: name and GSTIN (optional now); (2) Your space: city and roughly how many seats; (3) Your web address: the slug with its availability check and both addresses shown; (4) Review. The other steps above become the Home checklist (FR-TA-002). The "full website or booking app only" choice is the first question of the checklist's Website step (FR-TA-006, OQ74). | M | P1 |
| FR-TA-002 | The Tenant Admin home shall show a setup checklist of what remains before publishing, with links to Razorpay KYC and OAuth, GSTIN/PAN, DNS, ToS and DPA, and the optional item "Connect your own domain" (v0.7, 00 §C30), which is not required to publish and stays on the dashboard card after the first publish until a domain is live or the Owner dismisses it. Each item is re-checked on load: a Razorpay disconnect flips the item back to not done, and a timeout shows "Couldn't check". An Owner lands on the checklist before first publish and on the dashboard after it, where any leftovers become one card (31A). Each wizard step (FR-TA-001) auto-saves, shows completion status and allows skipping non-required steps. **Changed v0.7 (00 §C37):** the checklist is "Finish setting up" with 8 steps: Branch details, Workspaces, Cancellation rules, Seat map, Website (colours, theme, publish), GST number, Get paid (Razorpay KYC) and Go live (accept the terms). Each opens its own form in place, in any order, with "n of 8 done" and a progress bar; when all are done it reads "You are live" and can be hidden. | M | P1 |
| FR-TA-003 | The business details wizard step and settings shall validate GSTIN format and checksum and derive state and PAN from the GSTIN; the tenant can override the trade name. The wizard also fetches the legal name from the GST public search provider; this lookup is optional and the tenant can confirm or edit the result. | M | P1 |
| FR-TA-004 | The location step and location settings (FR-TA-060) shall use Google Places autocomplete to fill address and coordinates, show a draggable map pin, and accept directions/landmark text. | M | P1 |
| FR-TA-005 | The platform subdomain slug (3–30 chars, lowercase letters, digits, hyphens; reserved words blocked) shall be chosen by the Owner at sign-up (FR-MW-005, FR-MW-012) and shown in settings (Pricing Rule #9). **Changed v0.7 (00 §C37):** chosen in the setup wizard (FR-TA-001 step 3), not at sign-up. | M | P1 |
| FR-TA-006 | The portal shall show a "Booking app only" path that skips theme/website content steps and leads to the integration step (FR-EM) (4A). **Changed v0.7 (00 §C37, OQ74 answered 2026-12-17):** the choice is the first question of the Home checklist's Website step ("Do you need a website?": "A website and a booking app" or "Booking app only: I already have a website"). Booking app only renames the step "Booking app", hides the theme, and shows the colours, the booking app's address, a "Book now" button code to copy for the owner's site, and "Publish the booking app". The owner can switch either way at any time without losing anything. | M | P1 |
| FR-TA-007 | The Owner shall be able to enable MFA (TOTP) and shall be required to enable it before connecting a payment gateway or a custom domain. | M | P1 |
| FR-TA-008 | The portal shall offer demo inventory (sample hot desk, meeting room, cabin) labelled "Sample", each removable in one click, so preview isn't empty. Products carry an `is_sample` flag; pre-publish checks block publishing while any sample item remains (4A). | M | P1 |
| FR-TA-009 | Removed in v0.3 (pilot programme removed: no SSPL-created tenants, pre-handover setup grant or first-login handoff; Owners sign up self-serve, Pricing Rule #9). | – | – |

### Super Admin (was 04 §7)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-SA-010 | First-publish review queue: automated check results (GSTIN/PAN verification, phone/email verified, gateway connected, content scan flags), preview link, approve / reject with reason / request changes; SLA timer. **Changed v0.7 (00 §C26, 13 D23):** a first publish comes to the queue when `manual_verification_required` is on (FR-SA-041a), when SSPL requires manual review for the tenant [proposed], or, with the flag off, when an automated check fails or can't run, shown with the reason. D12 still applies: only the first publish is reviewed. | M | P1 |
| FR-SA-010a | **Added v0.7 (00 §C26, 13 D23).** Go live without manual review: when `manual_verification_required` is off and SSPL has not required review for the tenant, the first publish goes live at once with no SSPL step once the Owner has entered all the business details (legal name, GSTIN or PAN, address, contact) and the automated checks pass: GSTIN or PAN verification, phone and email verified, and the content scan. If any check fails or can't run (for example the GSTIN service is down), the tenant goes to the manual review queue (FR-SA-010) with the reason, whatever the flag says. The payment-gateway rule doesn't change: a tenant may publish while Razorpay KYC is pending, with online payment off until it completes (33A). Per-tenant override [proposed]: SSPL can require manual review for one tenant even when the flag is off. Turning the flag on or off is audited and does not affect tenants already waiting in the queue [proposed]. SSPL can always unpublish or suspend a live tenant (FR-SA-011). The flag's value at launch is set by the product owner; the pack assumes on (13 OQ57). | M | P1 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E1 · Tenant sign-up and onboarding -->
**US-1.1 Sign up and start a trial** (FR-MW-005, FR-MW-006, FR-MW-012, FR-PL-062) · Amended 2026-12-17 (C37) · **Draft, not approved**
As a coworking owner, I want to sign up in under 3 minutes so that I can try Cowos without a sales call.
- **Given** I am on the Cowos sign-up page with `?ref=workloft` in the URL, **when** I enter my work email and its code, my name and a password, and my mobile and its code, **then** a tenant in state `Trial` is created with a trial end date set by the trial length in Super Admin (14 days by default, FR-SA-042), referral `workloft` attached, and I land on the 4-step setup wizard. I am never asked for my business name, city or web address during sign-up.
- **Given** I am on the wizard's "Your web address" step and the slug `acme-hub` is already taken or reserved, **when** I type it, **then** I see "Not available" within 500 ms and 3 suggested alternatives.
- **Given** I don't verify my mobile OTP, **when** I try to continue, **then** I can't proceed and can resend the OTP after 30 seconds (max 5 per hour).
- **Given** I'm in Trial, **when** I open the Tenant Admin, **then** the status banner tells me my trial end date, that server usage isn't billed during the trial, that notifications need wallet balance from day one, and "Contact Cowos" to choose a plan (Pricing Rule #7, FR-TA-184; the Billing page is Phase 2, C27).

<!-- E1 · Tenant sign-up and onboarding -->
**US-1.2 Choose my goal** (FR-TA-001, FR-TA-006) · Amended 2026-12-17 (C37) · **Draft, not approved**
As a new tenant, I want to say whether I need a full website or only a booking app so that the wizard only asks what I need.
- **Given** I open the checklist's Website step for the first time, **when** I choose "Booking app only: I already have a website", **then** the step becomes "Booking app", the theme is hidden, and I get my booking app's address and a "Book now" button code to copy for my site before I publish.
- **Given** I chose booking-only, **when** I tap "I want a website too", **then** the theme returns and I can build the website, without losing my colours or anything else.

<!-- E1 · Tenant sign-up and onboarding -->
**US-1.3 Enter business details with GSTIN** (FR-TA-003)
As a tenant owner, I want my legal details filled from my GSTIN so that invoices are correct.
- **Given** I enter a GSTIN with a valid checksum, **when** I tab out of the field, **then** state and PAN are derived and shown for confirmation, and the legal name is fetched from the GST public search provider for me to confirm or edit.
- **Given** I enter a GSTIN with an invalid checksum, **when** I tab out, **then** I see "This GSTIN is not valid" and cannot save it.
- **Given** I have no GSTIN, **when** I tick "I'm not GST registered", **then** I'm asked for PAN and my invoices will be issued as bills of supply without tax lines.

<!-- E1 · Tenant sign-up and onboarding -->
**US-1.4 Resume onboarding later** (FR-TA-001, FR-TA-002) · Amended 2026-12-17 (C37) · **Draft, not approved**
As a busy owner, I want the wizard to save as I go so that I can finish later.
- **Given** I finished the setup wizard and the Branch details, Workspaces and Seat map steps, then closed the browser, **when** I log in again, **then** Home shows "Finish setting up · 3 of 8 done" with everything saved, and I can open any remaining step.
- **Given** my Razorpay connection was marked done, **when** it is disconnected and I open the home page, **then** the checklist item flips back to not done.

<!-- E1 · Tenant sign-up and onboarding -->
**US-1.5** Removed in v0.3 (pilot invite and "Review what we set up" handoff removed with the pilot programme; Owners sign up self-serve, US-1.1, Pricing Rule #9).

<!-- E1 · Tenant sign-up and onboarding -->
**US-1.7 Set my location and try with sample inventory** (FR-TA-004, FR-TA-008) · **Draft, not approved**
As a new owner, I want my address on a map and sample products so that my preview looks real from the start.
- **Given** I type my address, **when** I pick a suggestion, **then** the address and coordinates fill in, I can drag the pin and add landmark text.
- **Given** I add demo inventory, **when** I view my products, **then** each sample hot desk, meeting room and cabin is labelled "Sample" and can be removed in one click.
- **Given** a sample item remains, **when** I try to publish, **then** publishing is blocked and the sample items are listed.

<!-- E10 · Super Admin and support -->
**US-10.1 Review first publish** (FR-SA-010)
As an SSPL reviewer, I want automated checks and a preview in one place so that I can approve safely in minutes.
- **Given** a tenant submits a first publish, **when** I open the queue item, **then** I see GSTIN/PAN verification, phone/email verification, gateway connection, content scan flags, a preview link, and the SLA time left.
- **Given** the GSTIN is cancelled per the GST portal, **when** I review, **then** the check shows red and I can reject with a reason the tenant will see.

<!-- E10 · Super Admin and support -->
**US-10.17 Turn manual verification of new tenants on or off** (FR-SA-010, FR-SA-010a, FR-SA-041a) · Added v0.7 · **Draft, not approved**
As SSPL, I want to choose whether a person reviews each new tenant's first publish so that tenants can go live at once when the automated checks are enough.
- **Given** `manual_verification_required` is on (the value the pack assumes at launch, 13 OQ57), **when** a tenant publishes for the first time, **then** it goes to the review queue as in US-3.1 and US-10.1.
- **Given** the flag is off, **when** a tenant that has entered its legal name, GSTIN or PAN, address and contact publishes for the first time, and GSTIN or PAN verification, phone and email verification and the content scan all pass, **then** its site goes live with no SSPL step and the Owner gets the live link by email and WhatsApp.
- **Given** the flag is off, **when** any automated check fails or can't run (for example the GSTIN service is down), **then** the tenant goes to the manual review queue with the reason shown to the reviewer.
- **Given** the flag is off and Razorpay KYC is pending, **when** the tenant's checks pass, **then** it goes live with online payment off until KYC completes (33A).
- **Given** the flag is off, **when** I mark one tenant as "Manual review required" [proposed], **then** that tenant's first publish goes to the queue.
- **Given** tenants are waiting in the queue, **when** I turn the flag off, **then** they stay in the queue [proposed], and the change is audited with my name.
- **Given** a tenant went live without review, **when** I find a problem, **then** I can unpublish or suspend it (FR-SA-011, US-10.3).

## User flows

### Flow 1 · Owner sign-up → wizard → preview → publish

There is one path: the owner signs up self-serve on the Cowos marketing site (cowos.scrimpifysoftware.com), completes the onboarding wizard (Flow 1a), then runs the pre-publish checks, review and publish (Flow 1b). It is available from launch (Pricing Rule #9). The "Book a demo" form on the marketing site stays as a lead channel: requests go to Super Admin → Tenants → Demo requests, and SSPL follows up (CEO-A2). There is no plan picker or subscription checkout (D1, 28A). At launch the Owner has no plan or billing screens: SSPL agrees the plan with the Owner and activates the tenant in Super Admin (C27, FR-SA-060). Whether SSPL reviews the first publish depends on the `manual_verification_required` flag (C26).

### Flow 1a · Sign-up and onboarding wizard

```mermaid
flowchart TD
    A[Visitor on cowos.scrimpifysoftware.com<br/>ref code captured] --> B[Sign up: name, email, mobile,<br/>business, city, slug]
    B --> C{Email + mobile<br/>OTP verified?}
    C -- No --> B
    C -- Yes --> D[Tenant created: state = Trial<br/>trial length from Super Admin, 14 days by default<br/>edge_sync row added]
    D --> E{Goal?}
    E -- Full website + booking --> F[Business details + GSTIN]
    E -- Booking app only --> F2[Business details + GSTIN]
    F --> G[Location and hours]
    G --> I[Choose theme: previewed with<br/>own logo, photos, Sample spaces]
    I --> H[Branding: logo, colours, background,<br/>font pair, button shape, mode]
    H --> K
    F2 --> K[Inventory: products, units,<br/>prices, availability, add-ons<br/>Sample items removable in one click]
    K --> SM[Seat map: pick a template,<br/>paint desks, cabins, rooms,<br/>assign seats, publish map<br/>optional, can be done later]
    SM --> L[Policies: cancellation, refund,<br/>privacy, terms]
    L --> N[Payments: connect Razorpay<br/>MFA set up inline]
    N --> WA[Your web address: Cowos address preselected,<br/>or own domain with buy-from-a-registrar help<br/>optional, can be done later]
    WA --> P[To Flow 1b: pre-publish checks]
```

Key rules (sign-up and wizard):
- The wizard order follows 4A. Each step auto-saves; the home checklist shows what remains (FR-TA-002). Sample inventory is labelled "Sample"; pre-publish checks block publishing while any sample item remains (FR-TA-008).
- The owner does Razorpay KYC and OAuth, GSTIN/PAN, DNS changes, and accepts the ToS and DPA themselves. SSPL helps only through Owner-approved support grants (FR-SA-030, Pricing Rule #9).
- The seat map step (Pricing Rule #13, FR-TA-068) offers templates first and can be skipped; products without a map work as plain pools and unit lists. Painting desks and blocks creates the units, so owners who draw a map need not type units in the inventory step.
- Trial tenants can publish to the platform subdomain, marked `noindex`. In Trial nothing is billed and notifications need wallet balance from day one. A tenant becomes Active when a plan from the plan catalogue is chosen (Usage plans only when `usage_plan_enabled` is on, C23) and a payment method is recorded (Razorpay payment link details, or UPI Autopay / e-mandate up to ₹5,000); custom domains and indexing then unlock without waiting for the first arrears invoice (Pricing Rule #7, 28A). At launch SSPL does this in Super Admin once the Owner has agreed a plan (FR-SA-060); the Owner sees a status banner with "Contact Cowos" (FR-TA-184). From Phase 2 the Owner does it in the Tenant Admin (C27).
- If Razorpay KYC is pending, the owner can still publish with Book a tour, Request to Book and offline payment; Instant Book products show as "Request" until Razorpay is live (33A).
## Related

- Changes: [C23](../changes/C23-plans-trial-and-offers-are-configuration-and.md), [C26](../changes/C26-sspl-s-manual-verification-of-a-new.md), [C27](../changes/C27-leads-plans-and-billing-in-tenant-admin.md), [C30](../changes/C30-dedicated-hosting-for-a-tenant-that-asks.md)

# 05 · User Stories with Acceptance Criteria

> Cowos requirements pack · v0.7 draft · Story IDs `US-<epic>.<n>`; each story lists the FRs it covers. Stories without a phase mark are P1. A story marked "(Phase 2, v0.7 C27)" moved out of launch scope on 2026-12-08 (00 §C27, D22).

> **Since 2026-12-08 the requirements live in one document per feature area, in [features/](features/README.md).** This file keeps the shared rules and lists where each item went.
>
> **Draft, not approved** after a story title marks a story drafted on 2026-12-04 for a launch requirement that had no story, written on 2026-12-07 for a feature the owner requested in pack v0.6 (US-2.9, US-2.10, US-4.15, US-6.9), or written on 2026-12-08 for a change the owner requested in pack v0.7 (US-4.16, US-7.4, US-9.11, US-10.15 to US-10.20). It is not approved or reviewed, and text marked **[proposed]** is a detail the requirements don't state. Don't build a Draft story until the product owner approves it; then remove the tag and mark it Approved in [BACKLOG.md](../BACKLOG.md). The owner's open questions about the drafts are below the epic index.

## Epic index

| Epic | Name | Phase |
|------|------|:---:|
| E1 | Tenant sign-up and onboarding (self-serve) | P1 |
| E2 | Site builder and preview | P1 |
| E3 | Publishing, versions and domains | P1 |
| E4 | Inventory, pricing and policies | P1 |
| E5 | Payment gateway and invoicing | P1 |
| E6 | Customer instant booking | P1 |
| E7 | Requests, enquiries and tours | P1 / P2 (leads pipeline in Phase 2, C27) |
| E8 | Booking management and front desk | P1 |
| E9 | Plans, metered billing, wallet, dunning and suspension | P1 / P2 (Owner self-serve billing in Phase 2, C27) |
| E10 | Super Admin and support | P1 |
| E11 | Existing-website integration | P1 / P2 |
| E12 | Privacy and data rights | P1 |
| E13 | Memberships and credits | P2 |
| E14 | Conversational assistants with form prefill | After launch (13 OQ37) |

---

## Draft stories: questions for the product owner

| # | Question | Where |
|---|----------|-------|
| 1 | Is the optional convenience fee (FR-TA-071) approved? The handoff note says it was never explicitly approved. | US-4.13 |
| 2 | These stories were not in the build plan's story list, so their effort may not be in the week 23 estimate. Re-estimate, or accept the risk to the date? | All |
| 3 | Several cover "Should" requirements (marked S). Keep them in launch scope? | US-1.9, 2.7, 4.13, 5.7, 10.14 |
| 4 | The v0.7 drafts are not in the build plan yet, and the stories moved to Phase 2 leave it. Does v0.7 move the launch week (13 OQ59)? | US-4.16, 7.4, 9.11, 10.15 to 10.18 |
| 5 | Is a read-only Enquiries list, with email and WhatsApp to the Owner, enough without the leads pipeline at launch (13 OQ58)? | US-7.4 |

---

## E1 · Tenant sign-up and onboarding

Moved to the feature documents on 2026-12-08:

- US-1.1 Sign up and start a trial → [F02 · Sign-up, onboarding and verification](features/F02-sign-up-onboarding-and-verification.md)
- US-1.2 Choose my goal → [F02 · Sign-up, onboarding and verification](features/F02-sign-up-onboarding-and-verification.md)
- US-1.3 Enter business details with GSTIN → [F02 · Sign-up, onboarding and verification](features/F02-sign-up-onboarding-and-verification.md)
- US-1.4 Resume onboarding later → [F02 · Sign-up, onboarding and verification](features/F02-sign-up-onboarding-and-verification.md)
- US-1.5 Removed in v0.3 → [F02 · Sign-up, onboarding and verification](features/F02-sign-up-onboarding-and-verification.md)
- US-1.6 Invite my staff and give them a role → [F12 · Staff, reports, support and audit](features/F12-staff-reports-support-and-audit.md)
- US-1.7 Set my location and try with sample inventory → [F02 · Sign-up, onboarding and verification](features/F02-sign-up-onboarding-and-verification.md)
- US-1.8 Learn about Cowos before signing up → [F01 · Marketing website (cowos.scrimpifysoftware.com)](features/F01-marketing-website.md)
- US-1.9 Try a demo site and read help → [F01 · Marketing website (cowos.scrimpifysoftware.com)](features/F01-marketing-website.md)
- US-1.10 Choose my web address → [F04 · Publishing and domains](features/F04-publishing-and-domains.md)

---

## E2 · Site builder and preview

Moved to the feature documents on 2026-12-08:

- US-2.1 Pick and switch themes → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)
- US-2.2 Set brand colours safely → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)
- US-2.3 Edit sections → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)
- US-2.4 Preview on devices → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)
- US-2.9 Rebrand my site and booking app after going live → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)
- US-2.10 Choose a theme made for my kind of space → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)
- US-2.5 Edit a draft in the builder → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)
- US-2.6 Make a strong first screen → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)
- US-2.7 Add pages, search settings and analytics → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)
- US-2.8 Upload photos that load fast → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)

---

## E3 · Publishing, versions and domains

Moved to the feature documents on 2026-12-08:

- US-3.1 First publish with approval → [F04 · Publishing and domains](features/F04-publishing-and-domains.md)
- US-3.2 Republish and roll back → [F04 · Publishing and domains](features/F04-publishing-and-domains.md)
- US-3.3 Connect my own domain → [F04 · Publishing and domains](features/F04-publishing-and-domains.md)
- US-3.4 A fast website that search engines find → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)
- US-3.5 Reach the space from the website → [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md)
- US-3.6 Be warned when my domain breaks → [F04 · Publishing and domains](features/F04-publishing-and-domains.md)

---

## E4 · Inventory, pricing and policies

Moved to the feature documents on 2026-12-08:

- US-4.1 Create a meeting room product → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.2 Create a hot desk day pass pool → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.3 Configure cancellation policy → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.4 Holidays → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.5 Create my own promo code → [F10 · Promo codes, memberships and credits](features/F10-promo-codes-memberships-and-credits.md)
- US-4.6 Draw my space as a seat map → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.7 A booked seat can't disappear from the map → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.9 Seats for bookings sold before the map → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.10 Upload my floor plan and trace over it → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.11 Price my seats by type → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.12 List my amenities → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.15 Show each seat, cabin and room in photos → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.16 Give a promo code to a particular customer → [F10 · Promo codes, memberships and credits](features/F10-promo-codes-memberships-and-credits.md)
- US-4.8 See today on the map → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.13 Sell extras with a booking → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)
- US-4.14 Publish my privacy policy and terms → [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md)

---

## E5 · Payment gateway and invoicing

Moved to the feature documents on 2026-12-08:

- US-5.1 Connect Razorpay → [F09 · Payments, invoices and credit notes](features/F09-payments-and-invoices.md)
- US-5.2 GST invoice for a company customer → [F09 · Payments, invoices and credit notes](features/F09-payments-and-invoices.md)
- US-5.3 Credit note on refund → [F09 · Payments, invoices and credit notes](features/F09-payments-and-invoices.md)
- US-5.4 Record an offline payment → [F09 · Payments, invoices and credit notes](features/F09-payments-and-invoices.md)
- US-5.5 Set up my invoices → [F09 · Payments, invoices and credit notes](features/F09-payments-and-invoices.md)
- US-5.6 See payments and test safely → [F09 · Payments, invoices and credit notes](features/F09-payments-and-invoices.md)
- US-5.7 Manage security deposits → [F09 · Payments, invoices and credit notes](features/F09-payments-and-invoices.md)

---

## E6 · Customer instant booking

Moved to the feature documents on 2026-12-08:

- US-6.1 Book a meeting room and pay by UPI → [F06 · Customer booking app](features/F06-customer-booking-app.md)
- US-6.2 Log in at checkout with phone OTP → [F06 · Customer booking app](features/F06-customer-booking-app.md)
- US-6.3 Apply a coupon → [F10 · Promo codes, memberships and credits](features/F10-promo-codes-memberships-and-credits.md)
- US-6.4 Pick my seat like a movie ticket → [F06 · Customer booking app](features/F06-customer-booking-app.md)
- US-6.5 Choose a floor and a seat type → [F06 · Customer booking app](features/F06-customer-booking-app.md)
- US-6.10 Book desks and a cabin together → [F06 · Customer booking app](features/F06-customer-booking-app.md) · **Draft, not approved**
- US-6.9 See the seat or cabin before I pick it → [F06 · Customer booking app](features/F06-customer-booking-app.md)
- US-6.6 Show my desk pass at the door → [F06 · Customer booking app](features/F06-customer-booking-app.md)
- US-6.7 Find what to book → [F06 · Customer booking app](features/F06-customer-booking-app.md)
- US-6.8 See my bookings, invoices and profile → [F06 · Customer booking app](features/F06-customer-booking-app.md)

---

## E7 · Requests, enquiries and tours

Moved to the feature documents on 2026-12-08:

- US-7.1 Request an event space → [F08 · Customers, enquiries, requests and leads](features/F08-enquiries-requests-and-leads.md)
- US-7.2 Book a tour for a private cabin → [F08 · Customers, enquiries, requests and leads](features/F08-enquiries-requests-and-leads.md)
- US-7.4 See every enquiry in one list → [F08 · Customers, enquiries, requests and leads](features/F08-enquiries-requests-and-leads.md)
- US-7.3 Work the lead pipeline → [F08 · Customers, enquiries, requests and leads](features/F08-enquiries-requests-and-leads.md)

---

## E8 · Booking management and front desk

Moved to the feature documents on 2026-12-08:

- US-8.1 Customer cancels within policy → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md)
- US-8.2 Front desk check-in → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md)
- US-8.3 Owner overrides a refund → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md)
- US-8.4 Reschedule → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md)
- US-8.5 Renew my booking → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md)
- US-8.6 Be told my booking is ending → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md)
- US-8.7 Validate a booking inside the check-in window → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md)
- US-8.8 Choose which messages go out → [F11 · Notifications](features/F11-notifications.md)
- US-8.9 See my day on the dashboard → [F12 · Staff, reports, support and audit](features/F12-staff-reports-support-and-audit.md)
- US-8.10 See bookings on a calendar and their history → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md)
- US-8.11 Book for a customer → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md)
- US-8.12 Manage customers and companies → [F08 · Customers, enquiries, requests and leads](features/F08-enquiries-requests-and-leads.md)
- US-8.13 See who changed what → [F12 · Staff, reports, support and audit](features/F12-staff-reports-support-and-audit.md)
- US-8.14 Let customers check themselves in at the door → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md)
- US-8.15 Check myself in at the door → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md)
- US-8.16 Verify a walk-in's phone with an OTP → [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md) · **Draft, not approved**

---

## E9 · Platform billing, dunning and suspension

Moved to the feature documents on 2026-12-08:

- US-9.1 Add a payment method to go Active → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-9.2 Transparent billing page → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-9.3 Restricted after non-payment → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-9.4 Suspension and data retention → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-9.5 Removed in v0.3 → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-9.6 Slab-priced server invoice → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-9.8 Choose the Fixed plan → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-9.9 Switch plans → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-9.7 Notification wallet with slab prices → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-9.10 Be warned about rising usage → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-9.11 See what needs action on my account → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-9.12 Ask for dedicated hosting → [F14 · Dedicated hosting](features/F14-dedicated-hosting.md)

---

## E10 · Super Admin and support

Moved to the feature documents on 2026-12-08:

- US-10.1 Review first publish → [F02 · Sign-up, onboarding and verification](features/F02-sign-up-onboarding-and-verification.md)
- US-10.2 Support access with consent → [F15 · Super Admin operations](features/F15-super-admin-operations.md)
- US-10.3 Suspend a fraudulent tenant → [F15 · Super Admin operations](features/F15-super-admin-operations.md)
- US-10.4 Removed in v0.3 → [F15 · Super Admin operations](features/F15-super-admin-operations.md)
- US-10.5 Triage demo requests → [F15 · Super Admin operations](features/F15-super-admin-operations.md)
- US-10.6 Track tenant success → [F15 · Super Admin operations](features/F15-super-admin-operations.md)
- US-10.7 Edit the rate card → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-10.9 Give an early tenant a free period → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-10.8 Compare cost with billed revenue → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-10.10 Sign in as SSPL staff → [F15 · Super Admin operations](features/F15-super-admin-operations.md)
- US-10.11 Find a tenant and see everything about it → [F15 · Super Admin operations](features/F15-super-admin-operations.md)
- US-10.12 Run billing follow-up → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-10.13 Run the platform → [F15 · Super Admin operations](features/F15-super-admin-operations.md)
- US-10.14 Handle support tickets → [F15 · Super Admin operations](features/F15-super-admin-operations.md)
- US-10.15 Manage the plan catalogue and the Usage plan flag → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-10.16 Edit trial and billing settings → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-10.17 Turn manual verification of new tenants on or off → [F02 · Sign-up, onboarding and verification](features/F02-sign-up-onboarding-and-verification.md)
- US-10.18 Operate a tenant's plan and payments from Super Admin → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-10.19 Price dedicated hosting and custom domains as add-ons → [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md)
- US-10.20 Move a tenant to dedicated hosting → [F14 · Dedicated hosting](features/F14-dedicated-hosting.md)

---

## E11 · Existing-website integration

Moved to the feature documents on 2026-12-08:

- US-11.1 Booking app on my subdomain → [F16 · Existing-website integration](features/F16-website-integration.md)
- US-11.2 Floating booking widget → [F16 · Existing-website integration](features/F16-website-integration.md)

---

## E12 · Privacy and data rights

Moved to the feature documents on 2026-12-08:

- US-12.1 Customer data request → [F17 · Tenancy, privacy and data rights](features/F17-tenancy-privacy-and-data.md)
- US-12.2 Tenant exports everything → [F17 · Tenancy, privacy and data rights](features/F17-tenancy-privacy-and-data.md)

---

## E13 · Memberships and credits (Phase 2)

Moved to the feature documents on 2026-12-08:

- US-13.1 Sell a membership with meeting-room credits → [F10 · Promo codes, memberships and credits](features/F10-promo-codes-memberships-and-credits.md)
- US-13.2 Pay with credits → [F10 · Promo codes, memberships and credits](features/F10-promo-codes-memberships-and-credits.md)

---

## E14 · Conversational assistants with form prefill (after launch)

Added 2026-11-11. Not launch scope and not yet reviewed (04 §9, 13 OQ37).

Moved to the feature documents on 2026-12-08:

- US-14.1 Book through chat, confirm on the form → [F18 · Conversational assistants (after launch)](features/F18-conversational-assistants.md)
- US-14.2 Start tenant sign-up through chat → [F18 · Conversational assistants (after launch)](features/F18-conversational-assistants.md)
- US-14.3 Use the form without the assistant → [F18 · Conversational assistants (after launch)](features/F18-conversational-assistants.md)
- US-14.4 Each app's assistant stays in its own app → [F18 · Conversational assistants (after launch)](features/F18-conversational-assistants.md)

---

## Requirements covered by existing work, no new story

| Requirement | Covered by |
|-------------|------------|
| FR-TA-005 platform slug | US-1.1 (add a criterion for the 3 to 30 character rule) |
| FR-TA-068d seat map limits | US-4.6 (add a criterion for 10 maps per location and 40 × 60 cells) |
| FR-PL-001, FR-PL-002 tenant resolution and isolation | Built in the foundation work (Sprint 0, not started) |
| FR-PL-051 hold expiry and late payment | US-6.1 |

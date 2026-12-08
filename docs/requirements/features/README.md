# Feature area documents

Each feature area of Cowos has one document here, holding its functional requirements (from 04), user stories (from 05) and user flows (from 06), with links to the changes and non-functional requirements that apply to it. The split was made on 2026-12-08; every requirement and story keeps its ID.

## Rules

- **Every requirement and story lives in exactly one feature document.** IDs never change when a requirement moves: FR-TA-051 stays FR-TA-051.
- **A new requirement** starts as a change record in [../changes/](../changes/README.md) (C32 onwards). Its FRs and stories are then added to the feature documents it affects, in the same commit. A new feature area gets the next F number and a row below.
- **Approval** of a story is recorded in two places in the same commit: remove the **Draft, not approved** tag in its feature document and mark it Approved in [BACKLOG.md](../../BACKLOG.md).
- **Shared rules stay in the numbered pack files:** conventions and priority codes in [04 §1](../04-software-requirements-specification.md), the epic index in [05](../05-user-stories.md), non-functional requirements in [07](../07-non-functional-requirements.md), architecture, data model and API in 08 to 10. 04, 05 and 06 now list where each requirement, story and flow went.

## Index

| F | Feature area | Covers | FRs | Stories | Flows |
|---|--------------|--------|:---:|:---:|:---:|
| [F01](F01-marketing-website.md) | Marketing website (cowos.scrimpifysoftware.com) | The Cowos marketing site: pages, pricing, sign-up entry, demo requests and help. | 13 | 2 | – |
| [F02](F02-sign-up-onboarding-and-verification.md) | Sign-up, onboarding and verification | Tenant sign-up, the onboarding wizard, business details, and SSPL's review of a new tenant (with the manual verification flag). | 11 | 8 | 1, 1a |
| [F03](F03-website-themes-and-builder.md) | Website themes, branding and builder | The five website themes, branding, sections, pages, media and the public tenant website. | 34 | 12 | – |
| [F04](F04-publishing-and-domains.md) | Publishing and domains | Pre-publish checks, publish, versions and rollback, the Cowos address or the tenant's own domain, and the site build service. | 19 | 5 | 1b |
| [F05](F05-spaces-seat-maps-and-pricing.md) | Spaces, seat maps, pricing and policies | Locations, floors, products, seat maps traced over floor plans, seat types and prices, amenities, holidays and booking policies. | 29 | 14 | – |
| [F06](F06-customer-booking-app.md) | Customer booking app | The customer booking app: account, browse and book, seat picking, payment, manage bookings and the app shell. | 44 | 8 | 3 |
| [F07](F07-bookings-front-desk-and-check-in.md) | Bookings, front desk and check-in | Booking management in Tenant Admin, cancellations and refunds, renewals, the check-in window, desk validation and self check-in at the door. | 18 | 11 | 4, 8 |
| [F08](F08-enquiries-requests-and-leads.md) | Customers, enquiries, requests and leads | Customers and companies, Request to Book, tours, the launch Enquiries list and the Phase 2 leads pipeline. | 8 | 5 | 6, 7a, 7b |
| [F09](F09-payments-and-invoices.md) | Payments, invoices and credit notes | The tenant's own Razorpay account, offline payments, GST invoices, credit notes and deposits. | 17 | 7 | – |
| [F10](F10-promo-codes-memberships-and-credits.md) | Promo codes, memberships and credits | Tenant promo codes (including codes for one customer), coupons at checkout, memberships and credits. | 11 | 5 | – |
| [F11](F11-notifications.md) | Notifications | Which messages go out, templates, quiet hours and the notification service. | 4 | 1 | – |
| [F12](F12-staff-reports-support-and-audit.md) | Staff, reports, support and audit | Staff and roles, the dashboard and reports, support access, the audit log, webhooks and API keys. | 7 | 3 | – |
| [F13](F13-plans-billing-and-metering.md) | Plans, billing and metering | How tenants pay SSPL: the plan catalogue, commercial settings, metering, server invoices, the notification wallet, offer codes, dunning, tenant states and SSPL billing operations at launch. | 27 | 19 | 5, 5a, 5b, 5c, 5d |
| [F14](F14-dedicated-hosting.md) | Dedicated hosting | A dedicated cell (own app server and database) for a tenant that asks, sold as a monthly add-on. | 2 | 2 | – |
| [F15](F15-super-admin-operations.md) | Super Admin operations | SSPL staff sign-in, the tenant list and detail, demo requests, support tools, platform settings and feature flags, monitoring and the business dashboard. | 17 | 9 | – |
| [F16](F16-website-integration.md) | Existing-website integration | Adding the booking app to a tenant's existing website: subdomain link first, widget later. | 7 | 2 | 2 |
| [F17](F17-tenancy-privacy-and-data.md) | Tenancy, privacy and data rights | Tenant resolution and data isolation, customer data requests and full tenant export. | 3 | 2 | – |
| [F18](F18-conversational-assistants.md) | Conversational assistants (after launch) | A chat assistant per app that fills the same forms; not launch scope. | 19 | 4 | – |

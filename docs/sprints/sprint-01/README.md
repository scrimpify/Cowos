# Sprint 1 · Prototypes: Tenant Admin and the booking app

> Dates: 2026-12-14 to 2026-12-25 · Planning: 2026-12-14 · Demo: 2026-12-24 (25 December is a holiday) · Status: Planned · [All sprints](../README.md)

## Goal

The product owner can click through a prototype of the Tenant Admin and of the customer booking app, covering every launch feature in pack v0.7, and say what to change before any code is built. Sprint 2 does the same for the tenant website themes, the marketing site and Super Admin.

## How the prototypes are made [assumed; owner to confirm at planning]

- **Working sites, not screens (product owner, 2026-12-09):** each prototype behaves like the real site, with every launch feature working against mock data. Nothing is a picture or a dead link: forms validate, lists filter and sort, wizards complete, and what you do in one place shows up where it should.
- Built as React + TypeScript web apps (the fixed stack) with no real backend. A mock data layer sits where the API will be, seeded with one realistic coworking space and kept in the browser (localStorage), with a "Reset demo data" button. Payment, OTP, email, SMS and QR scanning are simulated.
- The Tenant Admin and booking app prototypes share the same mock data, so a seat map built in Tenant Admin is the one customers pick from, and a booking made in the booking app appears in Today and the bookings calendar.
- One folder per app under `prototypes/` in this repo, following [DESIGN.md](../../../DESIGN.md).
- The screens are designed from scratch from the feature documents and DESIGN.md: the `docs/design-samples/` folders are empty and have no screens to start from.
- Each screen names the feature document it shows, so review comments can be traced to requirements.

## Committed

| Item | What | Features | Who | Status |
|------|------|----------|-----|--------|
| P1 | **Tenant Admin prototype** (`admin.cowos.scrimpifysoftware.com`): onboarding wizard with the "Your web address" step; site builder, rebrand after publish; locations, floors, floor plan upload and the seat map builder with seat types and photos; products, prices and policies; amenities; promo codes, including codes for one customer; Today view, bookings calendar, check-in by QR or code and the self check-in setup per location; customers and the Enquiries list; payments, invoices and credit notes; staff, notifications, dashboard; the status banner and the dedicated hosting card | [F02](../../requirements/features/F02-sign-up-onboarding-and-verification.md), [F03](../../requirements/features/F03-website-themes-and-builder.md), [F04](../../requirements/features/F04-publishing-and-domains.md), [F05](../../requirements/features/F05-spaces-seat-maps-and-pricing.md), [F07](../../requirements/features/F07-bookings-front-desk-and-check-in.md), [F08](../../requirements/features/F08-enquiries-requests-and-leads.md), [F09](../../requirements/features/F09-payments-and-invoices.md), [F10](../../requirements/features/F10-promo-codes-memberships-and-credits.md), [F11](../../requirements/features/F11-notifications.md), [F12](../../requirements/features/F12-staff-reports-support-and-audit.md), [F13](../../requirements/features/F13-plans-billing-and-metering.md), [F14](../../requirements/features/F14-dedicated-hosting.md) | to assign | Not started |
| P2 | **Booking app prototype** (`abc.booking.scrimpifysoftware.com`): browse and search; pick a floor, seat type and seat like a movie ticket, with seat photos; phone OTP at checkout; coupon; UPI payment; confirmation and desk pass; "Check in at the door"; my bookings, reschedule, cancel, renew and extend; "booking ending" alerts; Request to Book and tours | [F06](../../requirements/features/F06-customer-booking-app.md), [F07](../../requirements/features/F07-bookings-front-desk-and-check-in.md), [F08](../../requirements/features/F08-enquiries-requests-and-leads.md), [F10](../../requirements/features/F10-promo-codes-memberships-and-credits.md) | to assign | Not started |

## Outside the code

- The product owner confirms at planning how the prototypes are made (above), and who reviews them besides the owner.
- Sample content for the prototypes: one realistic coworking space (name, logo, photos, floor plan). Sample data is used if none is given.

## Demo (filled in at the end)

- **Accepted by the product owner:**
- **Rejected or changed:** (new requirements go in as change records, C31 onwards)
- **Carried over to the next sprint, and why:**

## Notes

[Sprint 2](../sprint-02/README.md) (2026-12-28 to 2027-01-08) prototypes the tenant website in all five themes, the marketing site and Super Admin, and ends with the product owner signing off all five prototypes.

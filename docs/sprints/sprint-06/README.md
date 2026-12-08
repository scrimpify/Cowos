# Sprint 6 · Go live on the owner's address; seat maps start; notifications and enquiries

> Dates: 2027-02-22 to 2027-03-05 · Planning: 2027-02-22 · Demo: 2027-03-05 · Status: Planned (proposed, see the [calendar](../README.md)) · [All sprints](../README.md)

## Goal

Go live on the owner's address; seat maps start; notifications and enquiries (weeks 7–8).

## Committed

| Item | What | Feature | Who | Status |
|------|------|---------|-----|--------|
| US-3.1 | First publish with approval | [F04 · Publishing and domains](../../requirements/features/F04-publishing-and-domains.md) | to assign | Not started |
| US-10.1 | Review first publish | [F02 · Sign-up, onboarding and verification](../../requirements/features/F02-sign-up-onboarding-and-verification.md) | to assign | Not started |
| US-3.2 | Republish and roll back | [F04 · Publishing and domains](../../requirements/features/F04-publishing-and-domains.md) | to assign | Not started |
| US-3.3 | Connect my own domain | [F04 · Publishing and domains](../../requirements/features/F04-publishing-and-domains.md) | to assign | Not started |
| US-1.10 | Choose my web address | [F04 · Publishing and domains](../../requirements/features/F04-publishing-and-domains.md) | to assign | Not started |
| US-11.1 | Booking app on my subdomain | [F16 · Existing-website integration](../../requirements/features/F16-website-integration.md) | to assign | Not started |
| US-10.10 | Sign in as SSPL staff *(Draft: approve before the sprint starts)* | [F15 · Super Admin operations](../../requirements/features/F15-super-admin-operations.md) | to assign | Not started |
| US-3.4 | A fast website that search engines find *(Draft: approve before the sprint starts)* | [F03 · Website themes, branding and builder](../../requirements/features/F03-website-themes-and-builder.md) | to assign | Not started |
| US-3.5 | Reach the space from the website *(Draft: approve before the sprint starts)* | [F03 · Website themes, branding and builder](../../requirements/features/F03-website-themes-and-builder.md) | to assign | Not started |
| US-3.6 | Be warned when my domain breaks *(Draft: approve before the sprint starts)* | [F04 · Publishing and domains](../../requirements/features/F04-publishing-and-domains.md) | to assign | Not started |
| US-4.6 | Draw my space as a seat map | [F05 · Spaces, seat maps, pricing and policies](../../requirements/features/F05-spaces-seat-maps-and-pricing.md) | to assign | Not started |
| US-4.7 | A booked seat can't disappear from the map | [F05 · Spaces, seat maps, pricing and policies](../../requirements/features/F05-spaces-seat-maps-and-pricing.md) | to assign | Not started |
| US-9.7 | Notification wallet with slab prices | [F13 · Plans, billing and metering](../../requirements/features/F13-plans-billing-and-metering.md) | to assign | Not started |
| US-7.1 | Request an event space | [F08 · Customers, enquiries, requests and leads](../../requirements/features/F08-enquiries-requests-and-leads.md) | to assign | Not started |
| US-7.2 | Book a tour for a private cabin | [F08 · Customers, enquiries, requests and leads](../../requirements/features/F08-enquiries-requests-and-leads.md) | to assign | Not started |
| US-8.8 | Choose which messages go out *(Draft: approve before the sprint starts)* | [F11 · Notifications](../../requirements/features/F11-notifications.md) | to assign | Not started |
| US-7.4 | See every enquiry in one list *(Draft: approve before the sprint starts)* | [F08 · Customers, enquiries, requests and leads](../../requirements/features/F08-enquiries-requests-and-leads.md) | to assign | Not started |

Status: Not started, In progress, In review, Done, Carried over. Update the story in [BACKLOG.md](../../BACKLOG.md) in the same commit.

## From the build plan (14 §4)

Who does what, as the weekly plan estimated it. Confirm at planning.

- **Week 7, Go live on the owner's own domain:** B: publish checks, versions, rollback, domain screens. D: custom domains + SSL, review queue in Super Admin. A: publish pipeline, `data_seq`, edge sync. C: booking app on `booking.<domain>` on the tenant's own domain, booking-only tenants included (00 §C31)
- **Weeks 8–10, Seat maps with floors and seat types:** B: seat map builder (templates, paint, labels, assign, publish), floors, floor plan upload as a builder backdrop with the line-up step (tablet and desktop only, DR4-5A), seat types with partition shapes and prices, "Change seat" on the booking. C: seat picker with floor tabs, seat-type chips and "Continue with any <type>" (DR4-1A, DR4-2A), list view. A: seat units in availability and holds, publish rules, auto-assign for older bookings (R3-A1), seat locks (R3-D1), seat-type level in the price lookup, free seats per floor and type in one query (eng review 6 T6). Owner tests the builder with 3 real owners and their real floor plans (R31, CEO review 4 T5). **Week-10 checkpoint** (§1, R7-1)
- **Weeks 8–9 (parallel), Notifications and enquiries:** D: SMS (DLT), WhatsApp, wallet with atomic debit, delivery log. A (week 9): Request to Book, tours, enquiries from the contact form, Enquire products and tour requests kept for a read-only Enquiries list and sent to the Owner by email and WhatsApp [proposed] (13 OQ58). The leads pipeline is Phase 2

## Outside the code

Due in this sprint, from [14 §5](../../requirements/14-build-plan.md) (plan weeks):

| Item | Needed by | Owner |
|------|-----------|-------|
| Designs: themes Loft and Metro, seat map screens (DESIGN.md done 2026-11-30) | Weeks 6 and 8 | Designer |
| Designs for the v0.5 screens: floor tabs, type chips, line-up step, check-in screen, renewals, offer code (DR4 tokens) | Weeks 8 (seat map), 11 (check-in), 12 (renewals) and 13 (offer code) | Designer |
| 3 to 5 real floor plans from candidate tenants, traced by hand onto a grid (CEO review 4 T5) | Week 8 | Product owner |

## Demo (filled in at the end)

- **Accepted by the product owner:**
- **Rejected or changed:** (record each comment in [review-notes.md](review-notes.md))
- **Carried over to the next sprint, and why:**

## Notes

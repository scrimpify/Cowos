# Sprint 7 · Seat maps with floors and seat types; safe PDF floor plans

> Dates: 2027-03-08 to 2027-03-19 · Planning: 2027-03-08 · Demo: 2027-03-19 · Status: Planned (proposed, see the [calendar](../README.md)) · [All sprints](../README.md)

## Goal

Seat maps with floors and seat types; safe PDF floor plans (weeks 9–10, **checkpoint**).

## Committed

| Item | What | Feature | Who | Status |
|------|------|---------|-----|--------|
| US-4.9 | Seats for bookings sold before the map | [F05 · Spaces, seat maps, pricing and policies](../../requirements/features/F05-spaces-seat-maps-and-pricing.md) | to assign | Not started |
| US-6.4 | Pick my seat like a movie ticket | [F06 · Customer booking app](../../requirements/features/F06-customer-booking-app.md) | to assign | Not started |
| US-4.10 | Upload my floor plan and trace over it | [F05 · Spaces, seat maps, pricing and policies](../../requirements/features/F05-spaces-seat-maps-and-pricing.md) | to assign | Not started |
| US-4.11 | Price my seats by type | [F05 · Spaces, seat maps, pricing and policies](../../requirements/features/F05-spaces-seat-maps-and-pricing.md) | to assign | Not started |
| US-6.5 | Choose a floor and a seat type | [F06 · Customer booking app](../../requirements/features/F06-customer-booking-app.md) | to assign | Not started |

Status: Not started, In progress, In review, Done, Carried over. Update the story in [BACKLOG.md](../../BACKLOG.md) in the same commit.

## From the build plan (14 §4)

Who does what, as the weekly plan estimated it. Confirm at planning.

- **Weeks 8–10, Seat maps with floors and seat types:** B: seat map builder (templates, paint, labels, assign, publish), floors, floor plan upload as a builder backdrop with the line-up step (tablet and desktop only, DR4-5A), seat types with partition shapes and prices, "Change seat" on the booking. C: seat picker with floor tabs, seat-type chips and "Continue with any <type>" (DR4-1A, DR4-2A), list view. A: seat units in availability and holds, publish rules, auto-assign for older bookings (R3-A1), seat locks (R3-D1), seat-type level in the price lookup, free seats per floor and type in one query (eng review 6 T6). Owner tests the builder with 3 real owners and their real floor plans (R31, CEO review 4 T5). **Week-10 checkpoint** (§1, R7-1)
- **Weeks 8–9 (parallel), Notifications and enquiries:** D: SMS (DLT), WhatsApp, wallet with atomic debit, delivery log. A (week 9): Request to Book, tours, enquiries from the contact form, Enquire products and tour requests kept for a read-only Enquiries list and sent to the Owner by email and WhatsApp [proposed] (13 OQ58). The leads pipeline is Phase 2
- **Week 10 (parallel), Safe PDF floor plans:** D: first page of an uploaded PDF converted in an isolated worker with time and memory limits, one at a time, 10 MB cap (eng review 6 T3, R5-4); plan files kept private

## Outside the code

Due in this sprint, from [14 §5](../../requirements/14-build-plan.md) (plan weeks):

| Item | Needed by | Owner |
|------|-----------|-------|
| TRAI DLT registration and SMS templates (the "booking ending" alert template included) | Week 9 (test), week 22 (live) | Dev D |
| WhatsApp Business templates (the "booking ending" alert template included) | Week 9 (test), week 22 (live) | Dev D |
| PDF library chosen and its licence recorded in 11 (eng review 6 T3) | Week 10 | Dev D |

## Demo (filled in at the end)

- **Accepted by the product owner:**
- **Rejected or changed:** (record each comment in [review-notes.md](review-notes.md))
- **Carried over to the next sprint, and why:**

## Notes

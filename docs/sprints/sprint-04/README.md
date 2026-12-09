# Sprint 4 · The owner lists what they sell, and the first paid booking end to end

> Dates: 2027-01-25 to 2027-02-05 · Planning: 2027-01-25 · Demo: 2027-02-05 · Status: Planned (proposed, see the [calendar](../README.md)) · [All sprints](../README.md)

## Goal

The owner lists what they sell, and the first paid booking end to end (weeks 3–4, **checkpoint**).

## Committed

| Item | What | Feature | Who | Status |
|------|------|---------|-----|--------|
| US-4.1 | Create a meeting room product | [F05 · Spaces, seat maps, pricing and policies](../../requirements/features/F05-spaces-seat-maps-and-pricing.md) | to assign | Not started |
| US-4.2 | Create a hot desk day pass pool | [F05 · Spaces, seat maps, pricing and policies](../../requirements/features/F05-spaces-seat-maps-and-pricing.md) | to assign | Not started |
| US-4.3 | Configure cancellation policy | [F05 · Spaces, seat maps, pricing and policies](../../requirements/features/F05-spaces-seat-maps-and-pricing.md) | to assign | Not started |
| US-4.4 | Holidays | [F05 · Spaces, seat maps, pricing and policies](../../requirements/features/F05-spaces-seat-maps-and-pricing.md) | to assign | Not started |
| US-6.2 | Log in at checkout with phone OTP | [F06 · Customer booking app](../../requirements/features/F06-customer-booking-app.md) | to assign | Not started |
| US-6.1 | Book a meeting room and pay by UPI | [F06 · Customer booking app](../../requirements/features/F06-customer-booking-app.md) | to assign | Not started |
| US-5.1 | Connect Razorpay | [F09 · Payments, invoices and credit notes](../../requirements/features/F09-payments-and-invoices.md) | to assign | Not started |
| US-6.6 | Show my desk pass at the door *(Draft: approve before the sprint starts)* | [F06 · Customer booking app](../../requirements/features/F06-customer-booking-app.md) | to assign | Not started |
| US-4.13 | Sell extras with a booking *(Draft: approve before the sprint starts)* | [F05 · Spaces, seat maps, pricing and policies](../../requirements/features/F05-spaces-seat-maps-and-pricing.md) | to assign | Not started |
| US-6.7 | Find what to book *(Draft: approve before the sprint starts)* | [F06 · Customer booking app](../../requirements/features/F06-customer-booking-app.md) | to assign | Not started |

Status: Not started, In progress, In review, Done, Carried over. Update the story in [BACKLOG.md](../../BACKLOG.md) in the same commit.

## From the build plan (14 §4)

Who does what, as the weekly plan estimated it. Confirm at planning.

- **Week 3, The owner can list what they sell:** A: products, units, pools, prices (one price lookup that every caller uses, unit then product; week 8 adds the seat-type level between them without touching callers, FR-TA-068j), availability engine. B: inventory and policy screens. C: booking app home, product page, start-times list. D: holds with the exclusion constraint, demo inventory
- **Week 4, First paid booking end to end (Razorpay test mode):** A: OTP login, hold, Razorpay order, webhook. B: Razorpay connect screen. C: checkout, confirmation, desk pass. D: confirmation email, `.ics`, Playwright booking flow

## Outside the code

Due in this sprint, from [14 §5](../../requirements/14-build-plan.md) (plan weeks):

| Item | Needed by | Owner |
|------|-----------|-------|
| SES production access | Week 4 | Dev D |

## Demo (filled in at the end)

- **Accepted by the product owner:**
- **Rejected or changed:** (record each comment in [review-notes.md](review-notes.md))
- **Carried over to the next sprint, and why:**

## Notes

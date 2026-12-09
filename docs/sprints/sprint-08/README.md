# Sprint 8 · Front desk, check-in, customers and offers; renewals and ending alerts

> Dates: 2027-03-22 to 2027-04-02 · Planning: 2027-03-22 · Demo: 2027-04-02 · Status: Planned (proposed, see the [calendar](../README.md)) · [All sprints](../README.md)

## Goal

Front desk, check-in, customers and offers; renewals and ending alerts (weeks 11–12).

## Committed

| Item | What | Feature | Who | Status |
|------|------|---------|-----|--------|
| US-8.2 | Front desk check-in | [F07 · Bookings, front desk and check-in](../../requirements/features/F07-bookings-front-desk-and-check-in.md) | to assign | Not started |
| US-4.5 | Create my own promo code | [F10 · Promo codes, memberships and credits](../../requirements/features/F10-promo-codes-memberships-and-credits.md) | to assign | Not started |
| US-6.3 | Apply a coupon | [F10 · Promo codes, memberships and credits](../../requirements/features/F10-promo-codes-memberships-and-credits.md) | to assign | Not started |
| US-12.1 | Customer data request | [F17 · Tenancy, privacy and data rights](../../requirements/features/F17-tenancy-privacy-and-data.md) | to assign | Not started |
| US-12.2 | Tenant exports everything | [F17 · Tenancy, privacy and data rights](../../requirements/features/F17-tenancy-privacy-and-data.md) | to assign | Not started |
| US-8.7 | Validate a booking inside the check-in window | [F07 · Bookings, front desk and check-in](../../requirements/features/F07-bookings-front-desk-and-check-in.md) | to assign | Not started |
| US-8.14 | Let customers check themselves in at the door | [F07 · Bookings, front desk and check-in](../../requirements/features/F07-bookings-front-desk-and-check-in.md) | to assign | Not started |
| US-8.15 | Check myself in at the door | [F07 · Bookings, front desk and check-in](../../requirements/features/F07-bookings-front-desk-and-check-in.md) | to assign | Not started |
| US-4.12 | List my amenities | [F05 · Spaces, seat maps, pricing and policies](../../requirements/features/F05-spaces-seat-maps-and-pricing.md) | to assign | Not started |
| US-4.16 | Give a promo code to a particular customer *(Draft: approve before the sprint starts)* | [F10 · Promo codes, memberships and credits](../../requirements/features/F10-promo-codes-memberships-and-credits.md) | to assign | Not started |
| US-8.9 | See my day on the dashboard *(Draft: approve before the sprint starts)* | [F12 · Staff, reports, support and audit](../../requirements/features/F12-staff-reports-support-and-audit.md) | to assign | Not started |
| US-8.5 | Renew my booking | [F07 · Bookings, front desk and check-in](../../requirements/features/F07-bookings-front-desk-and-check-in.md) | to assign | Not started |
| US-8.6 | Be told my booking is ending | [F07 · Bookings, front desk and check-in](../../requirements/features/F07-bookings-front-desk-and-check-in.md) | to assign | Not started |
| US-8.10 | See bookings on a calendar and their history *(Draft: approve before the sprint starts)* | [F07 · Bookings, front desk and check-in](../../requirements/features/F07-bookings-front-desk-and-check-in.md) | to assign | Not started |
| US-8.11 | Book for a customer *(Draft: approve before the sprint starts)* | [F07 · Bookings, front desk and check-in](../../requirements/features/F07-bookings-front-desk-and-check-in.md) | to assign | Not started |
| US-8.12 | Manage customers and companies *(Draft: approve before the sprint starts)* | [F08 · Customers, enquiries, requests and leads](../../requirements/features/F08-enquiries-requests-and-leads.md) | to assign | Not started |

Status: Not started, In progress, In review, Done, Carried over. Update the story in [BACKLOG.md](../../BACKLOG.md) in the same commit.

## From the build plan (14 §4)

Who does what, as the weekly plan estimated it. Confirm at planning.

- **Week 11, Front desk, check-in, customers and offers:** B: today view, check-in screen for QR and 6-digit code (DR4-6A), check-in window setting, customers and companies, promo codes with customer-specific codes and "Give a promo code" on the customer's profile (FR-TA-150a, v0.7), dashboard (no "new leads" tile until Phase 2), Enquiries list, amenity list. C: coupon at checkout, code on the desk pass, amenities in the booking app, privacy requests. A: one check-in validator with the window and one list of refusal reasons for QR and code (FR-TA-096a), exports, data requests. D: reminders and notification templates
- **Week 12, Renewals and ending alerts:** A: renewal hold as an allocation under the booking exclusion constraint, released by the hold-expiry job (eng review 6 T1, R4-1), renew at the current price through checkout. C: renew from the alert and the booking, Renew-by line on the booking, detail and pass (DR4-4A). B: staff renew for a customer (FR-TA-095a), renewal deadline setting per product. D: ending alerts from the reminder job every 5 minutes or less, with a lag alarm (eng review 6 T2)

## Outside the code

Due in this sprint, from [14 §5](../../requirements/14-build-plan.md) (plan weeks):

| Item | Needed by | Owner |
|------|-----------|-------|
| Designs for the v0.5 screens: floor tabs, type chips, line-up step, check-in screen, renewals, offer code (DR4 tokens) | Weeks 8 (seat map), 11 (check-in), 12 (renewals) and 13 (offer code) | Designer |
| Designs for v0.7: customer-specific promo code form and profile, Enquiries list, SSPL billing operations screens, plan catalogue and settings screens, status banner | Weeks 11 (promo codes, Enquiries) and 13 (Super Admin, banner) | Designer |

## Demo (filled in at the end)

- **Accepted by the product owner:**
- **Rejected or changed:** (record each comment in [review-notes.md](review-notes.md))
- **Carried over to the next sprint, and why:**

## Notes

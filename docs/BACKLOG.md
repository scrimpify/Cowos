# Cowos · Story Backlog

> We build **one user story at a time, in this order** (product owner, 2026-12-04). The order and checkpoints come from [14-build-plan.md](requirements/14-build-plan.md) §4; its weeks are estimates, shown for reference.
> Stories: in the [feature documents](requirements/features/README.md); [05-user-stories.md](requirements/05-user-stories.md) lists which document holds each one. Stories waiting for approval are tagged **Draft, not approved** there.

**Status:** Not started · In progress · Blocked · Waiting · Done. **Done** means every acceptance criterion has a test, CI is green, a second developer reviewed it, it is on test and the product owner accepted it.

**Approval:** Approved means the product owner approved the story. Draft means its feature document tags it "Draft, not approved" and must be approved before it is built; its place here is proposed.

**Pack v0.7 (2026-12-08):** the v0.7 Draft stories (US-4.16, US-7.4, US-9.11, US-10.15 to US-10.18, and from 2026-12-08 US-10.20, US-10.21 and US-8.8a) are placed below; their places are proposed. The leads pipeline and the Owner's self-serve plan and billing stories moved to Phase 2 (00 §C27, D22) and are listed at the end. Whether v0.7 moves the launch week is not yet estimated (13 OQ59).

## Setup (not a user story)

| Item | Status |
|------|--------|
| Prototypes of every app (owner's request, 2026-12-08) | Not started; Sprints 1–2 ([sprints](sprints/README.md)) |
| Foundations: skeleton apps, tenant isolation, sign-in, background worker, infrastructure code | Not started (a first attempt was abandoned on 2026-12-08; tag `archive/sprint-0-code`) |
| Logging to Seq with masking (D17) | Not started |
| AWS account and first test deploy | Waiting on the product owner |

## 1. Owner signs up and sets up (plan week 2)

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 1 | US-1.1 | Sign up and start a trial (reworded by C37) | Draft | Not started |
| 2 | US-1.2 | Choose my goal (reworded by C37) | Draft | Not started |
| 3 | US-1.3 | Enter business details with GSTIN | Approved | Not started |
| 4 | US-1.4 | Resume onboarding later (reworded by C37) | Draft | Not started |
| 5 | US-1.6 | Invite my staff and give them a role | Draft | Not started |
| 6 | US-1.7 | Set my location and try with sample inventory | Draft | Not started |
| 7 | US-8.13 | See who changed what | Draft | Not started |
| 8 | US-2.8 | Upload photos that load fast | Draft | Not started |

## 2. Owner lists what they sell (week 3)

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 9 | US-4.1 | Create a meeting room product | Approved | Not started |
| 10 | US-4.2 | Create a hot desk day pass pool | Approved | Not started |
| 11 | US-4.3 | Configure cancellation policy | Approved | Not started |
| 12 | US-4.4 | Holidays | Approved | Not started |
| 13 | US-4.13 | Sell extras with a booking | Draft | Not started |

## 3. First paid booking (week 4, **checkpoint**)

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 14 | US-6.7 | Find what to book | Draft | Not started |
| 15 | US-6.2 | Sign in with a code (reworded by C36) | Draft | Not started |
| 16 | US-5.1 | Connect Razorpay | Approved | Not started |
| 17 | US-6.1 | Book a meeting room and pay by UPI | Approved | Not started |
| 18 | US-6.6 | Show my desk pass at the door | Draft | Not started |

## 4. Payments, invoices and changes (week 5)

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 19 | US-5.5 | Set up my invoices | Draft | Not started |
| 20 | US-5.2 | GST invoice for a company customer | Approved | Not started |
| 21 | US-5.3 | Credit note on refund | Approved | Not started |
| 22 | US-5.4 | Record an offline payment | Approved | Not started |
| 23 | US-5.6 | See payments and test safely | Draft | Not started |
| 24 | US-5.7 | Manage security deposits | Draft | Not started |
| 25 | US-8.1 | Customer cancels within policy | Approved | Not started |
| 26 | US-8.3 | Owner overrides a refund | Approved | Not started |
| 27 | US-8.4 | Reschedule | Approved | Not started |
| 28 | US-6.8 | See my bookings, invoices and profile | Draft | Not started |

## 5. Tenant website (week 6)

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 29 | US-2.1 | Pick and switch themes | Approved | Not started |
| 30 | US-2.2 | Set brand colours safely | Approved | Not started |
| 31 | US-2.9 | Rebrand my site and booking app after going live | Draft | Not started |
| 32 | US-2.3 | Edit sections | Approved | Not started |
| 33 | US-2.5 | Edit a draft in the builder | Draft | Not started |
| 34 | US-2.4 | Preview on devices | Approved | Not started |
| 35 | US-2.6 | Make a strong first screen | Draft | Not started |
| 36 | US-2.7 | Add pages, search settings and analytics | Draft | Not started |
| 37 | US-4.14 | Publish my privacy policy and terms | Draft | Not started |

## 6. Publishing and own domain (week 7)

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 38 | US-3.1 | First publish with approval | Approved | Not started |
| 39 | US-10.10 | Sign in as SSPL staff | Draft | Not started |
| 40 | US-10.1 | Review first publish | Approved | Not started |
| 41 | US-10.17 | Turn manual verification of new tenants on or off | Draft | Not started |
| 42 | US-3.4 | A fast website that search engines find | Draft | Not started |
| 43 | US-3.5 | Reach the space from the website | Draft | Not started |
| 44 | US-3.2 | Republish and roll back | Approved | Not started |
| 45 | US-3.3 | Connect my own domain | Approved | Not started |
| 46 | US-1.10 | Choose my web address | Approved | Not started |
| 47 | US-3.6 | Be warned when my domain breaks | Draft | Not started |
| 48 | US-11.1 | Booking app on my subdomain | Approved | Not started |

## 7. Seat maps (weeks 8–10, **checkpoint**)

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 49 | US-4.6 | Draw my space as a seat map | Approved | Not started |
| 50 | US-4.7 | A booked seat can't disappear from the map | Approved | Not started |
| 51 | US-4.9 | Seats for bookings sold before the map | Approved | Not started |
| 52 | US-6.4 | Pick my seat like a movie ticket | Approved | Not started |
| 53 | US-4.10 | Upload my floor plan and trace over it | Approved | Not started |
| 54 | US-4.11 | Price my seats by type | Approved | Not started |
| 55 | US-6.5 | Choose a floor and a seat type | Approved | Not started |
| 55a | US-6.10 | Book desks and a cabin together (C34) | Draft | Not started |

## 8. Notifications and enquiries (weeks 8–9)

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 56 | US-9.7 | Notification wallet with slab prices | Approved | Not started |
| 57 | US-8.8 | Choose which messages go out | Draft | Not started |
| 58 | US-7.1 | Request an event space | Approved | Not started |
| 59 | US-7.2 | Book a tour for a private cabin | Approved | Not started |
| 60 | US-7.4 | See every enquiry in one list | Draft | Not started |

## 9. Front desk, offers, customers and privacy (week 11)

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 61 | US-8.10 | See bookings on a calendar and their history | Draft | Not started |
| 62 | US-8.11 | Book for a customer | Draft | Not started |
| 63 | US-8.2 | Front desk check-in | Approved | Not started |
| 64 | US-8.7 | Validate a booking inside the check-in window | Approved | Not started |
| 65 | US-8.14 | Let customers check themselves in at the door | Approved | Not started |
| 66 | US-8.15 | Check myself in at the door | Approved | Not started |
| 66a | US-8.16 | Verify a walk-in's phone with an OTP (C33) | Draft | Not started |
| 67 | US-8.12 | Manage customers and companies | Draft | Not started |
| 68 | US-4.5 | Create my own promo code | Approved | Not started |
| 69 | US-4.16 | Give a promo code to a particular customer | Draft | Not started |
| 70 | US-6.3 | Apply a coupon | Approved | Not started |
| 71 | US-4.12 | List my amenities | Approved | Not started |
| 72 | US-8.9 | See my day on the dashboard | Draft | Not started |
| 73 | US-12.1 | Customer data request | Approved | Not started |
| 74 | US-12.2 | Tenant exports everything | Approved | Not started |

## 10. Renewals (week 12)

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 75 | US-8.5 | Renew my booking | Approved | Not started |
| 76 | US-8.6 | Be told my booking is ending | Approved | Not started |

## 11. SSPL billing (weeks 13–15)

At launch SSPL operates plans, activation, payment links and wallet top-ups from Super Admin; the Owner gets every bill with a payment link and sees a status banner (00 §C23, §C27).

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 77 | US-10.7 | Edit the rate card | Approved | Not started |
| 78 | US-10.15 | Manage the plan catalogue and the Usage plan flag | Draft | Not started |
| 79 | US-10.16 | Edit trial and billing settings | Draft | Not started |
| 80 | US-10.18 | Operate a tenant's plan and payments from Super Admin | Draft | Not started |
| 81 | US-9.6 | Slab-priced server invoice | Approved | Not started |
| 82 | US-9.3 | Restricted after non-payment | Approved | Not started |
| 83 | US-9.4 | Suspension and data retention | Approved | Not started |
| 84 | US-9.11 | See what needs action on my account | Draft | Not started |
| 85 | US-10.9 | Give an early tenant a free period | Approved | Not started |

## 12. Super Admin and the Cowos site (week 16)

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 86 | US-10.11 | Find a tenant and see everything about it | Draft | Not started |
| 87 | US-10.2 | Support access with consent | Approved | Not started |
| 88 | US-10.3 | Suspend a fraudulent tenant | Approved | Not started |
| 89 | US-10.12 | Run billing follow-up | Draft | Not started |
| 90 | US-10.13 | Run the platform | Draft | Not started |
| 91 | US-10.14 | Handle support tickets | Draft | Not started |
| 92 | US-1.8 | Learn about Cowos before signing up | Draft | Not started |
| 93 | US-1.9 | Try a demo site and read help | Draft | Not started |
| 94 | US-10.5 | Triage demo requests | Approved | Not started |
| 95 | US-10.6 | Track tenant success | Approved | Not started |

## 13. Three more themes and seat photos (weeks 17–18)

Added in pack v0.6 (00 §C21, §C22). Themes Loft and Metro are built in week 6 (US-2.1); these weeks add Courtyard, Campus and Suite.

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| 96 | US-2.10 | Choose a theme made for my kind of space | Draft | Not started |
| 97 | US-4.15 | Show each seat, cabin and room in photos | Draft | Not started |
| 98 | US-6.9 | See the seat or cabin before I pick it | Draft | Not started |
| 99 | US-10.20 | Trial ends at a booking or day milestone | Draft | Not started |
| 100 | US-10.21 | Usage plan flag matrix and heavy-sender alert | Draft | Not started |
| 101 | US-8.8a | Trial message cap | Draft | Not started |

## After launch

US-4.8 (today on the map), US-10.8 (cost against billed revenue), US-11.2 (floating widget, Phase 2), US-13.1 and US-13.2 (memberships, Phase 2), US-14.1 to 14.4 (chat assistants).

## Phase 2 (moved in v0.7, C27)

The leads pipeline and the Owner's self-serve plans and billing in the Tenant Admin (00 §C27, D22). At launch SSPL does these billing actions in Super Admin (US-10.18) and enquiries go to a read-only list (US-7.4).

| Order | Story | Title | Approval | Status |
|:-:|-------|-------|----------|--------|
| P2-1 | US-7.3 | Work the lead pipeline | Approved | Not started |
| P2-2 | US-9.1 | Add a payment method to go Active | Approved | Not started |
| P2-3 | US-9.8 | Choose the Fixed plan | Approved | Not started |
| P2-4 | US-9.9 | Switch plans | Approved | Not started |
| P2-5 | US-9.2 | Transparent billing page | Approved | Not started |
| P2-6 | US-9.10 | Be warned about rising usage | Draft | Not started |
| P2-7 | US-10.19 | Price dedicated hosting and custom domains as add-ons | Draft | Not started |
| P2-8 | US-10.20 | Move a tenant to dedicated hosting | Draft | Not started |
| P2-9 | US-9.12 | Ask for dedicated hosting | Approved | Not started |

## Things outside the code that block stories

| Needed | Blocks | Meanwhile |
|--------|--------|-----------|
| SES production access, DLT registration and SMS templates | Real codes and messages from US-1.1 on | A local stand-in sender; the story can't be Done until real sending works |
| WhatsApp Business templates | WhatsApp in US-6.1, US-8.8, US-9.7 | Same |
| Razorpay Partner approval | Live payments in US-5.1 | Test mode |
| GST lookup and Google Places accounts | US-1.3, US-1.7 | A local stand-in |
| AWS account | Test, so no story can be Done | Build and test locally |

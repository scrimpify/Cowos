# F10 · Promo codes, memberships and credits

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

Tenant promo codes (including codes for one customer), coupons at checkout, memberships and credits.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Memberships, credits, coupons (was 04 §3.10)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-150 | Promo codes: the tenant (Owner; Manager for assigned locations) shall create, edit, pause and archive promo codes with code, type (% / flat), value, max discount, min order, validity dates, usage limits (total/per customer), applicable products and locations, first-booking-only. **Changed v0.7 (00 §C25):** a code can also be limited to one or more named customers (FR-TA-150a). Available to every tenant (D1). | M | P1 |
| FR-TA-150a | **Added v0.7 (00 §C25).** Customer-specific promo codes: when creating a promo code, the Owner (or a Manager for assigned locations) can limit it to one or more named customers, picked from the customer list (FR-TA-110). Only those customers, signed in to the booking app, can redeem it. Anyone else who types it gets the same "This code isn't valid" message as for an unknown code, so the code's existence isn't revealed [proposed]. "Give a promo code" on a customer's profile opens the promo code form with that customer already chosen; the profile lists the codes given to the customer and whether they were used. From the profile the tenant can send the code to the customer by WhatsApp, SMS or email; the message is charged to the tenant's wallet like any other (Pricing Rule #6) [proposed]. A customer-specific code is always Private (FR-TA-156). All other promo code rules apply: type, value, max discount, validity, usage limits, products and locations (FR-TA-150). This is the tenant's own promo code for its customers; it does not change 0% commission (00 §C1) or SSPL's offer codes for tenants (FR-SA-059). | M | P1 |
| FR-TA-156 | Promo code visibility: Public (optionally shown as an offer banner on the website and booking app) or Private (not shown; tenant shares the code directly). **Changed v0.7 (00 §C25):** a customer-specific code (FR-TA-150a) is always Private and never shown in offer banners. | M | P1 |
| FR-TA-157 | Promo code list shows status, redemptions used / limit, total discount given, and revenue from bookings that used the code; export CSV. | S | P1 |
| FR-TA-158 | Bulk single-use codes (e.g. 50 unique codes for a corporate partner or event). | C | P2 |
| FR-TA-159 | Staff can apply a tenant promo code when creating a booking on behalf of a customer. **Changed v0.7 (00 §C25):** a customer-specific code (FR-TA-150a) can be applied only for a customer it names. | S | P1 |
| FR-TA-151 | Membership plans: name, price, cycle (monthly/quarterly/annual), included resource (e.g. assigned desk), included credits (hours of meeting room per cycle), member discount %, access hours, deposit, notice period, visibility (public/private). | S | P2 (data model P1) |
| FR-TA-152 | Assign membership to a customer or company; start date, assigned unit, deposit; auto-generate renewal invoice N days before cycle; payment link sent. | S | P2 |
| FR-TA-153 | Credit ledger per customer/company: grants, consumption by bookings, expiry, manual adjustments with reason. | S | P2 |
| FR-TA-154 | Pause, upgrade, downgrade, cancel membership with notice-period handling. | C | P2 |
| FR-TA-155 | Gift cards / prepaid packs (e.g. 10 day passes). **Proposed v0.7 (00 §C40, OQ77): day-pass packs move to launch.** The tenant sets packs in Tenant Admin → Day-pass packs: name, the day workspace, 2 to 50 passes, price including GST, days to use them in (at least 7), on sale or not; the form shows the price per pass and the saving. A price change applies to new packs only; a sold pack can't be deleted. The page lists every pack customers have, with passes left and the last day. Customers buy and use packs in the booking app (FR-BA-053). Gift cards stay P3. | M | P1 [proposed] |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E4 · Inventory, pricing and policies -->
**US-4.5 Create my own promo code** (FR-TA-150, FR-TA-156, FR-TA-157)
As a tenant owner, I want to create promo codes myself so that I can run my own offers without asking SSPL.
- **Given** I'm on Promotions in the Tenant Admin, **when** I create `MONSOON15` (15% off meeting rooms, max ₹300, valid 1–31 July, 100 uses, public), **then** it is active immediately, shown as an offer on the meeting rooms page, and customers can apply it at checkout.
- **Given** `MONSOON15` has reached 100 uses, **when** a customer applies it, **then** they see "This offer has ended", and my promo list shows 100/100 used with the total discount given.
- **Given** I'm a Manager assigned to the Madhapur location, **when** I create a code, **then** I can only apply it to Madhapur products.
- **Given** I pause a code, **when** a customer applies it, **then** it is rejected, and bookings that already used it are unaffected.

<!-- E4 · Inventory, pricing and policies -->
**US-4.16 Give a promo code to a particular customer** (FR-TA-150, FR-TA-150a, FR-TA-156, FR-TA-159, FR-BA-016) · Added v0.7 · **Draft, not approved**
As a tenant owner, I want to give a promo code to one customer so that I can reward or win back that person without a public offer.
- **Given** I'm creating a promo code, **when** I limit it to the customers Ravi and Priya picked from my customer list and save, **then** the code is Private, is never shown in offer banners, and keeps all the other promo code rules (type, value, max discount, validity, usage limits, products, locations).
- **Given** I open Ravi's profile, **when** I choose "Give a promo code", **then** the promo code form opens with Ravi already chosen, and after I save, his profile lists the code and shows it as not used.
- **Given** Ravi is signed in to the booking app, **when** he applies the code at checkout, **then** the discount applies, and his profile shows the code as used.
- **Given** another customer, or someone not signed in, types Ravi's code, **when** they apply it, **then** they see "This code isn't valid", the same message as for an unknown code [proposed].
- **Given** I'm a Manager assigned to Madhapur, **when** I give a code to a customer, **then** I can only apply it to Madhapur products.
- **Given** I send the code to Ravi by WhatsApp, SMS or email from his profile, **when** the message is sent, **then** it is charged to my wallet like any other message (Pricing Rule #6) [proposed].
- **Given** front desk staff apply a promo code for a customer (US-8.11), **when** the code was given only to Ravi and the booking is for another customer, **then** it is refused.

<!-- E6 · Customer instant booking -->
**US-6.3 Apply a coupon** (FR-BA-016, FR-TA-150)
As a customer, I want to apply a coupon so that I get the advertised discount.
- **Given** coupon `FIRST20` gives 20% off up to ₹200 on first bookings, **when** I apply it to my first ₹1,200 booking, **then** the discount shows as ₹200 and GST is calculated on the discounted taxable value.
- **Given** I already have a past booking, **when** I apply `FIRST20`, **then** I see "This coupon is valid on your first booking only".

<!-- E13 · Memberships and credits (Phase 2) -->
**US-13.1 Sell a membership with meeting-room credits** (FR-TA-151, FR-TA-152, FR-TA-153)
As a tenant owner, I want a "Dedicated Desk ₹7,000/month incl. 5 meeting room hours" plan so that members get value and I get predictable revenue.
- **Given** a member on this plan, **when** a new billing cycle starts, **then** 5 hours of credits are granted, last cycle's unused credits expire (rollover disabled), and a renewal invoice was sent 5 days earlier.

<!-- E13 · Memberships and credits (Phase 2) -->
**US-13.2 Pay with credits** (FR-BA-022)
As a member, I want to use my included hours for meeting rooms so that I don't pay twice.
- **Given** I have 3 credit hours, **when** I book 4 hours, **then** 3 hours are paid by credits and I pay for 1 hour online, and the invoice shows the credit line at ₹0 with the paid hour taxed normally.
## Related

- Changes: [C1](../changes/C01-pricing-a-fixed-plan-or-a-usage.md), [C25](../changes/C25-promo-codes-for-a-particular-customer.md)

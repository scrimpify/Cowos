# C25. Promo codes for a particular customer (added 2026-12-08, v0.7)

> Cowos requirements change record · added 2026-12-08, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-08):** in the Tenant Admin, the tenant can add a promo code for a particular customer.

**What the pack now says:**
- **Customer-specific codes (FR-TA-150a).** When creating a promo code, the Owner (or a Manager for assigned locations) can limit it to one or more named customers, picked from the customer list. Only those customers, signed in to the booking app, can redeem it. Because checkout takes a promo code before the OTP sign-in, a customer-specific code is accepted provisionally and confirmed at sign-in; if the signed-in customer is not on the code, the discount is removed before payment with the "This code isn't valid" message [proposed]. Anyone else who types it gets the same "This code isn't valid" message as for an unknown code, so the code's existence isn't revealed [proposed].
- **Created from the customer's profile too.** "Give a promo code" on a customer's profile opens the promo code form with that customer already chosen. The profile lists the codes given to the customer and whether they were used.
- **Optional message to the customer.** The tenant can send the code to the customer by WhatsApp, SMS or email from the profile; the message is charged to the tenant's wallet like any other (Pricing Rule #6) [proposed].
- A customer-specific code is always Private (FR-TA-156): never shown in offer banners. All other promo code rules apply: type, value, max discount, validity, usage limits, products and locations (FR-TA-150). Staff applying a code on a customer's behalf (FR-TA-159) can apply it only for that customer.

This is the tenant's own promo code for its customers. It does not change 0% commission (C1) or SSPL's offer codes for tenants (C19).

Affects: 04 SRS (FR-TA-150, FR-TA-150a, FR-TA-156, FR-TA-159, FR-BA promo entry), 05 stories (US-4.16), 09 data model (PromoCodeCustomer), 10 API.

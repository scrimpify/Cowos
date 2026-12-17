# C41. A Payments tab, and the tenant's own Razorpay account (added 2026-12-17, v0.7)

> Cowos requirements change record · added 2026-12-17, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-17):** "In booking app the customer able to pay the money via all payment methods. The tenant can able to set their Razorpay account for their booking via tenant admin app so that customer money directly goes to the tenant's account. Can we add more options like payments, invoices, refund etc. if required. Remove the changes as per discussion on BookMyShow or cinema booking apps." The last part withdraws [C38](C38-a-shorter-booking-path-like-cinema-apps.md) (OQ75 rejected).

**What the pack now says (proposed until the owner accepts it at the Sprint 2 demo, OQ78):**

- **Four tabs: Home, Bookings, Payments, Profile (FR-BA-044 changed, FR-BA-055 added).** The desktop navigation has the same four places. Payments shows a dot while a booking waits to be paid.
- **The Payments tab holds everything about money (FR-BA-055).** A section shows only when it has something in it:
  - **To pay:** bookings awaiting payment, with how long the slot is held and a Pay button.
  - **Refunds:** each credit note, with "On its way · reaches your UPI account by 26 Dec" or "Refunded", and a download.
  - **Day passes:** passes left and the use-by date, linking to the packs page (FR-BA-053, C40).
  - **Payment history:** each invoice, with its date, method and amount and a download, plus a link to every invoice and credit note in one list (FR-BA-033).
  - **Ways to pay:** the methods the tenant offers, and "You pay <tenant> directly, through their own Razorpay account."
  - Profile no longer lists invoices or packs. It points to the Payments tab.
- **The customer picks how to pay on the Pay screen (FR-BA-052, as in C36).** The screen lists the methods the tenant turned on, and Razorpay Checkout opens with the chosen one.
- **The tenant connects their own Razorpay account (FR-TA-130, FR-TA-131 clarified).** Until an account is connected, Tenant Admin → Customer payments shows three choices:
  - "I have a Razorpay account": sign in to Razorpay and allow Cowos to take payments and make refunds. Cowos never sees the Razorpay password. The account has passed Razorpay's own KYC, so live payments start at once.
  - "Use API keys": a key ID and secret, checked with one test call and stored encrypted, never shown again. A `rzp_test_` key connects in test mode, with a prompt to add live keys.
  - "I don't have one": the existing KYC form through Cowos. Razorpay checks the details in up to 2 working days.

  Once connected, the screen shows the account name, the account ID, the key ID (if keys were used), the mode and how the account was connected. Disconnect sits behind a warning: the booking app goes back to test mode, and payments already made are not affected. The setup checklist step is now "Connect Razorpay".
- **The tenant chooses the ways to pay (FR-TA-130a added).** There is one switch per method: UPI, card, netbanking, wallet, EMI and pay later. All are on by default, and at least one must stay on.
- **Money goes straight to the tenant.** Customers pay into the tenant's own Razorpay account, and Razorpay settles it to the tenant's bank. Cowos takes 0% and never holds the money (ground rule, D1).

Affects: F06 (FR-BA-033, FR-BA-044, FR-BA-052, FR-BA-053, FR-BA-055), F09 (FR-TA-130, FR-TA-130a, FR-TA-131), 04 SRS lists, 13 (OQ75 answered, OQ78), C40 (packs and invoices now under Payments). Prototype: `prototypes/booking-app/src/pages/Payments.tsx` and `prototypes/tenant-admin/src/pages/RazorpayAccount.tsx`. Not decided: Razorpay's per-method fees are the tenant's matter with Razorpay; the product says so and shows no fee figures.

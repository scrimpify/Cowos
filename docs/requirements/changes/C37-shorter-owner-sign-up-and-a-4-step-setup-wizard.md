# C37. Shorter owner sign-up and a 4-step setup wizard (added 2026-12-17, v0.7)

> Cowos requirements change record · added 2026-12-17, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-16):** during the prototype usability pass the owner asked for a sign-up that asks only for what is needed to open an account, with the space's details asked straight after. The setup wizard was cut to the few things needed before anything else. The rest became a "Finish setting up" checklist on Home, where each step opens its own form. On 2026-12-17 the owner asked for the requirements to follow the prototype (`prototypes/tenant-admin/src/pages/SignUp.tsx`, `Onboarding.tsx`, `Home.tsx`).

**What the pack now says (decided by the owner 2026-12-16 and 2026-12-17; OQ74 answered 2026-12-17):**

- **Sign-up asks only for the account, in three short steps (FR-MW-005 changed).**
  1. **Your account:** "Sign up with Google", or a work email verified by a 6-digit code.
  2. **About you:** full name, and a password meeting the rules shown under the field. There is no password with Google, which also gives the name and a verified email.
  3. **Mobile number:** a country code and the number, verified by a 6-digit code by SMS, or by WhatsApp on request.

  Codes work for 10 minutes, allow 5 wrong tries, and can be resent after 30 seconds. "Step n of 3" and a stepper show progress. A referral code (`?ref=`) shows as "Referred by <name>" (FR-MW-006). Business name, city and web address are no longer asked at sign-up. Verifying the mobile creates the account and the tenant in Trial (FR-PL-062) and opens the setup wizard.
- **A 4-step setup wizard (FR-TA-001 changed).** Shown before the rest of the Tenant Admin, until finished.
  1. **Your business:** business name and GSTIN (optional now, format checked; FR-TA-003).
  2. **Your space:** city and roughly how many seats.
  3. **Your web address:** the Cowos address (slug) with its availability check, showing both `<slug>.sites.scrimpifysoftware.com` and `<slug>.booking.scrimpifysoftware.com`. Their own domain comes later, in Website (FR-TA-050).
  4. **Review:** the answers, with a note that the trial has every feature and that Cowos may verify the business before it goes live (D23).
- **The web address is chosen in the wizard, not at sign-up (FR-TA-005, FR-MW-012 changed).** The slug rules and reserved names stay as they were (3 to 30 characters, platform hosts reserved). The availability check and the 3 suggested alternatives move to wizard step 3.
- **Everything else is a "Finish setting up" checklist on Home (FR-TA-002 changed).**
  - **The eight steps:** Branch details (address, hours, check-in window); Workspaces (what customers can book); Cancellation rules (refunds by booking length); Seat map; Website (colours, theme, publish); GST number; Get paid (Razorpay KYC); Go live (accept the terms).
  - **How it works:**
    - Each step opens its own form in place, and steps can be done in any order.
    - The checklist shows "n of 8 done" with a progress bar.
    - Done steps are worked out from the data, so a change such as a Razorpay disconnect turns a step back to not done (as FR-TA-002 already says).
    - Once every step is done, the checklist reads "You are live" and can be hidden.
  - **Where the old wizard steps went:**
    - location and hours, inventory, policies, theme and branding, preview, publish and payments are checklist steps now;
    - MFA is still required before connecting payments (FR-TA-007).
- **"Full website or booking app only" is the first question of the checklist's Website step (FR-TA-006 changed; owner decision 2026-12-17, OQ74).**
  - Until the owner answers, the step asks only "Do you need a website?", with two choices:
    - "A website and a booking app";
    - "Booking app only: I already have a website".
  - **Booking app only:**
    - The step is named "Booking app", and the theme and website steps are hidden.
    - It shows the colours, the booking app's address, a ready-made "Book now" button code for the owner's own site with Copy buttons, and "Publish the booking app".
    - The fuller integration options of F16 (FR-EM) come from Website.
  - **Switching:** a "I want a website too" / "I already have a website" link changes the answer at any time without losing anything.
  - **When the step is done:** only after the answer and a publish.
- **Still required, not in the prototype yet:**
  - sample inventory (FR-TA-008);
  - Google Places for the address (FR-TA-004);
  - the slug suggestions when a name is taken.

**Question answered:**
- **OQ74 (answered 2026-12-17):** the owner chooses "full website" or "booking app only" as the first question of the checklist's Website step.

Affects: F01 (FR-MW-005, FR-MW-012 changed), F02 (FR-TA-001, FR-TA-002, FR-TA-005, FR-TA-006 changed; US-1.1, US-1.2 and US-1.4 reworded), 13 (OQ74).

# F18 · Conversational assistants (after launch)

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

A chat assistant per app that fills the same forms; not launch scope.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

Added 2026-11-11 at the product owner's request. It is **not launch scope**: the product owner will introduce it after launch, on a date not yet set (13 OQ37). It was added after revision 2 and has not been through the CEO, design or engineering reviews. The split of forms per app (FR-AI-010 to FR-AI-013) and the items marked "proposed" are this pack's proposals, not product owner decisions.

**Summary:** every form keeps working as it does today. Each app also gets its own chat assistant that asks for the same details in conversation, then opens the real form with those details filled in. The person reviews, edits and submits on the form. The assistant never saves anything itself.

**Example:** in a tenant's booking app, a customer types "I want to book a desk for next Monday". The assistant asks which location and for how long. The customer answers "Hyderabad branch, full day". The assistant replies "Taking you to the booking form with these details filled in. Please review and submit" and opens the booking form with Location = Hyderabad, Date = that Monday's date and Duration = Full day already filled.

### Assistants: Rules for every assistant (was 04 §9.1)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-AI-001 | Both ways to enter data shall exist side by side. Every form the assistant supports stays available and fully usable without the assistant. The assistant is an addition, never a replacement, and no form may require it. | C | P2 |
| FR-AI-002 | Each app shall have its own assistant, limited to that app's forms (FR-AI-010 to FR-AI-012). There is no single assistant shared across apps. Asked for something outside its app, the assistant says what it can help with and, where another Cowos app handles the request, gives a link to it (the link is proposed). | C | P2 |
| FR-AI-003 | The assistant shall work out what the person wants to do from their message (for example "I want to onboard as a tenant", "Book a meeting room for tomorrow"), choose the matching form, and ask only for that form's required details that it does not already have, a few at a time. If it cannot tell which form is meant, it asks. | C | P2 |
| FR-AI-004 | When the required details are collected, the assistant shall tell the person it is opening the form, then open the real form page for that workflow with every collected value filled in. The person shall not have to type again anything they already gave in the chat. | C | P2 |
| FR-AI-005 | The assistant shall never create, change or submit a record. It makes no booking, hold, payment, tenant, product, promo code or lead. Saving happens only when the person submits the form, with the form's normal validation, permissions and confirmation. | C | P2 |
| FR-AI-006 | Every prefilled field shall stay editable on the form, exactly as if the person had typed it. | C | P2 |
| FR-AI-007 | Chat answers shall map to the correct form fields. Each supported form has one field definition (field names, types, allowed values, which are required) that both the form and the assistant use, so the two cannot drift apart. The assistant converts answers to the form's format before handoff: relative dates ("next Monday", "tomorrow") become a calendar date in the tenant's timezone and are read back to the person; choices (location, product, duration) become one of the form's real options. | C | P2 |
| FR-AI-008 | The assistant shall offer only real options from live data (the tenant's locations, products, durations, opening hours). It shall not state a price or promise availability on its own authority: the form shows the price and availability, and the form's answer wins. If a prefilled value is no longer valid when the form opens (for example the time is taken), the form shows its normal error on that field. | C | P2 |
| FR-AI-009 | The person shall be able to leave the chat for the form at any point. The form opens with whatever was collected so far, and the rest is filled in by hand. | C | P2 |
| FR-AI-014 | The assistant shall never ask for or accept passwords, sign-in codes (OTPs), card or UPI details, bank details or payment gateway keys. Those are entered only on the form or the payment page. If a person types one into the chat, it is not stored or passed on, and the assistant says so. | C | P2 |
| FR-AI-015 | Tenant isolation applies to the assistant as to every other request (FR-PL-001, FR-PL-002): an assistant on a tenant's host reads only that tenant's data, and an assistant in an admin portal reads only what the signed-in user's role may see. | C | P2 |
| FR-AI-016 | If the assistant is unavailable or slow, the app shall keep working. The chat shows a short message that points to the form, and no form is blocked. | C | P2 |
| FR-AI-017 | The assistant shall work in English, like the rest of the product in Phase 1 (00 Q14). | C | P2 |
| FR-AI-018 | The chat shall show a notice that the person is talking to an automated assistant and how chat messages are used and kept. What is kept and for how long is open (13 OQ41). | C | P2 |

### Assistants: Assistant per app (proposed split) (was 04 §9.2)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-AI-010 | **Marketing site assistant** (`cowos.scrimpifysoftware.com`): tenant sign-up (FR-MW-005: name, work email, mobile, business name, city, slug) and "Book a demo" (FR-MW-008). The password and the email and mobile OTP checks stay on the sign-up form (FR-AI-014). | C | P2 |
| FR-AI-011 | **Booking app assistant** (each tenant's booking app): Instant Book, Request to Book, and Enquire / Book a Tour (FR-BA §5.2). It collects location, product, date, start time or duration and number of people. The seat is chosen on the seat map on the form (FR-BA-013); the prefill uses "Any available seat" unless the person named one. Sign-in, the hold and payment happen on the form as today. The assistant carries the tenant's name and theme and never shows Cowos branding (white label, 00 Q9, Q16). | C | P2 |
| FR-AI-012 | **Tenant Admin assistant** (`admin.cowos.scrimpifysoftware.com`): the onboarding wizard steps (FR-TA-001), adding a product and its prices (§3.5), creating a promo code (FR-TA-150), recording an offline payment (§3.9) and making a staff booking (§3.7). It offers only the forms the signed-in user's role may use (02). | C | P2 |
| FR-AI-013 | The tenant website and the Super Admin Portal have no assistant of their own. The tenant website's "Book now" and "Book a tour" buttons already lead to the booking app; the Super Admin Portal is for SSPL staff only. | C | P2 |
| FR-AI-019 | A tenant Owner shall be able to turn the booking app assistant on or off for their space (proposed; depends on who pays for it, 13 OQ38). | C | P2 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

Added 2026-11-11. Not launch scope and not yet reviewed (04 §9, 13 OQ37).

<!-- E14 · Conversational assistants with form prefill (after launch) -->
**US-14.1 Book through chat, confirm on the form** (FR-AI-003, FR-AI-004, FR-AI-005, FR-AI-006, FR-AI-007, FR-AI-011)
As a customer, I want to tell the booking app what I need in my own words so that the booking form is filled in for me.
- **Given** I'm in a tenant's booking app, **when** I type "I want to book a desk for next Monday" and answer "Hyderabad branch, full day", **then** the assistant reads back that Monday's date, says it is opening the booking form, and the form opens with Location = Hyderabad, that date and Duration = Full day filled in.
- **Given** the form opened prefilled, **when** I change the date and submit, **then** the booking uses the date I changed it to, and sign-in, the hold and payment work as they do without the assistant.
- **Given** I close the form without submitting, **when** I look at my bookings, **then** nothing was booked, held or charged.
- **Given** the time I asked for is no longer free, **when** the form opens, **then** the form shows its normal "not available" message on that field and I can pick another time.

<!-- E14 · Conversational assistants with form prefill (after launch) -->
**US-14.2 Start tenant sign-up through chat** (FR-AI-004, FR-AI-010, FR-AI-014)
As a coworking owner, I want to start signing up by chatting on the Cowos site so that I don't have to find the right form.
- **Given** I'm on the Cowos marketing site, **when** I type "I want to onboard as a tenant" and give my name, work email, mobile, business name and city, **then** the sign-up form opens with those fields filled in and I set my password and verify the OTPs on the form.
- **Given** I type a password or an OTP into the chat, **when** the assistant replies, **then** it tells me to enter it on the form, and the value is not stored or prefilled.

<!-- E14 · Conversational assistants with form prefill (after launch) -->
**US-14.3 Use the form without the assistant** (FR-AI-001, FR-AI-009, FR-AI-016)
As any user, I want the forms to work exactly as before so that the chat is my choice.
- **Given** I never open the chat, **when** I use any form, **then** it behaves as it does without the assistant.
- **Given** I have answered some of the assistant's questions, **when** I choose to go to the form, **then** it opens with what I gave so far and I fill in the rest.
- **Given** the assistant is unavailable, **when** I open the chat, **then** I see a short message with a link to the form, and the form works.

<!-- E14 · Conversational assistants with form prefill (after launch) -->
**US-14.4 Each app's assistant stays in its own app** (FR-AI-002, FR-AI-012, FR-AI-015)
As a tenant owner, I want the Tenant Admin assistant to help only with my admin forms so that it never touches what it shouldn't.
- **Given** I'm an Owner in the Tenant Admin, **when** I type "create a promo code for 10% off day passes in December", **then** the promo code form opens with the discount, product and dates filled in, and no code exists until I submit.
- **Given** I'm a customer in a tenant's booking app, **when** I ask the assistant to sign me up as a tenant, **then** it says it can help with bookings and tours at this space only.
- **Given** I'm a staff user whose role can't create promo codes, **when** I ask the Tenant Admin assistant for one, **then** it tells me my role doesn't allow it and opens nothing.
## Related


# C32. The trial is the full product until a booking or day milestone, then a grace period (added 2026-12-08, v0.7)

> Cowos requirements change record · added 2026-12-08, v0.7 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-08):** "I'll allow to publish for free and charge on milestone. The milestone can be configurable number of bookings from the app or configurable number of days, whichever occurs first." The site "should be indexed from the start"; the tenant can have "either own domain or cowos domain". "The grace period will always be configurable number of days", never a number of bookings, so the deadline is predictable and a short delay in paying doesn't hurt the tenant's business. The values are "configurable by SSPL at each tenant level". "Trial will work similar to actual site and only diff is payment, that too for Scrimpify. For customer there won't be any diff."

**What the pack now says (decided 2026-12-08, D26; supersedes D16, amends D20):**
- **A trial is the full product.** A Trial tenant works exactly like a subscribed tenant; the only difference is that it has not paid SSPL yet, and its customers see no difference. Any feature differences would be a later decision.
- **The milestone ends the trial (FR-PL-062).** The tenant moves from Trial to TrialEnded at the first of:
  - the trial booking count is reached;
  - the trial days have passed.
- **A booking counts once, when it is first Confirmed (amended 2026-12-08, CEO review 5, R5-D1; the first wording was "every booking, whatever its status").** A booking a customer makes in the tenant's booking app counts toward the milestone the first time it reaches Confirmed, and is never un-counted, so cancelled and no-show bookings still count: each one is a lead for the tenant. Held, AwaitingPayment, unaccepted Requested, Expired and Declined bookings never count, so a bot or a rival cannot end a trial with abandoned checkouts. Bookings entered by staff in Tenant Admin don't count, so a tenant that takes bookings only by staff entry reaches the milestone by days only. One unique key per (tenant, booking) makes the count safe to repeat (09 TrialBookingCount).
- **The grace period is TrialEnded.** It lasts the tenant's grace days. The site and bookings stay live and nothing is billed. If the tenant has not chosen a plan and paid by the end of the grace days, it moves to Suspended: website and booking app offline, data kept. Activation returns it to Active at once, as before.
- **Values (FR-SA-042):**
  - Global defaults: trial bookings [to be set by SSPL before launch], trial days 14, grace days 30 (so a full-length trial is still Suspended on day 45, as before).
  - SSPL can change trial bookings, trial days and grace days for one tenant in Super Admin. Such a change applies to that tenant's running trial, and is audited. **Rule for a change after part of the trial is used (eng review 8, D3, R5-P1, 2026-12-08):** the tenant's state is always worked out from its usage and its limits. Lowering a limit to or below what the tenant has already used ends the trial at once (Trial → TrialEnded, reason `override`); raising a limit while the tenant is in TrialEnded returns it to Trial, and its grace period is forgotten. A change that would end a trial shows a confirm screen naming the tenant and its usage, and every override is audited with the old and new values. Values outside the ranges in FR-SA-042 are refused.
  - A change to a global default applies only to tenants who sign up after it (C23's rule, unchanged).
- **Reminders in the grace period:** days 15, 22, 29 and 40 are unchanged for a trial that runs its full 14 days. The formula for a trial that ends early on bookings is open (13 OQ68).
- **Publishing in Trial (FR-TW-008, US-3.1):** on the Cowos address or the tenant's own domain, indexed from the start. The "Trial" ribbon in admin stays (not on the public site).
- **Not billed in Trial and TrialEnded:** no plan fee and no server usage, as before.
- **Notifications in Trial and TrialEnded (FR-PL-042):** SMS and WhatsApp are sent free to the tenant and SSPL bears their cost. **Amended 2026-12-08 (CEO review 5, R5-S1, R5-C2, D27):** there is no wallet at launch (13 OQ67), and a daily cap limits that cost: past `trial_message_cap_per_day` non-OTP SMS and WhatsApp go by email for the rest of the IST day, and SSPL is alerted at 80% and 100% of the cap once per tenant per day. Sign-in OTP limits are unchanged.
- **Pending review (13 R40):** with the trial indexed on any domain, a fake site could be live and in search results before any payment; manual verification (D23) is the remaining guard. To be reviewed with the other pending items.

Supersedes: in 00 Q15 and Pricing Rule #7, the fixed 14-day trial, "platform subdomain only", `noindex` and "notifications need wallet balance from day one"; ADR-0016. Answers 13 OQ5 (again; first answered by D16).

Affects:
- 00 (Q15, §2, §4 Rule #7)
- features F01 (FR-MW-005), F03 (FR-TW-008), F04 (US-3.1), F13 (FR-SA-042, FR-PL-042, FR-PL-062)
- 09 data model (tenant trial settings, trial booking count: done 2026-12-08, TrialEnded state, TrialBookingCount, DailyMessageCount)
- 13 (OQ5, OQ67, OQ68, R40, D16, D26)
- design doc Pricing Rule #7
- ADR-0016, ADR-0026

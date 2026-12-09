# F13 · Plans, billing and metering

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

How tenants pay SSPL: the plan catalogue, commercial settings, metering, server invoices, message charges on the invoice, offer codes, dunning, tenant states and SSPL billing operations at launch.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Notifications, staff, reports, billing with Cowos (was 04 §3.11)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-175 | **Changed v0.7 (00 §C27, 13 D22):** moved to Phase 2. At launch SSPL operates billing in Super Admin (FR-SA-060); the Owner gets every invoice and payment link by email and WhatsApp, and Tenant Admin shows only the status banner of FR-TA-184. In Phase 2 the plan lines below name the tenant's plan from the plan catalogue (FR-SA-020a), which need not be exactly one Fixed and one Usage plan. Billing page (5A): (1) latest server invoice: month, issue date (the 1st), due date (10 days later), amount with GST, status and Pay action, with its lines (Fixed plan: the plan line with days billed when prorated; Usage plan: one line per server meter showing units used and the slab breakdown); (2) "This month so far", starting with one plan line, "Fixed plan · Change" / "Usage plan · Change", or a scheduled switch "Usage plan from 1 Jan · Cancel" (FR-TA-182, DR3-3A), then Usage plan, units per server meter with the slab breakdown and "about ₹<amount> + GST · estimate, final on the 1st", updated daily from the stored estimate (FR-PL-064, 15A); Fixed plan, the month's fee and messages used against each allowance; (4) "0% commission: ₹0 on ₹<bookings> of bookings"; (5) the month's message lines per channel (FR-PL-042; a wallet page comes back only if the wallet does, D27, 13 OQ67); (6) server invoices from SSPL (download PDF), Usage plan invoices with the daily units per meter behind them (FR-PL-068). It never shows another tenant's usage. Each state has a one-line reason and one action (12A): Trial ("Trial ends <date>. No charges during the trial · Choose a plan and add a payment method", Pricing Rules #7, #12), invoice due, PastDue, allowance used up on the Fixed plan ("WhatsApp allowance used · extra messages are charged on your invoice", DR3-7A, changed by D27), Restricted ("Online booking paused until <invoice> is paid · Pay now"). An admin-wide banner appears only when the owner must act. Page order: status line ("Nothing due" or "₹X due by <date> · Pay"), this month's total with the plan line, per-meter or allowance detail with "Last month on the other plan: about ₹<amount>" under it, commission line, invoice history (DR2-1A, DR3-3A). Request meters show raw counts split into page views and booking-app activity, then units; Indian digit grouping; money to paise (DR2-6A). States per Design Review 2 (DR2-3A); below 600px slab lines become stacked rows (DR2-9A). | S | P2 |
| FR-TA-182 | **Changed v0.7 (00 §C23, §C27, 13 D22):** moved to Phase 2. At launch SSPL chooses or switches the tenant's plan in Super Admin (FR-SA-060), with the same rules (from the 1st of the next month, audited, confirmed to the Owner by email). In Phase 2 the screen offers the Public, Active plans of the catalogue (FR-SA-020a), and Usage-type plans only while `usage_plan_enabled` is on (FR-SA-041a). Plan choice and switch (Pricing Rule #12): when adding a payment method (FR-TA-176) the Owner chooses Fixed or Usage on a screen that shows both plans with the prices in force and, after the first month, what last month would have cost on each. Later the Owner can schedule a switch from Billing; it applies from the 1st of the next month, can be cancelled until then, is audited, and is confirmed by email. Only the Owner can change the plan. Design (Design Review 3): plan first, then payment method. Top line "At your trial usage: Usage about ₹X/month · Fixed ₹F/month"; two plain rows, nothing preselected; "Lower for you" only when one plan is more than 20% cheaper; "You can switch from any 1st of the month"; no cards (DR3-2A). States: trial ended without a plan ("Your trial has ended · Choose a plan to keep your site live"; site stays on the platform subdomain and bookings keep working), Manager read-only ("Only the Owner can change the plan"), cancel-switch confirm ("Stay on Usage plan?") (DR3-7A). | S | P2 |
| FR-TA-183 | **Added v0.5 (00 §C19). Changed v0.7 (00 §C27, 13 D22):** moved to Phase 2. At launch SSPL attaches an offer code to the tenant in Super Admin (FR-SA-059, FR-SA-060) and the Owner is told what it gives by email. Cowos offer code: the Owner enters a code from SSPL on the Billing page, after signing in; there is no code field on the public sign-up form (eng review 6, R5-3). Attempts are limited to 5 per hour per tenant, and the setup checklist reminds an Owner in trial that a code can be entered. A refused code gives its reason (not found, used up, expired, paused, or this tenant already has a code). A valid code shows what it gives ("100% off the plan fee and server usage for 6 months, and ₹500 of messages each month"; the message part shows only when the code carries a credit) and, for a 100% code, that no payment method is needed until the free period ends and is applied to server invoices as a discount line (FR-SA-059). The Billing page shows the months left. 30 days and 7 days before the offer ends, the Owner is told the date and the estimated first full invoice. One code per tenant. | S | P2 |
| FR-TA-176 | **Changed v0.7 (00 §C27, 13 D22):** moved to Phase 2. At launch SSPL records how the tenant pays and activates it in Super Admin (FR-SA-060, FR-PL-062). Payment method: the Owner adds or changes how server invoices are paid: Razorpay payment link, or optional UPI Autopay / e-mandate with a ₹5,000 per-tenant maximum and the RBI pre-debit notice. Adding a payment method makes a Trial tenant Active (Pricing Rule #7). Close account with confirmation and export reminder. Choosing and switching plans is FR-TA-182 (Pricing Rule #12). | S | P2 |
| FR-TA-180 | **Changed v0.7 (00 §C27, 13 D22):** moved to Phase 2. **Changed by D27 (ADR-0027, CEO review 5, R5-C2, 2026-12-08):** there is no wallet at launch, and no wallet page in Phase 2 unless 13 OQ67 decides to build the wallet. At launch each message is counted per channel and charged as a line on the monthly invoice (FR-PL-042). The rest of this row is the design to use if the wallet is kept. Notification wallet page: balance; top-up (minimum ₹500, the default); per channel (OTP SMS, other SMS, WhatsApp, email) the month-to-date count, the current slab and the price per message in that slab, from the rate card in force; the wallet transaction list (date, channel, count, slab, price); and a warning when the balance is at or below zero ("Customers now get email-only notifications · Top up"). During the trial, notifications need no wallet balance (D26, 00 §C32). Counts reset at the start of each calendar month (IST) (Pricing Rules #4, #6, #7, R4). Shows "about N days left at this month's rate" and each channel's next price step; alerts the Owner (platform message, not charged) when runway falls below 5 days, once per top-up cycle (DR2-4A). Top-up sheet: "You pay ₹<amount + GST> · You get ₹<amount> of messages", GST invoice per top-up, subject to CA confirmation (DR2-11A). | S | P2 |
| FR-TA-181 | **Changed v0.7 (00 §C27, 13 D22):** moved to Phase 2 (the Owner's usage alert setting). Usage alert: the Owner can set a monthly server amount; when the month-to-date server estimate (FR-PL-064) passes 80% and then 100% of it, the Owner gets one email and one WhatsApp message each (platform messages, not charged) and a banner in Tenant Admin. With no amount set, one alert is sent when the estimate passes last month's server invoice by 50%. Alerts never block the website or bookings (C2-A3). The amount is server usage only, before GST; the setting suggests this month's estimate rounded up to ₹100; month 1 shows "We'll start alerting you after your first bill"; the banner links to "This month so far" and can be dismissed for the month (DR2-5A). | S | P2 |
| FR-TA-184 | **Added v0.7 (00 §C27, 13 D22).** Launch billing banner and Enquiries list, until the Phase 2 screens (FR-TA-112, FR-TA-175 to FR-TA-183) arrive. (1) **Status banner:** Tenant Admin shows a banner only when something needs the Owner's action: trial ending, or an invoice past due. For a Trial tenant it shows "X of N bookings, Y days left" (D26). Each banner gives a one-line reason, the Razorpay payment link where there is something to pay, and "Contact Cowos". The same invoices, payment links and dunning reminders go to the Owner by email and WhatsApp (FR-PL-060, FR-PL-063). (2) **Enquiries [proposed]:** a website contact form (FR-TW-006), an Enquire product or a tour request (FR-BA-021) is sent to the Owner by email and WhatsApp (platform message, not charged) and kept in a read-only list "Enquiries" in Tenant Admin, so nothing is lost. Phase 2 turns these into leads (FR-TA-112, 13 OQ58). | M | P1 |

### Super Admin (was 04 §7)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-SA-020 | **Changed v0.7 (00 §C23, 13 D20):** the version holds the prices of every plan in the plan catalogue (FR-SA-020a), not one Fixed plan. Rate card editor: SSPL creates a rate card version (RateCardVersion) with an effective date on the 1st of a month, for each Fixed fee plan its fee in ₹ excluding GST and its monthly message allowance per channel (OTP SMS, other SMS, WhatsApp, email) (Pricing Rule #12), and, for each meter (server request units, server storage units, OTP SMS, other SMS, WhatsApp, email), a slab table (RateSlab: from unit, to unit, empty on the last slab, price per unit in ₹, excluding GST). A slab price can be ₹0. Validation: every Fixed fee plan in the version has its fee and every allowance set (0 allowed); every meter has a table; slabs in a table are contiguous with no gaps or overlaps; only the last slab is open-ended. Publishing records who published it and when, is audited, and rebuilds the pricing page (FR-MW-013). A version that is in force or past can't be changed; a price change needs a new version from a later 1st. The editor lists all versions with their effective dates. Production launch needs a version in force (Pricing Rules #3, #4, D1). A version can start only on a future 1st of a month, with one version per effective month; versions already used for billing are read-only (CEO review 2, Section 2). Publish is confirmed by typing the effective month (DR2-7A). Drafts (save, duplicate from the version in force, delete), the side-by-side diff and the impact preview re-rating the last complete month for each plan ship before the first price change after launch (CEO review 3, R3-C3). | M | P1 |
| FR-SA-020a | **Added v0.7 (00 §C23, 13 D20).** Plan catalogue: SSPL creates any number of plans instead of exactly two. Each plan has a name, a short description, a type (**Fixed fee** or **Usage**), a billing cycle (monthly, or annual [proposed]; 13 OQ55 assumes monthly plans only at launch), for a Fixed fee plan the fee in ₹ excluding GST and the message allowance per channel, a visibility (Public: shown on the pricing page and offered to tenants; Hidden: assigned by SSPL only), a display order and a status (Draft, Active, Retired). Plans live in a rate card version (FR-SA-020), so a price change takes effect on a 1st and never changes a past bill (Pricing Rule #4). A Retired plan is no longer offered; tenants on it stay on it until they or SSPL move them. Plans differ only in price, never in features: every plan has every feature and there are no plan limits (Pricing Rule #2, FR-PL-061). Usage-type plans are offered and assignable only while `usage_plan_enabled` is on (FR-SA-041a). For a Usage plan, the public description may carry a typical monthly figure entered by SSPL (FR-MW-003) [proposed]. A new plan or price needs no code change and no deploy (NFR-CFG-01). | M | P1 |
| FR-SA-020b | **Added v0.7 (00 §C30, 13 D24).** Add-ons in the plan catalogue: SSPL creates add-ons of type **Dedicated hosting** (name, description, the server and database sizes behind it, seen only by SSPL) or **Custom domain**, each with a monthly price in ₹ excluding GST (can be ₹0), a visibility (Hidden by default: assigned by SSPL) and a status (Draft, Active, Retired). Add-ons live in the rate card version, so a price change takes effect on a 1st. The Custom domain add-on is ₹0 by default and is applied to every tenant with a live custom domain (confirmed 2026-12-08, 13 OQ65). The pack sets no prices. | S | P2 |
| FR-SA-021 | Server invoices: per tenant and across tenants, list server invoices (month, units and slab breakdown per server meter, GST, amount, due date, payment status), download, resend, issue credit notes, and mark an invoice paid (offline); view the payment method or mandate status; view the daily usage behind each invoice (FR-PL-068); extend a trial. List each monthly rating run (FR-PL-060) with month, rate card version, invoices issued and failures; retry a failed run. GST summary export for SSPL's returns. There are no feature tiers, subscriptions or cost shares; plans differ only in price (D1, D20, Pricing Rule #5). **Changed v0.7 (00 §C27):** the other billing actions SSPL takes at launch are in FR-SA-060. | M | P1 |
| FR-SA-022 | **Changed v0.7 (00 §C30):** also shows, per dedicated cell, its actual monthly AWS cost (from the tenant tag) next to its add-on revenue. SSPL cost view: per calendar month, the actual production AWS cost by service (loaded from AWS Data Exports, CUR 2.0, FR-PL-069) and the messaging-provider cost per channel, next to billed revenue (server invoices, message lines included) and the difference. Read-only and visible only to SSPL. It is never used to compute a tenant's bill (Pricing Rule #10). Leads with a 12-month row of billed revenue, actual cost and margin (₹ and %); revenue per meter is shown beside the closest cost lines, labelled "related cost, not exact" (DR2-8A). | M | P1, launch + about 4 weeks (CEO review 3, R3-C2) |
| FR-SA-023 | Dunning dashboard: past due tenants, stage, last reminder, next action (Pricing Rule #8). | M | P1 |
| FR-SA-024 | **Changed 2026-12-08 (D27, ADR-0027, CEO review 5, R5-C2):** message credits: SSPL adds a credit line, with a reason, to a tenant's next server invoice, for example for the R23 credit of a message the provider did not charge SSPL for, or a goodwill credit; every credit is audited and shows as a line on the invoice. There is no wallet to credit or debit at launch. Notification prices are set in the rate card (FR-SA-020) (Pricing Rule #6). | S | P1 |
| FR-SA-042 | **Added v0.7 (00 §C23, 13 D20). Changed by D26, D27 and eng review 8 (2026-12-08).** Commercial settings: SSPL edits, in Super Admin, **trial settings** (trial days, default 14, range 1 to 90; trial bookings, set by SSPL before launch, range 1 to 1,000; grace days, default 30, range 1 to 180; the daily trial message cap `trial_message_cap_per_day` for SMS and WhatsApp together, set by SSPL before launch, range 0 to 1,000, where 0 sends all of them by email; ranges [proposed], and a value outside its range, a blank or a negative number is refused with the setting named), the **heavy-sender threshold** `heavy_sender_monthly_messages` (a tenant's month-to-date messages, all channels, above which SSPL is alerted once per tenant per month; range 1 to 1,000,000), the TrialEnded reminder days (default days 15, 22, 29 and 40 for a full-length trial), the Suspend day (trial days plus grace days, day 45 by default), the server invoice due period (default 10 days), and the dunning stage days (Pricing Rule #8). The wallet floor and the minimum top-up of v0.7 are not used at launch (D27). **Per-tenant overrides:** SSPL can override trial days, trial bookings, grace days and the message cap for one tenant; an override applies to that tenant's running trial and is audited with the old and new values. **Override rule (eng review 8, D3, R5-P1):** the tenant's state is always worked out from its usage and its limits. Lowering a limit to or below the tenant's usage ends the trial at once (Trial → TrialEnded, reason `override`); raising a limit while the tenant is in TrialEnded returns it to Trial and the grace period is forgotten; a tenant that is Active or Suspended is not moved by an override. An override that would end a trial shows a confirm screen naming the tenant and its usage. A change to a global default applies to trials started and invoices issued after it; it is audited and never changes a running trial or an issued invoice (an override is the only way to change a running trial) [proposed]. FR-MW-005, FR-PL-040, FR-PL-042, FR-PL-060, FR-PL-062 and FR-PL-063 read these values; the defaults above are today's values. No code change or deploy is needed to change them (NFR-CFG-01). | M | P1 |
| FR-SA-059 | **Added v0.5 (00 §C19).** Cowos offer codes for tenants: SSPL creates codes with the code text, a discount % (100 = free), what it covers (the plan fee and server usage), a monthly message credit in rupees that is applied as a discount line against the message lines of the invoice each covered month (can be 0; the discount never exceeds the message lines of that month; messages above it are paid by the tenant as usual; CEO review 4, R4-3, changed by D27; applied once per tenant per month inside the rating run, with an alert to SSPL if it fails), the number of months from activation, how many tenants can redeem it (3 to 5 for the launch offer) and the last date to redeem. SSPL can pause a code, and can attach or remove a code on a tenant with a reason (audited). The rating job (FR-PL-060) applies the discount as a line on each server invoice in the covered months, so a 100% code gives a ₹0 invoice. The tenant keeps every feature and the same tenant states, with one difference (CEO review 4, R4-2): a tenant with a valid 100% code becomes Active after the trial without a payment method; it must add one before the covered months end, and with none on file at the end it goes to the same state as a trial that ended unpaid (FR-PL-062). The list shows each code's redemptions, the tenants using it, the months left and the amount waived. **Changed v0.7 (00 §C23, §C27):** a code can be limited to chosen plans [proposed]. At launch SSPL attaches codes to tenants (FR-SA-060); Owner entry on the Billing page comes in Phase 2 (FR-TA-183). | M | P1 |
| FR-SA-060 | **Added v0.7 (00 §C27, 13 D22).** SSPL billing operations at launch: until the Owner's self-serve billing screens arrive in Phase 2 (FR-TA-175, FR-TA-176, FR-TA-181 to FR-TA-183), SSPL operates each tenant's billing from the tenant detail in Super Admin (FR-SA-003). SSPL can: choose or switch the tenant's plan from the plan catalogue (FR-SA-020a), applying from the 1st of the next month and opening the TenantPlanPeriod (Pricing Rule #12); activate the tenant at the end of its trial, moving it from Trial or TrialEnded to Active once it has agreed a plan (FR-PL-062); record how the tenant pays (Razorpay payment link, or UPI Autopay / e-mandate, FR-PL-063); send invoice payment links; and attach or remove an offer code (FR-SA-059). There is no wallet to top up at launch (D27, ADR-0027). Each action is audited and confirmed to the Owner by email (13 R42). Metering, the rate card and plan catalogue, monthly rating, server invoices (message lines included) and dunning run as before. The Owner still gets every invoice, payment link and dunning reminder by email and WhatsApp, each with a Razorpay payment link, and sees the status banner (FR-TA-184). Phase 2 returns plan choice, payment method and offer code entry to the Owner, with the same rules. | M | P1 |

### Platform services (was 04 §8)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-PL-042 | **Changed 2026-12-08 (D27, ADR-0027, CEO review 5, R5-C2; amends ADR-0007):** message counting and charging, with no prepaid wallet at launch. For each message sent, one transaction increments the tenant's MonthlyMeterCount for the channel (OTP SMS, other SMS, WhatsApp, email) and upserts the tenant's per-day count for the channel (DailyMessageCount, one atomic upsert per tenant per channel per day, never one row per message); the price is not taken at send time and no balance can stop a message. Count and daily count commit together or not at all. Counts reset at the start of each calendar month (IST). The monthly rating run (FR-PL-060) charges the messages in arrears: for each channel, the messages above the plan's allowance (a Fixed fee plan) or all messages (a Usage-type plan, only after `usage_plan_enabled` is first turned on) are priced at the slab price for each message's position in the month's count, from the rate card version in force for that month (D7), as one ServerInvoiceLine per channel. A WhatsApp message followed by its SMS fallback counts once on each meter (Pricing Rule #3). **Trial and TrialEnded (D26, 00 §C32):** SMS and WhatsApp are free to the tenant, SSPL bears the cost, and they are capped per IST day by `trial_message_cap_per_day` (FR-PL-040, R5-S1); nothing is billed. **Credit for uncharged messages (R23):** when a delivery report shows the provider did not charge SSPL (a WhatsApp message not delivered within 24 hours, or an SMS rejected by DLT scrubbing before submission), the month's count for the channel goes down by one and a linked credit record keeps the reason; if the month was already invoiced, the next invoice carries a credit line for it (FR-SA-024); duplicate reports credit nothing more; emails are never credited. **Heavy-sender alert:** when a tenant's month-to-date messages (all channels) pass the heavy-sender threshold (FR-SA-042), SSPL is alerted once per tenant per month; the cap, this alert and the invoice lines read the same per-day and per-month counters, none keeps its own. Sign-in OTPs are never stopped by billing: they keep their own limits (NFR-SEC-03, NFR-MT-07). SSPL carries up to a month of message cost per tenant before it is paid (bad-debt risk accepted, 13 R19, OQ67). | M | P1 |
| FR-PL-060 | **Changed by CEO review 5 (R5-C1, R5-C2, 2026-12-08):** at launch the run writes Fixed fee plan lines, add-on lines, one message line per channel with messages above the allowance (FR-PL-042, D27), offer code discount lines (the discount on message lines is the offer code's monthly message credit) and credit lines for uncharged messages (R23); the Usage-type per-meter server rating and its invoice lines described below are built before `usage_plan_enabled` is first turned on, which is after launch, and the flag stays off and locked until then (TODOS.md "Server-meter rating before the Usage plan is switched on"); daily metering of server units still runs for every tenant. A rating run that fails alerts SSPL (alarm, F13 Flow 5d). **Changed v0.7 (00 §C30):** one ServerInvoiceLine per add-on the tenant had that month (TenantAddOnPeriod): its monthly price × billable days ÷ days in the month, like a Fixed fee plan; a ₹0 add-on adds no line. While a tenant is on dedicated hosting, its server usage meters are recorded but not billed on a Usage plan [proposed]. **Changed v0.7 (00 §C23, §C27):** plans come from the plan catalogue (FR-SA-020a) and are rated by their type; the due period is a setting (FR-SA-042); at launch the plan periods are opened by SSPL (FR-SA-060). Annual plans stay [proposed] (13 OQ55). Server rating and invoicing (MonthlyRating job): on the 1st (IST), for the previous calendar month, write one ServerInvoice per tenant according to the plan it was on that month (TenantPlanPeriod, Pricing Rule #12). **Usage-type plan:** sum the tenant's UsageDaily units per server meter (request units; storage units as the average of the daily snapshots), leaving out days the tenant was in Trial, and apply the telescopic slabs of the rate card version in force for that month: one ServerInvoiceLine per server meter (units, slab breakdown with units and price per slab, amount). **Fixed fee plan:** one ServerInvoiceLine for the plan (the plan's fee in the rate card version in force × billable days ÷ days in the month, where billable days are days in Active, PastDue or Restricted; a full month needs no division). GST added (BRD §7.4), due after the invoice due period (default 10 days, FR-SA-042), sent to the Owner by email and WhatsApp. The job is idempotent per tenant and month; a failed run alerts SSPL and can be retried from Super Admin (FR-SA-021). Tables: Meter, UsageDaily, RateCardVersion, RateSlab, TenantPlanPeriod, ServerInvoice, ServerInvoiceLine. If any Active, PastDue or Restricted day of the month has no TenantPlanPeriod, that tenant's invoice is held, SSPL Finance is alerted with the tenant and the days, the owner sees "Invoice delayed · we're checking", and rating retries daily after the period is repaired; it never guesses a plan (CEO review 3, R3-E1). Before rating Usage plan tenants, every IST day of the month must have a completed run for each metering source (log job, storage snapshot); otherwise their invoices are held, SSPL Finance is alerted and rating retries daily; invoices issued after the 1st say why; reruns are idempotent (C2-A2). | M | P1 |
| FR-PL-062 | Tenant state machine (Trial → TrialEnded → Active → PastDue → Restricted → Suspended → PendingDeletion → Deleted; Cancelled path) controls site serving, booking acceptance and admin capabilities. **Changed v0.7 (00 §C23, §C27):** the trial length and the TrialEnded days are settings (FR-SA-042; the values below are the defaults), and at launch the move to Active is made by SSPL (FR-SA-060); the states themselves don't change. Sign-up creates the tenant in Trial (FR-MW-005). **Changed by D26 (00 §C32):** a Trial tenant works exactly like a subscribed tenant (publishes on a Cowos address or its own domain, indexed; SMS and WhatsApp free to it up to a daily cap, FR-PL-042) and nothing is billed. It moves to TrialEnded at the first of: its trial booking count reached (a booking a customer makes in its booking app counts once, the first time it is Confirmed, and cancelled and no-show bookings stay counted; Held, AwaitingPayment, unaccepted Requested, Expired and Declined bookings, and bookings entered by staff, never count; 00 §C32, R5-D1) or its trial days passed, or SSPL lowers a limit to or below its usage (eng review 8, D3). The count is kept by one unique key per (tenant, booking) and one conditional update `WHERE state = 'Trial'` (09 TrialBookingCount), so a booking counts once and the tenant leaves Trial once, however many bookings are confirmed together. TrialEnded is the grace period: it lasts the tenant's grace days, then the tenant moves to Suspended (website and booking app offline, data kept); reminder days when the trial ends early are 13 OQ68. Raising a limit while the tenant is in TrialEnded returns it to Trial (eng review 8, D3, FR-SA-042). Every move out of Trial raises one `TrialEnded{reason: bookings|days|override}` event with the reason stored on the tenant (09 trial_ended_reason); a daily sweep job moves tenants whose trial days have passed, and an alarm fires when the sweep falls behind (Flow 5d). The text below gives the defaults for a full-length trial. At launch, when the tenant has agreed a plan, SSPL activates it in Super Admin, which moves it from Trial (or TrialEnded) to Active and opens its first TenantPlanPeriod (FR-SA-060, Pricing Rule #12); from Phase 2 the Owner does this by adding a payment method and choosing a plan (FR-TA-176, FR-TA-182), with the same rules. On day 15 without a plan the tenant moves to TrialEnded: site and bookings stay live on the platform subdomain, nothing is billed, reminders go by email and WhatsApp on days 15, 22, 29 and 40, and on day 45 it moves to Suspended (data kept, BRD §7.3); activation with a plan returns it to Active at once (eng re-review, D2). Unpaid server invoices move a tenant through PastDue, Restricted and Suspended on the BRD §7.3 schedule (FR-PL-063); payment returns it to Active. Super Admin suspends and reinstates manually (FR-SA-011). Every state change raises one TenantStateChanged event (FR-PL-012) and, in the same transaction, closes the current TenantStateHistory row and opens the next; billing reads billable days from that history (eng review 5, D2) (Pricing Rules #7, #8). | M | P1 |
| FR-PL-063 | Server invoice collection and dunning: each ServerInvoice is paid by Razorpay payment link, or by optional UPI Autopay or e-mandate with a ₹5,000 per-tenant maximum and the RBI pre-debit notice. Billing is monthly in arrears. **Changed v0.7 (00 §C23, §C27):** the due period and dunning stage days are settings (FR-SA-042); at launch SSPL records the payment method (FR-SA-060) and the Owner gets each invoice and reminder by email and WhatsApp with a Razorpay payment link. Unpaid invoices follow the dunning schedule with automatic PastDue, Restricted and Suspended moves (BRD §7.3); the dunning dashboard shows each tenant's stage (FR-SA-023) (Pricing Rules #5, #8). | M | P1 |
| FR-PL-064 | ChargeEstimateService: once a day after the usage jobs (FR-PL-066, FR-PL-067), rate each tenant's month-to-date server units with the rate card version in force and store the estimate per meter with its slab breakdown. For a tenant on a Fixed fee plan, store the same figure as "cost on a Usage plan" for the plan comparison and the SSPL cost view; its bill is the fee. Days in Trial are left out. The billing page (FR-TA-175, Phase 2 from v0.7) and Super Admin read the stored value (Pricing Rules #5, #12, 15A). | M | P1 |
| FR-PL-065 | Removed in v0.3 (pricing JSON with "last month's actual" share replaced: the pricing page shows the rate card, FR-MW-013, Pricing Rule #4). | – | – |
| FR-PL-066 | Request metering: CloudFront standard logs for the tenant website and booking-app hosts are delivered to S3; a daily job maps each request's host (platform subdomain or verified custom domain) to its tenant and adds the count for that IST day to UsageDaily (request meter). API calls are counted from the same logs: `/api/*` requests on those hosts (R22); Tenant Admin, Super Admin and support traffic is not metered. Only responses with status 2xx or 304 count; redirects, client errors and server errors are not billed (R21). Requests blocked by WAF and SSPL's own health checks and monitoring are not counted. Requests whose host maps to no tenant are not counted. Each request is counted once (Pricing Rule #3). Only HTML document requests (page views) count from the logs; images, CSS, JS, fonts and other static files are not counted, so 1 unit = 1,000 page views and API calls (CEO review 2, C2-A1). There is no in-process API counter (R22). | M | P1 |
| FR-PL-067 | Storage metering: once a day, a job records each tenant's stored media and files in GB to UsageDaily (storage meter). Monthly storage units are the average of the month's daily snapshots; 1 storage unit = 1 GB-month (Pricing Rule #3). | M | P1 |
| FR-PL-068 | Usage detail: UsageDaily (tenant, meter, date, units) is kept for every meter, including notification counts rolled up from DailyMessageCount, so the Owner can see the daily usage behind each server invoice and message line (FR-TA-175) and SSPL can answer billing questions (FR-SA-021) (Pricing Rule #5). | M | P1 |
| FR-PL-069 | SSPL cost import: each month, load AWS Data Exports (CUR 2.0) from the production account and the messaging providers' charges into PlatformCostMonth for the SSPL cost view (FR-SA-022). This data is never used to bill tenants (Pricing Rule #10). | M | P1, launch + about 4 weeks (CEO review 3, R3-C2) |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.1 Add a payment method to go Active** (FR-TA-176, FR-PL-062, FR-PL-063) · (Phase 2, v0.7 C27)
At launch SSPL activates the tenant and records how it pays (US-10.18).
As a trial tenant, I want to add a payment method so that my site stays live after the free period. (Changed by D26, 00 §C32: a Trial tenant can already use its own domain and is indexed.)
- **Given** I'm in Trial, **when** I add a custom domain, **then** it works as it does for any tenant, with no payment method needed and my site indexed (D26, 00 §C32 replaced the Trial lock on custom domains).
- **Given** I'm in Trial, **when** I add a payment method (Razorpay payment link details, or UPI Autopay / e-mandate with a ₹5,000 maximum), **then** my tenant becomes `Active` straight away; my first server invoice arrives on the 1st of the next month, for the server units used since I became Active (Pricing Rules #5, #7).

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.2 Transparent billing page** (FR-TA-175, FR-PL-064, FR-PL-068, FR-MW-003) · (Phase 2, v0.7 C27)
At launch the Owner gets each server invoice by email and WhatsApp, with units per meter and the slab breakdown on a Usage plan (US-9.6), and sees the status banner (US-9.11).
As a tenant owner, I want to see exactly what I'm paying for so that I trust Cowos.
- **Given** I open Billing, **when** the page loads, **then** I see my latest server invoice (issued on the 1st, due date, amount with GST, status) with one line per server meter showing units and the slab breakdown, "0% commission: ₹0 on ₹3,42,000 of bookings" and my message lines per channel, but never another tenant's usage (5A, Pricing Rule #5).
- **Given** it's mid-month, **when** I open Billing, **then** I see month-to-date units per server meter with the slab breakdown and "This month so far: about ₹<amount> + GST · estimate, final on the 1st", updated daily (15A).
- **Given** I want to check an invoice line, **when** I open the invoice, **then** I see the daily units per meter behind it (FR-PL-068).

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.3 Restricted after non-payment** (FR-PL-062, FR-PL-063, FR-PL-012)
As SSPL, I want to restrict, not break, a non-paying tenant so that their customers aren't harmed.
- **Given** a tenant's server invoice is 8 days past due, **when** the daily billing job runs, **then** the tenant moves to `Restricted`: the website stays live with every Book CTA switched to "Call / WhatsApp to book" within about 2 minutes and no billing mention to visitors, the booking app home shows the same contact options, existing customers can still view, cancel and download invoices, and the Owner gets email + WhatsApp (10A, R11).
- **Given** the tenant pays, **when** payment is confirmed, **then** state returns to `Active` within 1 minute, online booking resumes, and Book CTAs are restored.

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.4 Suspension and data retention** (FR-PL-062, FR-PL-071, FR-SA-052)
As a tenant owner who stopped paying, I want my data kept for a while so that I can come back or take it with me.
- **Given** I'm 22 days past due, **when** the billing job runs, **then** my website shows a page in my theme with my name, address, phone, WhatsApp and "Online booking is temporarily unavailable", and I can still pay by the invoice's payment link (also in the status banner, US-9.11) and log in to export (10A, C27).
- **Given** I've been suspended for 90 days, **when** the retention job runs after 3 reminder emails, **then** personal data and content are deleted, tax invoices are archived per retention rules, and SSPL keeps an audit record of the deletion.

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.5** Removed in v0.3 (end of the pilot free year removed with the pilot programme; every tenant's server usage is billed once it becomes Active, Pricing Rule #7).

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.6 Slab-priced server invoice** (FR-PL-060, FR-PL-066, FR-PL-067, FR-TA-175)
As a tenant owner, I want my server usage priced in slabs like an electricity bill so that I can check every line.
- **Given** the request-unit slabs in force for October are units 1–100 at ₹0 and 101 upwards at ₹P per unit, and I used 250 request units in October, **when** the invoice is issued on 1 November, **then** the request line shows 100 units × ₹0 and 150 units × ₹P, GST is added, and the due date is 11 November (Pricing Rules #4, #5).
- **Given** SSPL published a new rate card effective 1 November, **when** October is invoiced, **then** the October version is used.
- **Given** my stored media and files were 2 GB for the first 15 days and 4 GB for the last 16 days of a 31-day month, **when** the month is rated, **then** my storage units are the average of the daily snapshots, about 3.03 GB-month (Pricing Rule #3).
- **Given** WAF blocked 5,000 requests to my site, **when** request units are counted, **then** those requests are not counted, nor are SSPL's health checks and monitoring (Pricing Rule #3).
- **Given** I was in Trial from 3 to 16 October and became Active on 17 October, **when** October is invoiced, **then** only units from 17 October onwards are billed (Pricing Rule #7).

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.8 Choose the Fixed plan** (FR-TA-182, FR-PL-060, FR-PL-062, FR-TA-175, FR-SA-020, FR-MW-002) · (Phase 2, v0.7 C27)
At launch SSPL sets the plan and the Fixed plan invoice rules are tested in US-10.18. What the pricing page shows at launch is in US-10.15 (C24); with `usage_plan_enabled` off it shows no Usage column.
As a tenant owner, I want one flat monthly fee with unlimited use so that my bill is the same every month.
- **Given** the rate card in force has a Fixed plan fee of ₹F and allowances of 1,000 WhatsApp, 500 SMS and 5,000 emails a month, **when** I visit the pricing page, **then** I see a "Start free trial" button and one comparison table with sample spaces as rows and Fixed ("₹F/month · unlimited website and booking-app traffic · includes 1,000 WhatsApp, 500 SMS, 5,000 emails a month") and Usage as columns, the cheaper cell in each row marked "Lower" (Pricing Rule #12, DR3-1A, DR3-9A).
- **Given** my trial is running, **when** I add a payment method and choose Fixed on 17 October (a 31-day month), **then** I become Active and October's invoice on 1 November has one line, "Fixed plan, 15 of 31 days" at ₹F × 15 ÷ 31, plus GST, with no server meter lines.
- **Given** I'm on Fixed for all of November and my website had 3 million page views, **when** November is invoiced, **then** the invoice is exactly ₹F + GST.
- **Given** I've sent 1,000 WhatsApp messages this month on Fixed, **when** the 1,001st is sent, **then** it is counted and charged as a WhatsApp line on my next invoice at the Usage plan slab price for that count, and Billing shows "WhatsApp allowance used · further messages are charged on your invoice" (D27).
- **Given** I was Suspended from 22 to 30 November, **when** November is invoiced, **then** the Fixed plan line covers 1–21 November only.

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.9 Switch plans** (FR-TA-182, FR-TA-175, FR-PL-060) · (Phase 2, v0.7 C27)
At launch SSPL switches the plan for the Owner, from the 1st of the next month (US-10.18).
As a tenant owner, I want to move between Fixed and Usage when my business changes so that I always pay the better way.
- **Given** I'm on Usage, **when** I open Billing after my first full month, **then** I see "Last month on the Fixed plan: about ₹<amount>" next to what I paid.
- **Given** I'm on Usage, **when** I choose "Switch to Fixed" on 12 December, **then** Billing shows "Fixed plan from 1 January", I get a confirmation email, and December is still billed on Usage.
- **Given** a switch is scheduled, **when** I cancel it before 1 January, **then** I stay on Usage.
- **Given** I'm a Manager, **when** I open Billing, **then** I can't change the plan.

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.7 Message charges on the invoice, with slab prices** (FR-PL-042, FR-PL-040, FR-PL-060, FR-SA-059, FR-SA-060) · Changed 2026-12-08 (D27, ADR-0027, CEO review 5, R5-C2: no prepaid wallet at launch)
As a tenant owner, I want each message priced by my monthly count so that I know what notifications cost.
- **Given** the WhatsApp slabs are messages 1–500 at ₹A and 501 upwards at ₹B, my plan includes no WhatsApp messages, and I sent 600 WhatsApp messages in October, **when** October is rated on 1 November, **then** the invoice has one WhatsApp line with 500 messages × ₹A and 100 messages × ₹B, GST is added, and nothing was taken from any balance when the messages were sent (Pricing Rules #4, #6, D27). SSPL sees the month-to-date count and current slab per channel in Super Admin; the Owner's page for it is Phase 2.
- **Given** my Fixed plan includes 1,000 WhatsApp messages a month, **when** I send 1,000 messages in a month, **then** the invoice has no WhatsApp line; **when** I send 1,001, **then** it has one line for message 1,001 at the slab price for that count (US-9.8).
- **Given** a WhatsApp message fails and its SMS fallback is sent, **when** both are counted, **then** each counts once on its own meter (Pricing Rule #3).
- **Given** my WhatsApp count is far above my allowance, **when** a booking confirmation is due by WhatsApp, **then** it is sent by WhatsApp and counted: no balance can stop it, and the charge is on my next invoice (D27).
- **Given** it is the last day of the month, **when** a customer signs in by phone OTP, **then** the OTP is sent and counted on the OTP SMS meter, and it is a line on the invoice like any other message; sign-in is never stopped by billing (D27, Pricing Rule #6).
- **Given** a new calendar month starts (IST), **when** the first message of the month is sent on any channel, **then** it is priced at that channel's slab 1.
- **Given** two WhatsApp notifications are sent at the same moment, **when** both are counted, **then** the month's count rises by exactly two and the day's count by exactly two, each inside the transaction of its own message, and neither is lost or counted twice (D27, R4).
- **Given** a WhatsApp message was not delivered within 24 hours and the provider did not charge SSPL, **when** the delivery report arrives before the month is invoiced, **then** the month's count goes down by one and the message is not billed; **when** it arrives after the invoice was issued, **then** the next invoice has a credit line for it; a duplicate report credits nothing more (R23, FR-PL-042).
- **Given** my offer code gives ₹500 of messages a month and my message lines for the month are ₹800, **when** the month is rated, **then** the invoice shows the message lines and a ₹500 discount line; with ₹300 of message lines the discount is ₹300 (R4-3, D27).

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.10 Be warned about rising usage** (FR-TA-181) · (Phase 2, v0.7 C27) · **Draft, not approved**
As an owner, I want an alert when my usage climbs so that the bill doesn't surprise me.
- **Given** I set ₹1,000, **when** the month's estimate passes ₹800 and then ₹1,000, **then** each time I get one email, one WhatsApp message and a banner, none charged to me.
- **Given** I set nothing, **when** the estimate passes last month's invoice by 50%, **then** I get one alert.
- **Given** any alert, **when** it fires, **then** my website and bookings keep working.

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.11 See what needs action on my account** (FR-TA-184, FR-SA-060) · Added v0.7 · **Draft, not approved**
As a tenant owner, I want a banner when my trial or invoice needs action so that I can pay or ask Cowos without hunting for a billing page.
- **Given** my trial is in its last days (daily reminders from day 10, BRD §7.3), **when** I open the Tenant Admin, **then** a banner shows the trial end date and "Contact Cowos" to agree a plan.
- **Given** my trial has ended and I haven't agreed a plan, **when** I open the Tenant Admin, **then** the banner says "Your trial has ended" with the date my site pauses (day 45 by default, FR-SA-042) and "Contact Cowos".
- **Given** my server invoice is past due, **when** I open the Tenant Admin, **then** the banner shows the amount, the due date and the invoice's Razorpay payment link.
- **Given** nothing needs action, **when** I open the Tenant Admin, **then** no banner shows, and there is no Billing or plan page in the menu (Phase 2, C27).
- **Given** I'm Staff, **when** I sign in, **then** I don't see the banner's amounts or payment links [proposed].

<!-- E10 · Super Admin and support -->
**US-10.7 Edit the rate card** (FR-SA-020, FR-MW-003, FR-MW-013)
As SSPL, I want to set slab prices per meter in one place so that tenant bills, message lines and the pricing page all use the same prices.
- **Given** I create a version effective 1 January with a slab table for each of the six meters (server request units, server storage units, OTP SMS, other SMS, WhatsApp, email), **when** I publish it, **then** the publish is audited with my name, its prices apply from 1 January (the pricing page shows Fixed fee plans' fees but never units or slab tables, C24), and December's invoices, message lines included, still use the December version (Pricing Rule #4).
- **Given** a slab table with a gap or an overlap, or more than one open-ended slab, **when** I publish, **then** it is rejected with the meter and the slab named.
- **Given** slab 1 for email is 1–1,000 at ₹0, **when** I publish, **then** it is accepted as a free allowance.
- **Given** a version already in force, **when** I try to change a price in it, **then** I can't; I create a new version from a later 1st.

<!-- E10 · Super Admin and support -->
**US-10.9 Give an early tenant a free period** (FR-SA-059, FR-SA-060) · Added v0.5 · changed v0.7 (C27): at launch SSPL attaches the code; the Owner enters codes from Phase 2 (FR-TA-183)
As SSPL, I want to give the first few tenants a code that makes Cowos free for some months so that they join early.
- **Given** I created the code LAUNCH5 for 100% off, 6 months and 5 tenants, **when** I attach it to a tenant in Super Admin, **then** the Owner gets an email saying "100% off the plan fee and server usage for 6 months", the action is audited, and that month's server invoice is ₹0 with a discount line.
- **Given** 5 tenants have redeemed LAUNCH5, **when** I attach it to a sixth, **then** it is refused with "This code has been fully used".
- **Given** LAUNCH5 is limited to chosen plans [proposed], **when** I attach it to a tenant on another plan, **then** it is refused with the reason (C23).
- **Given** a tenant's free period ends in 30 days, **when** the day comes, **then** the Owner is told the end date and the estimated first full invoice.

<!-- E10 · Super Admin and support -->
**US-10.8 Compare cost with billed revenue** (FR-SA-022, FR-PL-069) · Launch + about 4 weeks (CEO review 3, R3-C2)
As SSPL, I want actual AWS and messaging-provider cost next to billed revenue each month so that I can set slab prices.
- **Given** last month's CUR 2.0 data and provider charges are loaded, **when** I open the cost view, **then** I see production AWS cost by service, messaging cost per channel, billed server and message revenue, and the difference; no tenant's bill is computed from this view (Pricing Rule #10).

<!-- E10 · Super Admin and support -->
**US-10.12 Run billing follow-up** (FR-SA-021, FR-SA-023, FR-SA-024 S) · **Draft, not approved**
As SSPL finance, I want invoices, dues and message credits in one place so that money is collected correctly.
- **Given** a monthly rating run with a failure, **when** I retry it, **then** the missing invoice is issued and none is duplicated.
- **Given** an offline payment, **when** I mark the invoice paid, **then** the tenant leaves dunning and the action is audited.
- **Given** past-due tenants, **when** I open dunning, **then** I see each one's stage, last reminder and next action.
- **Given** I add a message credit with a reason to a tenant's next invoice, **when** that invoice is issued, **then** it shows a credit line with the reason, and the action is audited (FR-SA-024, D27).

<!-- E10 · Super Admin and support -->
**US-10.15 Manage the plan catalogue and the Usage plan flag** (FR-SA-020, FR-SA-020a, FR-SA-041a, FR-MW-013, FR-PL-061, NFR-CFG-01) · Added v0.7 · **Draft, not approved**
As SSPL, I want to create and change plans in Super Admin so that a new plan or a new price never needs a code change or a deploy.
- **Given** I create a Fixed fee plan with a name, a short description, a monthly fee of ₹F excluding GST, a message allowance per channel, visibility Public and status Draft, **when** I add it to a rate card version that takes effect on a 1st and publish that version, **then** from that 1st the plan is offered to tenants and shown on the pricing page with its fee and what is included in plain words, with no deploy.
- **Given** a plan in a rate card version already in force, **when** I try to change its fee, **then** I can't; I create a new version from a later 1st, and no past bill changes (Pricing Rule #4).
- **Given** I set a plan to Hidden, **when** a visitor opens the pricing page, **then** the plan isn't shown, and I can still assign it to a tenant.
- **Given** I retire a plan that tenants are on, **when** the change saves, **then** those tenants stay on it until SSPL moves them, and no other tenant can be put on it.
- **Given** I create or edit a plan, **when** I look for features or limits to set, **then** there are none: every plan has every feature (Pricing Rule #2, FR-PL-061).
- **Given** I choose a billing cycle, **when** the plan form opens, **then** Monthly is offered; annual plans stay [proposed] until 13 OQ55 is answered.
- **Given** `usage_plan_enabled` is off, **when** a visitor opens the pricing page or I assign a plan to a tenant, **then** no Usage-type plan is shown or offered, tenants already on a Usage plan stay on it [proposed], and metering keeps running for every tenant (Pricing Rule #10).
- **Given** the flag is on, **when** a visitor opens the pricing page, sign-up or the help centre, **then** a Usage plan shows its name, its description and, if I entered one, a typical monthly range [proposed], and never request units, storage units, meter definitions or slab tables (C24, 13 OQ56).
- **Given** I change a plan or turn the flag on or off, **when** the change saves, **then** the audit log records my name, the time, the old value and the new value.

<!-- E10 · Super Admin and support -->
**US-10.16 Edit trial and billing settings** (FR-SA-042, NFR-CFG-01) · Added v0.7 · **Draft, not approved**
As SSPL, I want trial and billing values to be settings so that I can change them without a code change.
- **Given** no setting has been changed, **when** I open the trial and billing settings, **then** I see the defaults: trial days 14, grace days 30, TrialEnded reminders on days 15, 22, 29 and 40, Suspended on day 45 (trial days plus grace days), invoices due in 10 days, the dunning stage days (Pricing Rule #8), and the trial bookings, the daily trial message cap and the heavy-sender threshold as set by SSPL before launch.
- **Given** I enter 0 trial days, a negative number of grace days, a blank number of trial bookings, or a message cap above 1,000, **when** I save, **then** it is refused with the setting and its allowed range named, and nothing is saved (FR-SA-042).
- **Given** I raise the heavy-sender threshold, **when** a tenant's month-to-date messages next pass the old value but not the new one, **then** no alert is sent; **when** they pass the new value, **then** SSPL is alerted once for that tenant that month (FR-PL-042).
- **Given** I change the trial length, **when** a tenant signs up after the change, **then** its trial uses the new length, and tenants already in Trial keep their end date [proposed].
- **Given** I change the invoice due period, **when** the next invoices are issued, **then** they use the new period, and invoices already issued keep their due date [proposed].
- **Given** I save any change, **when** I open the audit log, **then** it shows my name, the time, the old value and the new value.

<!-- E10 · Super Admin and support -->
**US-10.18 Operate a tenant's plan and payments from Super Admin** (FR-SA-060, FR-SA-059, FR-PL-060, FR-PL-062, FR-SA-024) · Added v0.7 · **Draft, not approved**
As SSPL, I want to set a tenant's plan, activate it and record its payments in Super Admin so that billing runs at launch without self-serve billing screens in the Tenant Admin.
- **Given** a tenant in Trial or TrialEnded has agreed a plan, **when** I choose the plan, record how it pays (Razorpay payment link, or UPI Autopay / e-mandate with a ₹5,000 maximum) and activate it, **then** the tenant becomes `Active` at once, the plan starts that day, custom domains and indexing unlock, the Owner gets an email confirming the plan, and the action is audited with my name (Pricing Rules #7, #12).
- **Given** I activated a tenant on a Fixed fee plan on 17 October (a 31-day month), **when** October is invoiced on 1 November, **then** the invoice has one line, "<plan name>, 15 of 31 days" at ₹F × 15 ÷ 31, plus GST, with no server meter lines.
- **Given** a tenant on a Fixed fee plan has used its WhatsApp allowance for the month, **when** the next WhatsApp message is sent, **then** it is counted and charged on the invoice at the Usage plan WhatsApp slab price for that count (D27).
- **Given** an Active tenant, **when** I switch its plan on 12 December, **then** the new plan applies from 1 January, December is billed on the old plan, the Owner gets an email, and I can cancel the switch before 1 January.
- **Given** `usage_plan_enabled` is off, **when** I choose a plan for a tenant, **then** no Usage-type plan is offered (US-10.15).
- **Given** an invoice is issued, **when** it is sent, **then** the Owner gets it by email and WhatsApp with a Razorpay payment link, and paying the link marks the invoice paid.
- **Given** the Owner asks to top up, **when** I look for a wallet top-up action in the tenant's detail, **then** there is none: messages are charged on the invoice, and the wallet comes back only if 13 OQ67 decides so (D27).

<!-- E10 · Super Admin and support -->
**US-10.19 Price dedicated hosting and custom domains as add-ons** (FR-SA-020b, FR-PL-060, NFR-CFG-01) · Added v0.7 · Phase 2 · **Draft, not approved**
As SSPL, I want to define dedicated hosting sizes and a custom domain charge with prices I set so that tenants who need more pay for it without a code change.
- **Given** I create a Dedicated hosting add-on "Medium" with a monthly price in a draft rate card version, **when** the version takes effect on the 1st, **then** I can assign "Medium" to a tenant and tenants can't see or choose it themselves.
- **Given** a tenant has "Medium" from the 10th of a 30-day month, **when** the month is rated, **then** its server invoice has a "Dedicated hosting · Medium" line for 21 days, plus its plan's lines.
- **Given** the Custom domain add-on is ₹0, **when** a tenant's own domain is live, **then** its invoice has no custom domain line.

<!-- E10 · Super Admin and support -->
**US-10.20 Count the trial milestone safely and override it for one tenant** (FR-PL-062, FR-SA-042, 09 TrialBookingCount) · Added 2026-12-08 (CEO review 5 T2, R5-D1; eng review 8 D3, T13) · **Draft, not approved**
As SSPL, I want a trial to end exactly once, on the right trigger, so that a tenant is neither ended by accident nor kept free by accident.
- **Given** a tenant in Trial with 10 trial bookings and 9 counted, **when** a customer's 10th booking is Confirmed, **then** the tenant moves to TrialEnded once with reason `bookings`, the Owner gets one "trial ended" notice, and the tenant list shows the reason.
- **Given** a script starts 50 checkouts on a trial tenant and abandons them, **when** the holds expire, **then** `trial_bookings_used` is still 0 and the tenant is still in Trial (hostile QA test, R5-D1).
- **Given** a booking is Confirmed and then cancelled or marked no-show, **when** the count is read, **then** it still counts once; **given** the same booking is Confirmed again, **then** it is not counted twice (unique key per tenant and booking); **given** staff enter a booking in Tenant Admin, **then** it is not counted.
- **Ordering test 1, "two confirmations at the limit":** **given** the count is 9 of 10, **when** two bookings reach Confirmed together and each is paused just before its conditional update and then released, **then** both are counted, the tenant moves to TrialEnded exactly once, and exactly one notice and one `TrialEnded` event are raised.
- **Ordering test 2, "override while a booking confirms":** **given** the count is 9 of 10, **when** SSPL raises the limit to 15 while a booking is paused mid-confirm and then released, **then** the tenant stays in Trial with a count of 10 of 15; **when** SSPL lowers the limit to 9 in the same situation, **then** the tenant ends exactly once.
- **Ordering test 3, "sweep and a booking on the last day":** **given** the trial days pass in the same second a booking confirms, **when** the day sweep and the booking transaction run with controlled pause and release points, **then** the tenant is in TrialEnded once (reason `days`) and the booking is still counted, because counting never needs `state = 'Trial'`.
- **Override table, used 6 of 10 bookings:** lower the limit to 5, then the trial ends at once (reason `override`) behind a confirm screen; lower to 6, ends at once; lower to 7, the tenant stays in Trial. **Given** a tenant in TrialEnded because the limit was reached, **when** SSPL raises the limit above its usage, **then** it returns to Trial, its grace end is cleared and the change is audited. **Given** a tenant in TrialEnded because its days passed, **when** SSPL raises the booking limit, **then** it stays in TrialEnded. **Given** an Active or Suspended tenant, **when** SSPL changes a trial limit, **then** its state does not change.
- **Given** the sweep job is stopped for a day, **when** the lag passes its threshold, **then** the alarm fires, and when the job restarts the overdue trials end (chaos test, Flow 5d).
- **Given** a trial tenant that signed up before D26 has no booking limit stored, **when** its state is evaluated, **then** only the days rule applies.

<!-- E10 · Super Admin and support -->
**US-10.21 Keep the Usage plan flag locked off at launch and alert on heavy senders** (FR-SA-041a, FR-SA-020a, FR-PL-060, FR-PL-042) · Added 2026-12-08 (CEO review 5 R5-C1, R5-C2; eng review 8 T13) · **Draft, not approved**
As SSPL, I want the launch flag values enforced and tested so that nothing unfinished is switched on.
- **Flag-off matrix, `usage_plan_enabled` off (launch):** the pricing page shows no Usage plan; the plan list in Super Admin offers no Usage-type plan; assigning one is refused; metering of server units still runs for every tenant; the monthly rating run writes Fixed fee, message, offer and credit lines and no per-meter server line; and turning the flag on is refused with "Server-meter rating isn't built yet" until the rating ships (R5-C1) [proposed].
- **Flag-on matrix (after rating ships):** a Usage-type plan is shown and assignable; the rating run writes one line per server meter with the slab breakdown; public pages still show no units or slabs (C24).
- **Given** a tenant's month-to-date messages pass the heavy-sender threshold, **when** the alert job runs, **then** SSPL gets one alert for that tenant that month; **given** the job fails, **then** the failure alarm fires.
- **Given** `manual_verification_required` is on at launch, **when** a tenant's first publish is attempted, **then** it goes to the manual queue (D23).

## User flows

### Flow 5 · Metered billing and tenant states

Flow 5a shows the tenant states. Flow 5b shows how server usage becomes a monthly invoice. Flow 5c shows how each message is counted and charged on the invoice (D27). All of it runs from launch except the per-meter slab rating of server usage in Flow 5b, which is built before the Usage plan is first switched on (CEO review 5, R5-C1) (Pricing Rules #3 to #8).

### Flow 5a · Tenant states: trial → active → unpaid server invoice → restriction → suspension → deletion

```mermaid
stateDiagram-v2
    [*] --> Trial: self-serve sign-up
    Trial --> Active: plan agreed and payment method recorded (SSPL in Super Admin at launch)
    Trial --> TrialEnded: trial bookings or trial days reached, or a limit lowered to usage (D26, D3)
    TrialEnded --> Trial: SSPL raises a limit above usage (D3)
    TrialEnded --> Active: plan agreed and payment method recorded (SSPL at launch)
    TrialEnded --> Suspended: grace days over (day 45 by default)
    Active --> PastDue: server invoice unpaid on due date
    PastDue --> Active: paid
    PastDue --> Restricted: day 8
    Restricted --> Active: paid
    Restricted --> Suspended: day 22
    Suspended --> Active: paid
    Suspended --> PendingDeletion: 90 days suspended
    Active --> Cancelled: owner closes account
    Cancelled --> Active: owner reopens
    Cancelled --> PendingDeletion: 90 days after period end
    PendingDeletion --> Deleted: purge job (tax records archived)
    Active --> SuspendedByAdmin: FR-SA-011 suspend (reason, audited)
    SuspendedByAdmin --> Active: Super Admin reinstates
    Deleted --> [*]
```

Key rules:
- Sign-up creates the tenant in Trial: the full product, until its trial bookings or its trial days (14 by default) are reached, whichever comes first (D26, 00 §C32). In Trial, server usage is not billed, and SMS and WhatsApp are free to the tenant up to a daily cap (R5-S1). Choosing a plan and recording a payment method makes the tenant Active (Pricing Rule #7). At launch SSPL does this in Super Admin when the Owner has agreed a plan; from Phase 2 the Owner does it in the Tenant Admin, with the same rules (C27, FR-SA-060, FR-PL-062).
- When the milestone is reached the tenant moves to TrialEnded, the grace period of its grace days (30 by default): the site stays live, nothing is billed, and reminders go on days 15, 22, 29 and 40 for a full-length trial; when the grace days are over without a plan it is Suspended (BRD §7.3, day 45 by default). A per-tenant override moves a tenant by the rule in FR-SA-042 (D3).
- The trial length, the TrialEnded reminder days, the suspension day, the invoice due period and the dunning stage days in this flow are the defaults; SSPL can change them in Super Admin without a code change (C23, FR-SA-042). A change applies to trials started and invoices issued after it [proposed].
- Server invoices are issued on the 1st for the previous calendar month (IST) and are due in 10 days. Unpaid invoices follow the BRD §7.3 schedule from launch: PastDue on the due date, Restricted at day 8, Suspended at day 22, then retention and deletion (Pricing Rules #5, #8).
- Super Admin suspends and reinstates manually with a reason (FR-SA-011); the other moves come from sign-up, activation, the trial-end job and dunning events.
- Every state change raises one TenantStateChanged event; the website switch for Restricted and Suspended goes through the data-refresh render in FR-PL-012 (R11, CEO-A1).

What each state allows:

| State | Website | Booking app: new bookings | Booking app: existing customers | Tenant admin | Notifications |
|-------|---------|--------------------------|-------------------------------|--------------|---------------|
| Trial | Live on a Cowos address or the tenant's own domain, indexed (D26) | Yes | Yes | Full + status banner "X of N bookings, Y days left" with "Contact Cowos" | Day 10–14 reminders |
| TrialEnded (the grace days; days 15–44 by default) | Live, as in Trial | Yes | Yes | Full + status banner "Your trial has ended" | Days 15, 22, 29, 40 for a full-length trial |
| Active | Live | Yes | Yes | Full | Monthly server invoice on the 1st, with a payment link |
| PastDue (days 0–7) | Live | Yes | Yes | Full + status banner with the payment link | Daily |
| Restricted (days 8–21) | Live; every Book CTA becomes "Call / WhatsApp to book", with no billing mention (10A) | **No**: booking app home shows the tenant's call/WhatsApp options | View, cancel, invoices | Read-only + status banner with the payment link, exports, booking management | Every 2 days |
| Suspended (day 22+) | Page in the tenant's theme with name, address, phone, WhatsApp, "Online booking is temporarily unavailable" and the badge (10A) | No | View bookings, download invoices | Status banner with the payment link, export, cancel only | Day 30, 60, 80 |
| Cancelled | Live until period end, then as Suspended | Until period end | Yes | Until period end, then export | Export reminders |
| SuspendedByAdmin | Suspended page in the tenant's theme, as Suspended (10A, CEO-A1) | No | No | Owner can see the reason and contact SSPL; publish blocked | Immediate |
| PendingDeletion → Deleted | Offline, DNS mapping removed | No | No | No | Final notice 7 days before purge |

### Flow 5b · Metering and monthly server invoice

```mermaid
flowchart TD
    A[CloudFront standard logs to S3<br/>website + booking-app hosts] --> B[Daily job: map host to tenant<br/>drop WAF-blocked and SSPL monitoring<br/>count 2xx/304 page views and /api/* calls<br/>per IST day]
    B --> D[(UsageDaily<br/>tenant, meter, date, units)]
    E[Daily storage snapshot<br/>GB of media and files per tenant] --> D
    D --> F[Daily estimate: rate month-to-date units<br/>with the rate card in force]
    F --> G[Super Admin at launch: units per meter,<br/>slab breakdown, This month so far<br/>Owner's Billing page from Phase 2]
    D --> H[1st of the month, IST: rating job<br/>sum last month's units per server meter<br/>leave out Trial days]
    RC[(Rate card version in force<br/>plan catalogue + slab table per meter)] --> F
    RC --> H
    H --> I[Usage plan: apply slabs telescopically, one line per server meter<br/>Fixed plan: one Fixed plan line, prorated only in first and last month<br/>no plan period for a billable day: hold + alert (R3-E1)<br/>GST added]
    I --> J[Invoice to Owner by email + WhatsApp<br/>with a Razorpay payment link<br/>due in 10 days]
    J --> K{Payment method}
    K -- Payment link --> L[Owner pays by Razorpay link]
    K -- UPI Autopay / e-mandate --> M[RBI pre-debit notice<br/>then charge, max ₹5,000]
    L --> N{Paid by due date?}
    M --> N
    N -- Yes --> O[Invoice paid · tenant stays Active]
    N -- No --> P[PastDue → dunning per Flow 5a]
```

Key rules (server billing):
- 1 request unit = 1,000 requests; 1 storage unit = 1 GB-month, the average of the month's daily snapshots (Pricing Rule #3).
- Slabs apply telescopically: units in slab 1 at the slab-1 price, the next units at the slab-2 price, and so on. Counts reset at the start of each calendar month (IST). A slab price can be ₹0 (Pricing Rule #4).
- The invoice uses the rate card version in force for the month the usage happened, never a later one (Pricing Rule #4).
- Usage records are kept so the daily units behind every invoice line can be shown: to SSPL in Super Admin at launch, and to the Owner on the Billing page from Phase 2 (FR-PL-068, C27). A Usage plan invoice shows units per meter and the slab breakdown; public pages never do (C24).
- At launch SSPL operates billing in Super Admin (FR-SA-060): it sets or switches the tenant's plan (from the 1st of the next month), activates the tenant, records how it pays, attaches offer codes (FR-SA-059) and marks offline payments. The rating, invoicing and dunning jobs run the same way as in Phase 2.
- CUR 2.0 is loaded only for SSPL's cost view (FR-SA-022); it is never used to bill tenants (Pricing Rule #10).
- **Server-meter rating is after launch (CEO review 5, R5-C1, 2026-12-08):** the daily metering above runs from launch for every tenant, but the per-meter slab rating of server units and the Usage-plan invoice lines are built before `usage_plan_enabled` is first turned on. The flag is off and locked at launch (US-10.21), so at launch the run writes Fixed fee, message, add-on, offer and credit lines only.

### Flow 5c · Message counting and invoice lines (D27, replaces the prepaid wallet flow)

```mermaid
flowchart TD
    A[Message to send<br/>OTP SMS, other SMS, WhatsApp or email] --> T{Tenant in Trial<br/>or TrialEnded?}
    T -- Yes, SMS or WhatsApp, not OTP --> U{Today's SMS + WhatsApp count<br/>below trial_message_cap_per_day?}
    U -- No --> V[Send by email instead<br/>alert SSPL at 80% and 100%, once a day]
    U -- Yes --> B
    T -- No --> B[One transaction:<br/>MonthlyMeterCount + 1 on the channel<br/>DailyMessageCount upsert + 1]
    V --> B
    B --> E[Send message<br/>no balance check, nothing stops it]
    E --> H{WhatsApp failed?}
    H -- Yes --> I[SMS fallback: counted on the other SMS meter]
    I --> B
    H -- No --> J[Done]
    B --> K[1st of the month, IST: rating run<br/>messages above the allowance priced at the slab for their count<br/>one invoice line per channel, offer discount, R23 credit lines]
    K --> L{Trial or TrialEnded<br/>month?}
    L -- Yes --> M[No line: free to the tenant]
    L -- No --> N[Lines on the server invoice, GST added]
```

Key rules (messages):
- No prepaid wallet at launch (D27, ADR-0027, amends ADR-0007); whether paying tenants get one is 13 OQ67. Messages are counted when sent and charged in arrears; SSPL carries up to a month of message cost per tenant (13 R19).
- A WhatsApp message followed by its SMS fallback counts once on each meter (Pricing Rule #3). Sign-in OTPs are never stopped by billing and keep their own limits (NFR-SEC-03, NFR-MT-07).
- One shared, atomic per-tenant per-day count (DailyMessageCount) feeds the trial cap, the heavy-sender alert and the invoice lines; none of them keeps its own counter.
- The trial cap moves only non-OTP SMS and WhatsApp to email, for the rest of the IST day; the customer still gets the message (R5-S1).
- SSPL sees the month-to-date count and current slab per channel in Super Admin. The Owner's page for it is Phase 2 (C27).

### Flow 5d · Trial end and activation at launch (SSPL operates billing, C27)

```mermaid
flowchart TD
    A[Tenant in Trial] --> B[Daily reminders from day 10<br/>email + WhatsApp<br/>status banner: trial end date, Contact Cowos]
    B --> C{Owner agrees a plan<br/>with SSPL?}
    C -- Yes --> D[SSPL in Super Admin:<br/>choose a plan from the catalogue<br/>Usage plans only if usage_plan_enabled is on<br/>record payment method, attach offer code if any]
    D --> E[Tenant = Active, plan starts that day<br/>custom domain + indexing unlock<br/>email to Owner, action audited]
    C -- No, milestone reached --> F[TrialEnded: site stays live, nothing billed<br/>banner: Your trial has ended<br/>reminders days 15, 22, 29, 40]
    F --> C
    F -- Grace days over, still no plan --> G[Suspended, data kept<br/>agreeing a plan restores at once]
    G --> C
```

Key rules (activation at launch):
- The Tenant Admin has no plan, payment method or offer code screens at launch; they return in Phase 2 with the same rules (FR-TA-176, FR-TA-180, FR-TA-182, FR-TA-183; C27).
- Every action SSPL takes for a tenant is audited and confirmed to the Owner by email (R42).
- The days shown are the default settings (FR-SA-042).
- **Alarms and runbook (CEO review 5, T4):** each of these has an alarm, a runbook line in 07 and a test that stops its job and expects the alarm: the trial sweep falling behind; the heavy-sender and trial-cap alert job failing; the monthly rating run failing (FR-SA-021). The reason a trial ended is logged as the structured event `TrialEnded{reason: bookings|days|override}`. The sweep reads a partial index on `tenant(trial_ends_at) WHERE state = 'Trial'` (09). The cap, the alert and message billing share the one atomic per-tenant per-day counter (09 DailyMessageCount).
## Related

- Changes: [C2](../changes/C02-hosting-one-ec2-per-tenant-shared-multi.md), [C19](../changes/C19-launch-offer-cowos-gives-the-first-3.md), [C23](../changes/C23-plans-trial-and-offers-are-configuration-and.md), [C24](../changes/C24-public-sites-show-the-usage-plan-without.md), [C27](../changes/C27-leads-plans-and-billing-in-tenant-admin.md), [C30](../changes/C30-dedicated-hosting-for-a-tenant-that-asks.md)
- Non-functional requirements (in [07](../07-non-functional-requirements.md)): NFR-CFG-01

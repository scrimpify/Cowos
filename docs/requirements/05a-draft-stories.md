# 05a · Draft User Stories (waiting for approval)

> Drafted 2026-12-04. **Status: draft, not approved, not reviewed.** Once the product owner approves a story, move it into [05-user-stories.md](05-user-stories.md) under its epic.

These cover the four stories [14-build-plan.md](14-build-plan.md) §7 says are still to be written, and the launch (P1) requirements in [04](04-software-requirements-specification.md) that no story cited. Text marked **[proposed]** is a detail the requirements don't state; please confirm or change it.

## For the product owner to decide

| # | Question | Where |
|---|----------|-------|
| 1 | Is the optional convenience fee (FR-TA-071) approved? The handoff note says it was never explicitly approved. | US-4.13 |
| 2 | These stories were not in the build plan's story list, so their effort may not be in the week 23 estimate. Re-estimate, or accept the risk to the date? | All |
| 3 | Several cover "Should" requirements (marked S). Keep them in launch scope? | US-1.9, 2.7, 4.13, 5.7, 10.14 |

---

## Planned in the build plan

**US-1.6 Invite my staff and give them a role** (FR-TA-172)
As an owner, I want to invite my staff with a role and locations so that they can work without my password.
- **Given** I invite `sneha@acmehub.in` as Staff for Madhapur, **when** Sneha opens the invitation and sets a password, **then** Sneha can sign in and sees only Madhapur.
- **Given** an invitation is older than 7 days **[proposed]** or already used, **when** it is opened, **then** it is refused and I can send a new one.
- **Given** I deactivate Sneha, **when** Sneha next does anything, **then** Sneha is signed out and can't sign in.
- **Given** I'm a Manager, **when** I open Staff, **then** I can't change the Owner or transfer ownership.
- **Given** I transfer ownership, **when** the new Owner passes re-verification, **then** there is still exactly one Owner.

**US-6.6 Show my desk pass at the door** (FR-BA-037, FR-BA-019)
As a customer, I want a pass on my phone so that I can get in without searching my email.
- **Given** my booking is confirmed, **when** I open the pass link without signing in, **then** I see a large QR, my first name and last initial, date, time, room or seat and the space's logo.
- **Given** my booking is cancelled, rescheduled or over, **when** I open the old link, **then** it no longer works.
- **Given** I opened the pass earlier and now have no network, **when** I open it again before the booking ends, **then** the pass and QR still show.
- **Given** someone reads the link address, **when** they inspect it, **then** it holds no name, phone or email.

**US-8.8 Choose which messages go out** (FR-TA-170, FR-TA-171, FR-BA-040, FR-PL-041)
As an owner, I want to choose channels per event so that customers hear what matters and I control the cost.
- **Given** I switch WhatsApp off for reminders, **when** a reminder is due, **then** it goes by email and my other events are unchanged.
- **Given** a customer opted out of SMS, **when** an event would send them one, **then** no SMS is sent. Email always goes.
- **Given** I edit the confirmation email's subject and intro, **when** the next booking is confirmed, **then** the email uses my text inside the platform layout. SMS and WhatsApp use the approved templates.
- **Given** a reminder falls between 9 PM and 8 AM IST and the booking isn't inside that window, **when** it is due, **then** it waits until 8 AM.

**US-8.9 See my day on the dashboard** (FR-TA-173)
As an owner, I want today's numbers on one screen so that I know what needs attention.
- **Given** I sign in, **when** the dashboard opens, **then** I see today's bookings, this month's revenue (online and offline), occupancy by product, new leads, pending requests, unpaid invoices and visitor count.
- **Given** my first online booking is paid, **when** I open the dashboard, **then** a card says "Your first online booking: ₹<amount> straight to your bank. Cowos took ₹0." with a share button, I get it on WhatsApp once, and a dismissed card never returns.

## Sign-up, setup and the Cowos site

**US-1.7 Set my location and try with sample inventory** (FR-TA-004, FR-TA-008)
As a new owner, I want my address on a map and sample products so that my preview looks real from the start.
- **Given** I type my address, **when** I pick a suggestion, **then** the address and coordinates fill in, I can drag the pin and add landmark text.
- **Given** I add demo inventory, **when** I view my products, **then** each sample hot desk, meeting room and cabin is labelled "Sample" and can be removed in one click.
- **Given** a sample item remains, **when** I try to publish, **then** publishing is blocked and the sample items are listed.

**US-1.8 Learn about Cowos before signing up** (FR-MW-001, FR-MW-004, FR-MW-009)
As a coworking owner, I want clear pages and a savings calculator so that I can decide whether to try Cowos.
- **Given** I visit cowos.in, **when** I browse, **then** I can reach home, features, pricing, demo sites, about, contact and the terms, privacy, DPA and refund pages.
- **Given** I enter 100 bookings a month, ₹500 average and 25% commission, **when** the calculator updates, **then** it shows ₹12,500 a month paid in commission.
- **Given** a search engine fetches a page, **when** it reads the HTML, **then** content, structured data and the sitemap are there without running scripts.

**US-1.9 Try a demo site and read help** (FR-MW-007 S, FR-MW-010 S)
As a coworking owner, I want a live demo and help articles so that I can see it work and set it up myself.
- **Given** I open demo sites, **when** I pick a launch theme, **then** I can browse its sample inventory and book with a test payment.
- **Given** I search the help centre for "GoDaddy", **when** results show, **then** the DNS guide for GoDaddy is listed.

## Website builder and the tenant website

**US-2.5 Edit a draft in the builder** (FR-TA-035, FR-TA-036, FR-TA-040)
As an owner, I want to edit sections beside a live preview so that I can see changes before anyone else does.
- **Given** I'm in the builder on desktop, **when** I click a section in the preview, **then** its form opens on the right and the left list shows it selected.
- **Given** the hero heading allows 12 words, **when** I type a 13th, **then** the counter shows I'm over the limit.
- **Given** I edit my live site, **when** I haven't published, **then** visitors see no change and "Draft saved · Not live" shows beside Publish.

**US-2.6 Make a strong first screen** (FR-TA-033, FR-TA-034)
As a visitor, I want to know at once what this space is and how to book so that I don't leave.
- **Given** any theme, **when** the home page loads, **then** the first screen shows the logo, a heading with brand and area, one Book or Tour button and a price-from or rating line.
- **Given** an owner's photo is light behind the heading, **when** the theme puts text over it, **then** a solid scrim keeps the text at 4.5:1 or better.
- **Given** a video hero, **when** it plays, **then** there is a pause button and a poster image.

**US-2.7 Add pages, search settings and analytics** (FR-TA-025 S, FR-TA-026, FR-TW-011)
As an owner, I want my own pages and tracking so that I can market my space.
- **Given** I add a page "Events", **when** I publish, **then** it appears in the navigation with its title and share image.
- **Given** I add a Meta Pixel ID, **when** a visitor arrives, **then** a consent banner shows and the pixel loads only after consent.
- **Given** I add no tracking IDs, **when** a visitor arrives, **then** there is no consent banner.

**US-2.8 Upload photos that load fast** (FR-PL-030)
As an owner, I want to upload photos straight from my phone so that I don't have to resize them.
- **Given** I upload a large photo with location data, **when** it is processed, **then** visitors get resized copies with the location data removed.
- **Given** a file fails the virus scan, **when** processing ends, **then** it is rejected and never shown.
- **Given** my stored files grow, **when** storage is counted, **then** they count towards my storage units.

**US-3.4 A fast website that search engines find** (FR-TW-001, 002, 003, 007, 008, 010 S, 013 S, FR-TA-050, FR-PL-011 S, FR-PL-090)
As an owner, I want my site to load quickly and rank so that customers find me.
- **Given** my site is published, **when** a visitor opens my subdomain or domain, **then** they get a ready-made page in my branding with "Powered by Cowos" last in the footer.
- **Given** a search engine reads a page, **when** it does, **then** it finds the title, description, canonical address, share tags, business data, sitemap and robots file. A Trial tenant's subdomain says `noindex`.
- **Given** I change a price, **when** a few minutes pass, **then** the site shows it without my publishing, with "Prices confirmed at checkout".
- **Given** a wrong address on my site, **when** a visitor opens it, **then** they see a not-found page in my theme.
- **Given** the settings page, **when** I look, **then** my `cowos.site` website and booking addresses are always shown.

**US-3.5 Reach the space from the website** (FR-TW-004, FR-TW-005, FR-TW-006, FR-TW-009)
As a visitor, I want to book, call or write from any page so that I can act when I decide.
- **Given** I press Book on the meeting room, **when** the booking app opens, **then** that product is already selected.
- **Given** I send the contact form, **when** it is accepted, **then** a lead is created and the space is told. A bot filling the hidden field is rejected.
- **Given** I'm on a phone, **when** I scroll, **then** one floating Book bar with a WhatsApp button shows, and nothing else floats.

**US-3.6 Be warned when my domain breaks** (FR-TA-055, FR-PL-020)
As an owner, I want to know if my domain stops working so that I can fix it before I lose bookings.
- **Given** my DNS no longer points to Cowos, **when** the daily check runs, **then** I get an email and an admin banner saying what is wrong, and my `cowos.site` address keeps working.
- **Given** I remove a domain, **when** removal finishes, **then** it no longer serves my site and its certificate is released.

## Inventory and money

**US-4.13 Sell extras with a booking** (FR-TA-065 S, FR-TA-070 S, FR-TA-071 S)
As an owner, I want add-ons, deposits and fees so that I charge for everything I provide.
- **Given** a "Projector ₹200 per booking" add-on, **when** a customer adds it, **then** the total and invoice show it as its own line.
- **Given** a ₹5,000 deposit on a monthly cabin, **when** a customer checks out, **then** the deposit is shown separately.
- **Given** I never switch on the convenience fee, **when** a customer pays, **then** there is no fee line. Cowos adds none of its own.

**US-4.14 Publish my privacy policy and terms** (FR-TA-082)
As an owner, I want ready-made policy pages so that my site is compliant without a lawyer.
- **Given** my business details and grievance officer, **when** I generate the pages, **then** both are filled with them and linked in the footer.
- **Given** I edit the text, **when** I save, **then** I'm warned that edits are my responsibility.

**US-5.5 Set up my invoices** (FR-TA-135, FR-PL-052)
As an owner, I want my numbering and details on invoices so that my accounts are in order.
- **Given** a prefix `WL` for Madhapur, **when** two invoices are issued at the same moment, **then** they get consecutive numbers with no gap or repeat.
- **Given** 1 April, **when** the first invoice of the year is issued, **then** numbering restarts for the new financial year.
- **Given** I change my logo or footer, **when** I download an old invoice, **then** it is the same as when issued.

**US-5.6 See payments and test safely** (FR-TA-132, FR-TA-133)
As an owner, I want a payments list and a test mode so that I can check money and try things without charging.
- **Given** payments this month, **when** I open Payments, **then** each shows date, customer, booking, method, amount, gateway fee, status and refund status, and I can filter and export.
- **Given** test mode, **when** I book in preview, **then** no real money moves, and Instant Book products need live mode before publishing.

**US-5.7 Manage security deposits** (FR-TA-140 S)
As an owner, I want to track deposits so that I return the right amount.
- **Given** a ₹5,000 deposit held, **when** I refund it with a ₹500 deduction and a note, **then** ₹4,500 is refunded and both appear on the record.

## Booking app

**US-6.7 Find what to book** (FR-BA-010, 011, 014, 043, 044, 045, FR-EM-003)
As a customer, I want to see what's free today and what it costs so that I can book in a few taps.
- **Given** seats are free today, **when** I open the app, **then** I see "Today: <n> seats left · Day pass ₹<price> · Book", then meeting rooms with their next free time.
- **Given** a product page, **when** it opens, **then** I see photos, capacity and price, amenities, add-ons, a one-line policy and a "Check times" bar, and can choose hours, days, months or seats as the product allows.
- **Given** an error, **when** it shows, **then** it speaks as the space and gives the space's phone or WhatsApp.
- **Given** the space set a return link, **when** I press "return to website", **then** I go there.

**US-6.8 See my bookings, invoices and profile** (FR-BA-004, 006, 030, 033)
As a customer, I want my bookings and invoices in one place so that I don't search my email.
- **Given** I have bookings, **when** I open My bookings, **then** the next one is on top with "Show pass", followed by Upcoming, Past and Cancelled.
- **Given** a paid booking, **when** I open Invoices, **then** I can download its invoice and any credit note.
- **Given** I add my company GSTIN to my profile, **when** I next book, **then** I can bill to the company.
- **Given** I use two spaces on Cowos, **when** I sign in to one, **then** I'm not signed in to the other and neither sees the other's data.

## Running the space

**US-8.10 See bookings on a calendar and their history** (FR-TA-090, FR-TA-097)
As front desk staff, I want a calendar and a timeline so that I can answer any question about a booking.
- **Given** bookings this week, **when** I open the calendar, **then** I can switch day, week and month, filter by location, product, unit and status, and see meeting rooms on a timeline.
- **Given** a booking, **when** I open it, **then** I see when it was created, held, paid, invoiced, messaged (with delivery status), checked in, changed and refunded, and by whom.

**US-8.11 Book for a customer** (FR-TA-092, FR-TA-159 S, FR-PL-080)
As front desk staff, I want to book for someone on the phone or at the desk so that every booking is recorded.
- **Given** a caller, **when** I create a booking and choose "Send payment link", **then** the slot is held until the link expires and they get the link.
- **Given** I'm Staff, **when** I try to mark it complimentary, **then** I can't; a Manager can, with a reason.
- **Given** a promo code, **when** I apply it for the customer, **then** the same rules apply as online.
- **Given** the booking is confirmed, **when** the customer gets the message, **then** it has a calendar file and a Google Calendar link.

**US-8.12 Manage customers and companies** (FR-TA-110, 111, 114 S, 115)
As an owner, I want my customers and companies in one place so that I can serve and bill them.
- **Given** I search a phone number, **when** results show, **then** I can open the profile with bookings, payments, invoices, notes and consent records.
- **Given** a company with a GSTIN, **when** a member books, **then** it can be billed to the company.
- **Given** a CSV with 3 bad rows, **when** I import it, **then** I see which rows failed and why.
- **Given** the customer list, **when** I export it, **then** I get a CSV or Excel file.

**US-8.13 See who changed what** (FR-TA-178, FR-PL-070)
As an owner, I want a change history so that I can trace a mistake.
- **Given** a Manager changes a price, **when** I open the audit log, **then** I see who, when, the old value and the new value.
- **Given** anyone, including SSPL support, **when** they try to edit or delete an entry, **then** they can't.

**US-9.10 Be warned about rising usage** (FR-TA-181)
As an owner, I want an alert when my usage climbs so that the bill doesn't surprise me.
- **Given** I set ₹1,000, **when** the month's estimate passes ₹800 and then ₹1,000, **then** each time I get one email, one WhatsApp message and a banner, none charged to my wallet.
- **Given** I set nothing, **when** the estimate passes last month's invoice by 50%, **then** I get one alert.
- **Given** any alert, **when** it fires, **then** my website and bookings keep working.

## SSPL Super Admin

**US-10.10 Sign in as SSPL staff** (FR-SA-001)
As SSPL staff, I want to sign in with my work account so that no extra password exists to leak.
- **Given** my SSPL Google or Entra account with MFA, **when** I sign in from an allowed network, **then** I get my role's access.
- **Given** a network that isn't allowed, **when** I try, **then** I'm refused.

**US-10.11 Find a tenant and see everything about it** (FR-SA-002, FR-SA-003)
As SSPL staff, I want to search tenants and open one so that I can help quickly.
- **Given** many tenants, **when** I filter by status and city, **then** each shows bookings in 30 days, last sign-in and publish status.
- **Given** a tenant, **when** I open it, **then** I see profile, KYC, trial end, usage, invoices, wallet, domains, versions, staff, support grants, notes and audit log.

**US-10.12 Run billing follow-up** (FR-SA-021, FR-SA-023, FR-SA-024 S)
As SSPL finance, I want invoices, dues and wallet corrections in one place so that money is collected correctly.
- **Given** a monthly rating run with a failure, **when** I retry it, **then** the missing invoice is issued and none is duplicated.
- **Given** an offline payment, **when** I mark the invoice paid, **then** the tenant leaves dunning and the action is audited.
- **Given** past-due tenants, **when** I open dunning, **then** I see each one's stage, last reminder and next action.
- **Given** I credit a wallet with a reason, **when** the tenant opens the wallet, **then** the adjustment shows.

**US-10.13 Run the platform** (FR-SA-040, 041, 050, FR-PL-061)
As a Super Admin, I want themes, settings and health in one place so that I can operate without a deploy.
- **Given** a new theme that hasn't passed its checks, **when** tenants browse themes, **then** it isn't listed.
- **Given** I add a reserved slug, **when** someone signs up with it, **then** it is refused.
- **Given** failed jobs or a tenant's certificate problem, **when** I open monitoring, **then** I see it.

**US-10.14 Handle support tickets** (FR-SA-031 S)
As SSPL support, I want tenant tickets in a list so that none is lost.
- **Given** an owner creates a ticket, **when** I open support, **then** it is listed with its tenant and status, and my reply reaches the owner.

---

## Requirements covered by existing work, no new story

| Requirement | Covered by |
|-------------|------------|
| FR-TA-005 platform slug | US-1.1 (add a criterion for the 3 to 30 character rule) |
| FR-TA-068d seat map limits | US-4.6 (add a criterion for 10 maps per location and 40 × 60 cells) |
| FR-PL-001, FR-PL-002 tenant resolution and isolation | Built in the foundation work; tested in `api/tests` |
| FR-PL-051 hold expiry and late payment | US-6.1 |

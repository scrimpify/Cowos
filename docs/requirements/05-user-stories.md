# 05 · User Stories with Acceptance Criteria

> Cowos requirements pack · v0.7 draft · Story IDs `US-<epic>.<n>`; each story lists the FRs it covers. Stories without a phase mark are P1. A story marked "(Phase 2, v0.7 C27)" moved out of launch scope on 2026-12-08 (00 §C27, D22).
>
> **Draft, not approved** after a story title marks a story drafted on 2026-12-04 for a launch requirement that had no story, written on 2026-12-07 for a feature the owner requested in pack v0.6 (US-2.9, US-2.10, US-4.15, US-6.9), or written on 2026-12-08 for a change the owner requested in pack v0.7 (US-4.16, US-7.4, US-9.11, US-10.15, US-10.16, US-10.17, US-10.18). It is not approved or reviewed, and text marked **[proposed]** is a detail the requirements don't state. Don't build a Draft story until the product owner approves it; then remove the tag and mark it Approved in [BACKLOG.md](../BACKLOG.md). The owner's open questions about the drafts are below the epic index.

## Epic index

| Epic | Name | Phase |
|------|------|:---:|
| E1 | Tenant sign-up and onboarding (self-serve) | P1 |
| E2 | Site builder and preview | P1 |
| E3 | Publishing, versions and domains | P1 |
| E4 | Inventory, pricing and policies | P1 |
| E5 | Payment gateway and invoicing | P1 |
| E6 | Customer instant booking | P1 |
| E7 | Requests, enquiries and tours | P1 / P2 (leads pipeline in Phase 2, C27) |
| E8 | Booking management and front desk | P1 |
| E9 | Plans, metered billing, wallet, dunning and suspension | P1 / P2 (Owner self-serve billing in Phase 2, C27) |
| E10 | Super Admin and support | P1 |
| E11 | Existing-website integration | P1 / P2 |
| E12 | Privacy and data rights | P1 |
| E13 | Memberships and credits | P2 |
| E14 | Conversational assistants with form prefill | After launch (13 OQ37) |


---

## Draft stories: questions for the product owner

| # | Question | Where |
|---|----------|-------|
| 1 | Is the optional convenience fee (FR-TA-071) approved? The handoff note says it was never explicitly approved. | US-4.13 |
| 2 | These stories were not in the build plan's story list, so their effort may not be in the week 23 estimate. Re-estimate, or accept the risk to the date? | All |
| 3 | Several cover "Should" requirements (marked S). Keep them in launch scope? | US-1.9, 2.7, 4.13, 5.7, 10.14 |
| 4 | The v0.7 drafts are not in the build plan yet, and the stories moved to Phase 2 leave it. Does v0.7 move the launch week (13 OQ59)? | US-4.16, 7.4, 8.14, 8.15, 9.11, 10.15 to 10.18 |
| 5 | Is a read-only Enquiries list, with email and WhatsApp to the Owner, enough without the leads pipeline at launch (13 OQ58)? | US-7.4 |

---

## E1 · Tenant sign-up and onboarding

**US-1.1 Sign up and start a trial** (FR-MW-005, FR-MW-006, FR-MW-012, FR-PL-062)
As a coworking owner, I want to sign up in under 3 minutes so that I can try Cowos without a sales call.
- **Given** I am on the Cowos sign-up page with `?ref=workloft` in the URL, **when** I submit name, email, mobile, business name, city and slug `acme-hub` and verify both OTPs, **then** a tenant in state `Trial` is created with a trial end date set by the trial length in Super Admin (14 days by default, FR-SA-042), referral `workloft` attached, and I land on the onboarding wizard.
- **Given** the slug `acme-hub` is already taken or reserved, **when** I type it, **then** I see "Not available" within 500 ms and 3 suggested alternatives.
- **Given** I don't verify my mobile OTP, **when** I try to continue, **then** I can't proceed and can resend the OTP after 30 seconds (max 5 per hour).
- **Given** I'm in Trial, **when** I open the Tenant Admin, **then** the status banner tells me my trial end date, that server usage isn't billed during the trial, that notifications need wallet balance from day one, and "Contact Cowos" to choose a plan (Pricing Rule #7, FR-TA-184; the Billing page is Phase 2, C27).

**US-1.2 Choose my goal** (FR-TA-001, FR-TA-006)
As a new tenant, I want to say whether I need a full website or only a booking app so that the wizard only asks what I need.
- **Given** I'm on wizard step 1, **when** I choose "I already have a website", **then** theme and website-content steps are hidden, and an "Integrate with your website" step is added before publish.
- **Given** I chose booking-only, **when** I later go to Settings → Website, **then** I can switch to the full website at any time without losing data.

**US-1.3 Enter business details with GSTIN** (FR-TA-003)
As a tenant owner, I want my legal details filled from my GSTIN so that invoices are correct.
- **Given** I enter a GSTIN with a valid checksum, **when** I tab out of the field, **then** state and PAN are derived and shown for confirmation, and the legal name is fetched from the GST public search provider for me to confirm or edit.
- **Given** I enter a GSTIN with an invalid checksum, **when** I tab out, **then** I see "This GSTIN is not valid" and cannot save it.
- **Given** I have no GSTIN, **when** I tick "I'm not GST registered", **then** I'm asked for PAN and my invoices will be issued as bills of supply without tax lines.

**US-1.4 Resume onboarding later** (FR-TA-001, FR-TA-002)
As a busy owner, I want the wizard to save as I go so that I can finish later.
- **Given** I completed steps 1–4 and closed the browser, **when** I log in again, **then** I return to step 5 with all earlier data saved, and the dashboard checklist shows 4 of 10 steps done.
- **Given** my Razorpay connection was marked done, **when** it is disconnected and I open the home page, **then** the checklist item flips back to not done.

**US-1.5** Removed in v0.3 (pilot invite and "Review what we set up" handoff removed with the pilot programme; Owners sign up self-serve, US-1.1, Pricing Rule #9).

**US-1.6 Invite my staff and give them a role** (FR-TA-172) · **Draft, not approved**
As an owner, I want to invite my staff with a role and locations so that they can work without my password.
- **Given** I invite `sneha@acmehub.in` as Staff for Madhapur, **when** Sneha opens the invitation and sets a password, **then** Sneha can sign in and sees only Madhapur.
- **Given** an invitation is older than 7 days **[proposed]** or already used, **when** it is opened, **then** it is refused and I can send a new one.
- **Given** I deactivate Sneha, **when** Sneha next does anything, **then** Sneha is signed out and can't sign in.
- **Given** I'm a Manager, **when** I open Staff, **then** I can't change the Owner or transfer ownership.
- **Given** I transfer ownership, **when** the new Owner passes re-verification, **then** there is still exactly one Owner.

**US-1.7 Set my location and try with sample inventory** (FR-TA-004, FR-TA-008) · **Draft, not approved**
As a new owner, I want my address on a map and sample products so that my preview looks real from the start.
- **Given** I type my address, **when** I pick a suggestion, **then** the address and coordinates fill in, I can drag the pin and add landmark text.
- **Given** I add demo inventory, **when** I view my products, **then** each sample hot desk, meeting room and cabin is labelled "Sample" and can be removed in one click.
- **Given** a sample item remains, **when** I try to publish, **then** publishing is blocked and the sample items are listed.

**US-1.8 Learn about Cowos before signing up** (FR-MW-001, FR-MW-004, FR-MW-009) · **Draft, not approved**
As a coworking owner, I want clear pages and a savings calculator so that I can decide whether to try Cowos.
- **Given** I visit cowos.in, **when** I browse, **then** I can reach home, features, pricing, demo sites, about, contact and the terms, privacy, DPA and refund pages.
- **Given** I enter 100 bookings a month, ₹500 average and 25% commission, **when** the calculator updates, **then** it shows ₹12,500 a month paid in commission.
- **Given** a search engine fetches a page, **when** it reads the HTML, **then** content, structured data and the sitemap are there without running scripts.

**US-1.9 Try a demo site and read help** (FR-MW-007 S, FR-MW-010 S) · **Draft, not approved**
As a coworking owner, I want a live demo and help articles so that I can see it work and set it up myself.
- **Given** I open demo sites, **when** I pick a launch theme, **then** I can browse its sample inventory and book with a test payment.
- **Given** I search the help centre for "GoDaddy", **when** results show, **then** the DNS guide for GoDaddy is listed.

**US-1.10 Choose my web address** (FR-TA-001, FR-TA-002, FR-TA-050, FR-MW-010) · Added v0.7 · **Draft, not approved**
As a new owner, I want to choose my web address before I publish, and be told how to get my own domain, so that I can go live now and add a domain later.
- **Given** I reach the "Your web address" step, **when** it opens, **then** "Use a Cowos address" is selected and shows `acme-hub.cowos.in` and `acme-hub.cowos.in/book`.
- **Given** I choose "Use my own domain" and don't have one, **when** I read the line under it, **then** it tells me to buy one from a registrar such as GoDaddy, Hostinger or BigRock and come back, links to "How to buy a domain", and shows no price.
- **Given** I skip the step, **when** I publish, **then** my site goes live on the Cowos address and the checklist shows the optional item "Connect your own domain".
- **Given** my own domain is live, **when** I open the dashboard, **then** the "Connect your own domain" item is gone.

---

## E2 · Site builder and preview

**US-2.1 Pick and switch themes** (FR-TA-020, FR-TA-021)
As a tenant owner, I want to try different themes with my own content so that I pick the one that suits my brand.
- **Given** I've entered hero text and uploaded 6 gallery images, **when** I switch from theme "Loft" to theme "Metro", **then** the preview shows the same content in the new layout within 2 seconds and nothing is lost.
- **Given** theme "Metro" doesn't support video hero, **when** I switch to it with a video hero set, **then** I'm told the video will show as its poster image, and switching back restores the video.
- **Given** my booking app is live, **when** I switch from "Loft" to "Metro" and publish, **then** the booking app keeps the same layout and screens and shows only my branding (FR-BA-045, added v0.6).

**US-2.2 Set brand colours safely** (FR-TA-022)
As a tenant owner, I want to use my brand colours so that the site looks like my business, without making text unreadable.
- **Given** I set primary colour `#FFE600` (yellow), **when** the system derives the colour roles, **then** any role that fails contrast (4.5:1 text, 3:1 UI components) in light or dark mode has its lightness adjusted automatically, and I see a before/after of the change (23A).
- **Given** I set valid colours, **when** I open the preview, **then** buttons, links and headers use those colours on both website and booking app.
- **Given** I set the background colour to `#1E2A38` (dark navy), **when** the system derives the roles, **then** text, links and buttons on it pass contrast (adjusted, with a before/after, if needed), and the preview of both the website and the booking app shows the navy background (added v0.6, 00 §C20).
- **Given** I choose the font pair "Courtyard A", **when** I open the booking app preview, **then** its headings and text use that pair, and prices stay in tabular figures (added v0.6, D19).

**US-2.3 Edit sections** (FR-TA-023, FR-TA-024)
As a tenant owner, I want to turn sections on and off and edit them through simple forms so that I don't need a designer.
- **Given** the Testimonials section is enabled with no testimonials, **when** I try to publish, **then** the pre-publish check suggests disabling it or adding at least one.
- **Given** I upload a gallery image without alt text, **when** I save, **then** I'm shown a suggested alt text that I must confirm or edit.
- **Given** I disable the FAQ section, **when** I preview, **then** FAQ is not in the page or the navigation.

**US-2.4 Preview on devices** (FR-TA-027, FR-TA-028)
As a tenant owner, I want to see my site on desktop and mobile before it goes live so that I'm confident it looks right.
- **Given** I'm in the builder, **when** I toggle "Mobile", **then** the preview renders at 390 px width with the mobile nav and one floating Book bar with a WhatsApp icon (3A).
- **Given** I click "Share preview", **when** my partner opens the link on their phone within 7 days, **then** they see the draft site and booking app, with a "Preview, not live" ribbon, and can't make real payments.

**US-2.9 Rebrand my site and booking app after going live** (FR-TA-022, FR-TA-022a, FR-TA-044) · Added v0.6 · **Draft, not approved**
As a tenant owner, I want to change my logo, colours and background at any time after my site is live so that my website and booking app always match my current brand.
- **Given** my site is live, **when** I upload a new logo and change the background colour, **then** the live website and booking app don't change until I publish, and the preview shows the change on both.
- **Given** I publish those changes, **when** the publish finishes, **then** the website and the booking app both show the new logo and background within about 2 minutes, with no SSPL review.
- **Given** I don't like the result, **when** I roll back to the previous version, **then** the website and the booking app both show the old logo and background again.
- **Given** I'm a Manager without "Website editor", **when** I open Branding, **then** I can see it but not change it.

**US-2.10 Choose a theme made for my kind of space** (FR-TA-020, FR-TA-020a, FR-SA-040) · Added v0.6 · **Draft, not approved**
As the owner of a managed-office business, I want a theme built around tours and private cabins so that my site sells the way my business does.
- **Given** I open the theme picker, **when** it loads, **then** I see Loft, Metro, Courtyard, Campus and Suite, each with the kind of space it's made for and a preview with my own content.
- **Given** I preview Suite, **when** the first screen shows, **then** "Book a tour" is the primary action and my cabins come first in Spaces & Pricing.
- **Given** I switch from Suite to Campus, **when** the preview loads, **then** the same content shows in Campus's section order, and content in sections that Campus hides by default is still saved.
- **Given** SSPL deploys a sixth theme package that hasn't passed its checks, **when** I open the picker, **then** it isn't listed; once SSPL releases it, it is listed and nothing on my site changes.

**US-2.5 Edit a draft in the builder** (FR-TA-035, FR-TA-036, FR-TA-040) · **Draft, not approved**
As an owner, I want to edit sections beside a live preview so that I can see changes before anyone else does.
- **Given** I'm in the builder on desktop, **when** I click a section in the preview, **then** its form opens on the right and the left list shows it selected.
- **Given** the hero heading allows 12 words, **when** I type a 13th, **then** the counter shows I'm over the limit.
- **Given** I edit my live site, **when** I haven't published, **then** visitors see no change and "Draft saved · Not live" shows beside Publish.

**US-2.6 Make a strong first screen** (FR-TA-033, FR-TA-034) · **Draft, not approved**
As a visitor, I want to know at once what this space is and how to book so that I don't leave.
- **Given** any theme, **when** the home page loads, **then** the first screen shows the logo, a heading with brand and area, one Book or Tour button and a price-from or rating line.
- **Given** an owner's photo is light behind the heading, **when** the theme puts text over it, **then** a solid scrim keeps the text at 4.5:1 or better.
- **Given** a video hero, **when** it plays, **then** there is a pause button and a poster image.

**US-2.7 Add pages, search settings and analytics** (FR-TA-025 S, FR-TA-026, FR-TW-011) · **Draft, not approved**
As an owner, I want my own pages and tracking so that I can market my space.
- **Given** I add a page "Events", **when** I publish, **then** it appears in the navigation with its title and share image.
- **Given** I add a Meta Pixel ID, **when** a visitor arrives, **then** a consent banner shows and the pixel loads only after consent.
- **Given** I add no tracking IDs, **when** a visitor arrives, **then** there is no consent banner.

**US-2.8 Upload photos that load fast** (FR-PL-030) · **Draft, not approved**
As an owner, I want to upload photos straight from my phone so that I don't have to resize them.
- **Given** I upload a large photo with location data, **when** it is processed, **then** visitors get resized copies with the location data removed.
- **Given** a file fails the virus scan, **when** processing ends, **then** it is rejected and never shown.
- **Given** my stored files grow, **when** storage is counted, **then** they count towards my storage units.

---

## E3 · Publishing, versions and domains

**US-3.1 First publish with approval** (FR-TA-041, FR-TA-042, FR-SA-010, FR-SA-010a)
As a tenant owner, I want to publish my site so that customers can find and book me.
- **Given** all pre-publish checks pass and manual verification is on (`manual_verification_required`, C26), **when** I click Publish for the first time, **then** the site status becomes "In review · typical under 4 working hours · you can keep editing", and SSPL's queue receives the request (11A).
- **Given** I'm in Trial, **when** my site is published, **then** it goes live on the platform subdomain only, marked `noindex`, and custom domains stay locked until my tenant is Active; at launch SSPL activates it in Super Admin when I agree a plan (Pricing Rule #7, C27).
- **Given** manual verification is off, **when** I click Publish for the first time, **then** my site goes live without SSPL review if all automated checks pass, or goes to SSPL's queue with the reason if any check fails (US-10.17).
- **Given** my tenant is Suspended, **when** I click Publish, **then** it is rejected with "Your site is suspended. Contact SSPL support." and the reason (CEO-A1).
- **Given** SSPL approves, **when** the approval is recorded, **then** the site is live on `acme-hub.cowos.in` within 2 minutes and I get an email and WhatsApp with the live link.
- **Given** SSPL requests changes, **when** I open the admin, **then** I see the reviewer's notes and can republish after fixing.

**US-3.2 Republish and roll back** (FR-TA-043, FR-TA-044)
As a tenant owner, I want to republish edits and undo a bad change so that my live site is never stuck broken.
- **Given** my site is live at version 7, **when** I edit the hero and publish, **then** version 8 is live within 2 minutes, without approval, and version 7 is in history.
- **Given** version 8 has a mistake, **when** I click "Restore" on version 7, **then** version 7's content is live within 60 seconds and history shows "v9: rolled back to v7".

**US-3.3 Connect my own domain** (FR-TA-051, FR-TA-052, FR-TA-053, FR-TA-054)
As a tenant owner with a GoDaddy domain, I want step-by-step DNS instructions so that my site runs on `www.acmehub.in` with SSL.
- **Given** I choose "Use my own domain" and enter `www.acmehub.in`, **when** the system detects GoDaddy nameservers, **then** I see GoDaddy-specific steps with exact record names and values to copy, including apex forwarding to `www`.
- **Given** I've added the records, **when** DNS check runs, **then** each record shows "Found" or "Wrong value: expected X, found Y", and once all pass, SSL is issued and the domain shows "Live" within 30 minutes of verification.
- **Given** my custom domain is live, **when** someone visits `acme-hub.cowos.in`, **then** they get a 301 redirect to `https://www.acmehub.in` with the same path.
- **Given** I open the domain screen, **when** I look at the choices, **then** I see exactly two radio buttons, "Use a Cowos address" (`acme-hub.cowos.in` and `acme-hub.cowos.in/book`) and "Use my own domain", and with my own domain live my booking app is at `https://www.acmehub.in/book` (v0.7, C29).
- **Given** DNS verification hasn't succeeded within 72 hours, **when** the window ends, **then** I get an email with troubleshooting tips and a "Check again" button, and the platform subdomain stays live.

**US-3.4 A fast website that search engines find** (FR-TW-001, 002, 003, 007, 008, 010 S, 013 S, FR-TA-050, FR-PL-011 S, FR-PL-090) · **Draft, not approved**
As an owner, I want my site to load quickly and rank so that customers find me.
- **Given** my site is published, **when** a visitor opens my subdomain or domain, **then** they get a ready-made page in my branding with "Powered by Cowos" last in the footer.
- **Given** a search engine reads a page, **when** it does, **then** it finds the title, description, canonical address, share tags, business data, sitemap and robots file. A Trial tenant's subdomain says `noindex`.
- **Given** I change a price, **when** a few minutes pass, **then** the site shows it without my publishing, with "Prices confirmed at checkout".
- **Given** a wrong address on my site, **when** a visitor opens it, **then** they see a not-found page in my theme.
- **Given** the settings page, **when** I look, **then** my `cowos.in` website and booking addresses are always shown.

**US-3.5 Reach the space from the website** (FR-TW-004, FR-TW-005, FR-TW-006, FR-TW-009) · **Draft, not approved**
As a visitor, I want to book, call or write from any page so that I can act when I decide.
- **Given** I press Book on the meeting room, **when** the booking app opens, **then** that product is already selected.
- **Given** I send the contact form, **when** it is accepted, **then** it is saved in the space's Enquiries list and the space is told by email and WhatsApp (US-7.4; leads are Phase 2, C27). A bot filling the hidden field is rejected.
- **Given** I'm on a phone, **when** I scroll, **then** one floating Book bar with a WhatsApp button shows, and nothing else floats.

**US-3.6 Be warned when my domain breaks** (FR-TA-055, FR-PL-020) · **Draft, not approved**
As an owner, I want to know if my domain stops working so that I can fix it before I lose bookings.
- **Given** my DNS no longer points to Cowos, **when** the daily check runs, **then** I get an email and an admin banner saying what is wrong, and my `cowos.in` address keeps working.
- **Given** I remove a domain, **when** removal finishes, **then** it no longer serves my site and its certificate is released.

---

## E4 · Inventory, pricing and policies

**US-4.1 Create a meeting room product** (FR-TA-061, FR-TA-062, FR-TA-064, FR-TA-066)
As a tenant owner, I want to add my two meeting rooms with hourly prices so that customers can book them online.
- **Given** I create product "Meeting Rooms" of type Meeting Room with units "Boardroom (10 seats)" and "Huddle (4 seats)", hourly price ₹600 and ₹300 GST exclusive, 15-minute buffer after, minimum 1 hour, **when** I save, **then** both units appear in the booking app with their own prices, and their free start times show in the start-times list (1A).
- **Given** a booking ends at 11:00 in the Boardroom, **when** a customer picks the Boardroom and a 1h duration, **then** no start time between 11:00 and 11:15 is listed, and 11:15 is the next start option.

**US-4.2 Create a hot desk day pass pool** (FR-TA-063)
As a tenant owner, I want 30 flexible seats sold as day passes so that I don't need to label each seat.
- **Given** a hot desk product with daily capacity 30, **when** 28 seats are booked for 12 Nov, **then** customers see "2 left" and can book at most 2 seats for that date.
- **Given** capacity is reached, **when** a customer selects 12 Nov, **then** the date shows "Sold out".

**US-4.3 Configure cancellation policy** (FR-TA-080, FR-TA-081)
As a tenant owner, I want to set refund tiers so that cancellations are handled without arguments.
- **Given** I set "100% if ≥24h before, 50% if ≥2h before, 0% otherwise" on Meeting Rooms, **when** a customer views checkout, **then** the policy summary shows exactly these tiers in plain language.
- **Given** a customer cancels 5 hours before a ₹1,180 booking, **when** the refund is calculated, **then** it is ₹590 and shown to the customer before they confirm.

**US-4.4 Holidays** (FR-TA-060)
As a tenant owner, I want to mark Diwali as closed so that nobody books that day.
- **Given** I add 1 Nov 2026 as a holiday for my location, **when** a customer opens the calendar, **then** 1 Nov is shown closed for all products, and existing bookings on that date are listed for me to handle.

**US-4.5 Create my own promo code** (FR-TA-150, FR-TA-156, FR-TA-157)
As a tenant owner, I want to create promo codes myself so that I can run my own offers without asking SSPL.
- **Given** I'm on Promotions in the Tenant Admin, **when** I create `MONSOON15` (15% off meeting rooms, max ₹300, valid 1–31 July, 100 uses, public), **then** it is active immediately, shown as an offer on the meeting rooms page, and customers can apply it at checkout.
- **Given** `MONSOON15` has reached 100 uses, **when** a customer applies it, **then** they see "This offer has ended", and my promo list shows 100/100 used with the total discount given.
- **Given** I'm a Manager assigned to the Madhapur location, **when** I create a code, **then** I can only apply it to Madhapur products.
- **Given** I pause a code, **when** a customer applies it, **then** it is rejected, and bookings that already used it are unaffected.

**US-4.6 Draw my space as a seat map** (FR-TA-068, FR-TA-068a, FR-TA-068b, FR-TA-068c)
As a tenant owner, I want to draw my hall the way it really is so that customers can choose a seat without calling me.
- **Given** I open Inventory → Seat maps for my Madhapur location, **when** I create "Ground floor · Main hall" from the template "Rows of desks" (4 rows of 6 with a centre aisle), **then** I see a 6 × 8 grid with 24 desks labelled A1–A6 to D1–D6, and a prompt to assign them to a product (DR3-13A).
- **Given** the map is open on my phone, **when** I drag across row B with the Aisle tool, **then** those cells become aisle, the row B seats are removed from the draft, no other seat changes its label, and Undo brings them back (DR3-13A).
- **Given** I paint a 2 × 3 Cabin block and link it to "Cabin 3", **when** I press Publish map, **then** the map goes live in the booking app within a minute, without publishing my website.
- **Given** 4 desks are not assigned to any product, **when** I press Publish map, **then** publishing is blocked and those 4 desks are highlighted with "Assign these seats to a product".
- **Given** I assign 20 desks to "Hot desk day pass", **when** I open that product, **then** its capacity shows 20, can't be typed, and Seat choice is set to Optional.

**US-4.7 A booked seat can't disappear from the map** (FR-TA-068c, FR-TA-068f)
As a tenant owner, I want the map to protect seats people have already booked so that no customer turns up to a seat that no longer exists.
- **Given** seat A3 has a booking on 20 Nov, **when** I paint A3 as Wall and press Publish map, **then** publishing is blocked, and the editor lists the 20 Nov booking with a "Move to another seat" link.
- **Given** I move that booking to A4, **when** I publish again, **then** the map goes live and the customer gets an email and WhatsApp with the new seat, and their desk pass shows A4.

**US-4.9 Seats for bookings sold before the map** (FR-TA-068c, FR-TA-068f)
As a tenant owner, I want bookings I sold before drawing the map to get real seats so that nobody is double-seated.
- **Given** my hot desk product has 3 bookings for 12 Nov and no map, **when** I publish a map with 20 desks assigned to it, **then** each of the 3 bookings gets a different seat, each customer gets an email and WhatsApp with their seat, and 17 seats show free for 12 Nov.
- **Given** 14 bookings for 12 Nov and a map with 12 desks, **when** I publish, **then** publishing is blocked with "12 Nov: 14 bookings, 12 seats" and nothing changes.
- **Given** a customer is booking seat B2 while I publish a map that removes B2, **when** both finish, **then** either my publish is blocked because B2 is booked, or the customer sees "B2 was just booked · pick another seat"; nobody ends up on a removed seat.

**US-4.10 Upload my floor plan and trace over it** (FR-TA-068g, FR-TA-068h, FR-TA-068k) · Added v0.5
As an owner, I want to upload each floor's plan and paint my seats over it so that the map matches my real space.
- **Given** my Madhapur location has 3 floors, **when** I set the floor count to 3 and upload a plan for the ground floor, **then** the plan shows behind the grid and I can set the cell size and line the plan up before painting.
- **Given** my ground floor is L-shaped, **when** I paint only the cells inside the plan's outline and publish, **then** the booking app shows an L-shaped map.
- **Given** I rearranged the 1st floor, **when** I replace its plan picture and edit the draft, **then** the live map is unchanged until I publish, and a seat with future bookings can't be removed until I move them.

**US-4.11 Price my seats by type** (FR-TA-068i, FR-TA-068j) · Added v0.5
As an owner, I want open desks, partition desks and cubicles to have different prices so that I charge what each seat is worth.
- **Given** I created the seat types Open desk, Partition desk (2 sides) and Cubicle, **when** I select seats A1–A6 and choose Cubicle, **then** those cells draw with three thick edges.
- **Given** the day pass sells by day and month, **when** I enter ₹400, ₹500 and ₹650 per day for the three types, **then** the product page shows "from ₹400/day" and each seat shows its own price.
- **Given** I raise the Cubicle day price to ₹700, **when** a customer who already paid ₹650 opens their booking, **then** their price is still ₹650.

**US-4.12 List my amenities** (FR-TA-072, FR-BA-047) · Added v0.5
As an owner, I want to choose which amenities my space shows so that customers know what they get.
- **Given** the starter list, **when** I switch on Wi-Fi, pantry, coffee, fridge and oven and add "Terrace seating", **then** the booking app shows those six with icons and labels within a minute.
- **Given** I mark Parking as paid with the note "₹50/day", **when** a customer opens the amenities, **then** Parking shows "Paid · ₹50/day".

**US-4.15 Show each seat, cabin and room in photos** (FR-TA-068m, FR-TA-024) · Added v0.6 · **Draft, not approved**
As an owner, I want to add photos to seats and cabins while I draw my map so that customers know what they're booking.
- **Given** I select cabin C2 in the builder, **when** I add 3 photos with alt text, **then** they show in C2's panel in my order and in "Preview as customer", but not in the live booking app until I publish the map.
- **Given** I select 12 open desks, **when** I choose "Add photos to 12 seats" with 2 photos, **then** all 12 seats show those photos and each file is stored once.
- **Given** a seat already has 5 photos, **when** I try to add a sixth, **then** I'm told the limit is 5 per seat.
- **Given** I upload a photo without alt text, **when** I save, **then** I'm shown a suggested alt text that I must confirm or edit.

**US-4.16 Give a promo code to a particular customer** (FR-TA-150, FR-TA-150a, FR-TA-156, FR-TA-159, FR-BA-016) · Added v0.7 · **Draft, not approved**
As a tenant owner, I want to give a promo code to one customer so that I can reward or win back that person without a public offer.
- **Given** I'm creating a promo code, **when** I limit it to the customers Ravi and Priya picked from my customer list and save, **then** the code is Private, is never shown in offer banners, and keeps all the other promo code rules (type, value, max discount, validity, usage limits, products, locations).
- **Given** I open Ravi's profile, **when** I choose "Give a promo code", **then** the promo code form opens with Ravi already chosen, and after I save, his profile lists the code and shows it as not used.
- **Given** Ravi is signed in to the booking app, **when** he applies the code at checkout, **then** the discount applies, and his profile shows the code as used.
- **Given** another customer, or someone not signed in, types Ravi's code, **when** they apply it, **then** they see "This code isn't valid", the same message as for an unknown code [proposed].
- **Given** I'm a Manager assigned to Madhapur, **when** I give a code to a customer, **then** I can only apply it to Madhapur products.
- **Given** I send the code to Ravi by WhatsApp, SMS or email from his profile, **when** the message is sent, **then** it is charged to my wallet like any other message (Pricing Rule #6) [proposed].
- **Given** front desk staff apply a promo code for a customer (US-8.11), **when** the code was given only to Ravi and the booking is for another customer, **then** it is refused.

**US-4.8 See today on the map** (FR-TA-068e) · After launch (CEO review 3, R3-C4)
As front desk staff, I want to see who sits where today so that I can greet people and fix mix-ups quickly.
- **Given** 12 seats are booked today and 5 guests have checked in, **when** I open Today on the map, **then** the 5 seats show checked in, 7 show booked, the rest free, and tapping a seat shows the customer's name.
- **Given** a customer asks to sit by the window, **when** I drag their booking from C2 to A1 (free, tagged window), **then** the booking moves and the customer is notified.

**US-4.13 Sell extras with a booking** (FR-TA-065 S, FR-TA-070 S, FR-TA-071 S) · **Draft, not approved**
As an owner, I want add-ons, deposits and fees so that I charge for everything I provide.
- **Given** a "Projector ₹200 per booking" add-on, **when** a customer adds it, **then** the total and invoice show it as its own line.
- **Given** a ₹5,000 deposit on a monthly cabin, **when** a customer checks out, **then** the deposit is shown separately.
- **Given** I never switch on the convenience fee, **when** a customer pays, **then** there is no fee line. Cowos adds none of its own.

**US-4.14 Publish my privacy policy and terms** (FR-TA-082) · **Draft, not approved**
As an owner, I want ready-made policy pages so that my site is compliant without a lawyer.
- **Given** my business details and grievance officer, **when** I generate the pages, **then** both are filled with them and linked in the footer.
- **Given** I edit the text, **when** I save, **then** I'm warned that edits are my responsibility.

---

## E5 · Payment gateway and invoicing

**US-5.1 Connect Razorpay** (FR-TA-130, FR-TA-131, FR-TA-007)
As a tenant owner, I want to connect my Razorpay account so that payments come straight to my bank.
- **Given** I have MFA enabled, **when** I click "Connect Razorpay" and approve access on Razorpay, **then** I return to Cowos with status "Connected: Acme Hub LLP (live)" and Instant Book products can be published.
- **Given** I don't have MFA enabled, **when** I click "Connect Razorpay", **then** I'm asked to set up MFA first.
- **Given** my Razorpay KYC is pending, **when** I open Payments, **then** I see "Razorpay: waiting for approval (usually 1–5 days)", I can still publish with Book a tour, Request to Book and offline payment, and my Instant Book products show as "Request" until Razorpay is live; on activation I get a one-tap "Turn on instant booking" (33A).
- **Given** OAuth isn't available for my account, **when** I choose "Use API keys", **then** keys are validated with a test call, the secret is stored encrypted, and only the last 4 characters of the key ID are shown afterwards.

**US-5.2 GST invoice for a company customer** (FR-TA-136, FR-BA-023)
As a startup admin, I want invoices with my company GSTIN so that my company can claim input tax credit.
- **Given** I belong to company "Byteloom Pvt Ltd" with a valid GSTIN and choose "Bill to company", **when** my payment succeeds, **then** a tax invoice is generated with the tenant's GSTIN, Byteloom's GSTIN and address, SAC 997212, taxable value, CGST 9% + SGST 9% (property in the same state as the tenant registration), and a sequential number in the tenant's series for the FY.

**US-5.3 Credit note on refund** (FR-TA-137)
As a tenant owner, I want refunds after invoicing to create credit notes so that my GST filings are correct.
- **Given** invoice `WL/26-27/0042` for ₹1,180 exists, **when** a ₹590 refund is processed, **then** credit note `WL-CN/26-27/0007` for ₹590 (₹500 taxable + ₹90 GST) referencing `WL/26-27/0042` is generated, and the original invoice is unchanged.

**US-5.4 Record an offline payment** (FR-TA-134)
As a front-desk executive, I want to record a cash payment so that the booking is confirmed without online payment.
- **Given** a walk-in customer pays ₹350 cash for a day pass, **when** I create the booking and choose "Record offline payment: Cash", **then** the booking is confirmed, an invoice is generated, the payment appears with method "Cash" and my name as recorder.

**US-5.5 Set up my invoices** (FR-TA-135, FR-PL-052) · **Draft, not approved**
As an owner, I want my numbering and details on invoices so that my accounts are in order.
- **Given** a prefix `WL` for Madhapur, **when** two invoices are issued at the same moment, **then** they get consecutive numbers with no gap or repeat.
- **Given** 1 April, **when** the first invoice of the year is issued, **then** numbering restarts for the new financial year.
- **Given** I change my logo or footer, **when** I download an old invoice, **then** it is the same as when issued.

**US-5.6 See payments and test safely** (FR-TA-132, FR-TA-133) · **Draft, not approved**
As an owner, I want a payments list and a test mode so that I can check money and try things without charging.
- **Given** payments this month, **when** I open Payments, **then** each shows date, customer, booking, method, amount, gateway fee, status and refund status, and I can filter and export.
- **Given** test mode, **when** I book in preview, **then** no real money moves, and Instant Book products need live mode before publishing.

**US-5.7 Manage security deposits** (FR-TA-140 S) · **Draft, not approved**
As an owner, I want to track deposits so that I return the right amount.
- **Given** a ₹5,000 deposit held, **when** I refund it with a ₹500 deduction and a note, **then** ₹4,500 is refunded and both appear on the record.

---

## E6 · Customer instant booking

**US-6.1 Book a meeting room and pay by UPI** (FR-BA-012, FR-BA-013, FR-BA-015, FR-BA-017, FR-BA-018, FR-BA-019, FR-BA-026)
As a customer, I want to book the boardroom for tomorrow 10–12 and pay with UPI so that it's guaranteed.
- **Given** the Boardroom is free tomorrow 10:00–12:00, **when** I pick tomorrow in the date strip and the 2h duration chip, **then** I see a list of start times including "10:00 – 12:00 · ₹1,416", with availability as text (1A).
- **Given** I chose the 10:00 – 12:00 start time, **when** I tap Continue, **then** I see the summary: slot, total, "Pay to <tenant legal name>", "incl. GST ₹216 ▸" (tap to expand) and a one-line cancellation policy; nothing is held yet (2A).
- **Given** I verified my phone OTP on step 2, **when** step 3 starts, **then** the slot is held for 10 minutes with a visible countdown, the price is re-quoted (any difference shown before Razorpay opens), and Razorpay Checkout opens for the tenant's account (2A).
- **Given** I complete payment, **when** the app is waiting for the server, **then** I see "Confirming your payment…" for up to 2 minutes, never an error, and then a confirmation with my desk pass and QR; I receive email + WhatsApp confirmation within 1 minute with an invoice PDF (or "Invoice being prepared") and add-to-calendar link (9A).
- **Given** someone else took the slot while I was verifying my OTP, **when** the hold is attempted, **then** I'm told the time was just booked and the next free times show inline. A double booking is never created.
- **Given** my hold expired and the slot is still free, **when** I return to checkout, **then** I can retry with one tap (9A).
- **Given** my hold expired and my payment succeeds after the slot was taken by someone else, **when** the late payment is detected, **then** I see "Full refund of ₹1,416 started, 5–7 working days" plus the next free times (9A).
- **Given** I come back from my UPI app or reload, **when** `/book/checkout/{bookingRef}` opens in my session, **then** I land on the booking's current state; without my session I'm asked for OTP first, and another customer's session gets 404 (R16).

**US-6.2 Log in at checkout with phone OTP** (FR-BA-001, FR-BA-002, FR-BA-003)
As a first-time customer, I want to browse without an account and only verify my phone at checkout so that booking is quick.
- **Given** I'm not logged in and I'm on the checkout summary, **when** I tap Continue, **then** I'm asked for my mobile number, receive an OTP by SMS (or WhatsApp if I choose), and after verifying, the hold starts and I continue to payment without losing my selection (2A).
- **Given** I'm a new customer, **when** I verify my OTP, **then** I see the tenant's privacy notice and an unticked optional marketing consent checkbox, and my consent choice is stored with the notice version.

**US-6.3 Apply a coupon** (FR-BA-016, FR-TA-150)
As a customer, I want to apply a coupon so that I get the advertised discount.
- **Given** coupon `FIRST20` gives 20% off up to ₹200 on first bookings, **when** I apply it to my first ₹1,200 booking, **then** the discount shows as ₹200 and GST is calculated on the discounted taxable value.
- **Given** I already have a past booking, **when** I apply `FIRST20`, **then** I see "This coupon is valid on your first booking only".

**US-6.4 Pick my seat like a movie ticket** (FR-BA-013, FR-BA-017, FR-BA-019, NFR-A11Y-10)
As a freelancer, I want to choose a window seat when I book a day pass so that I know where I'll sit before I arrive.
- **Given** the day pass product has a seat map with Seat choice Optional, **when** I choose 12 Nov, **then** I see "Choose your seat" with free seats green, booked grey, out of service hatched, and an "Any available seat" button that books without picking.
- **Given** I tap A1 (window, power), **when** it turns gold and I continue, **then** checkout shows "Seat A1" and my hold covers A1 for 10 minutes.
- **Given** someone else books A1 while I verify my OTP, **when** my hold is created, **then** I see "A1 was just booked · pick another seat" on a refreshed map, and nothing is charged.
- *(After launch, R3-C4)* **Given** I book 3 seats, **when** I tap "Seat us together", **then** 3 adjacent free seats are picked for me, and I can change any of them.
- **Given** I use a screen reader, **when** I switch to List view, **then** I can pick the same free seats grouped by row, each read as "A1, window, free".
- **Given** my booking is confirmed, **when** I open the confirmation and desk pass, **then** both show seat A1.

**US-6.5 Choose a floor and a seat type** (FR-BA-013a) · Added v0.5
As a customer, I want to see each floor and what each kind of seat costs so that I pick the seat that suits me.
- **Given** the space has two published floors, **when** I open "Choose your seat", **then** I see a tab per floor with its free-seat count and can switch between them.
- **Given** the legend shows "Open desk ₹400 · Cubicle ₹650", **when** I pick cubicle E3 on the 1st floor, **then** the total shows ₹650 plus GST and my confirmation says "1st floor · E3 · Cubicle".

**US-6.9 See the seat or cabin before I pick it** (FR-BA-013b) · Added v0.6 · **Draft, not approved**
As a customer, I want to see a photo of a seat or cabin before I pick it so that I know what I'm paying for.
- **Given** cubicle E3 has 2 photos, **when** I tap it, **then** a sheet shows the photos, "1st floor · E3 · Cubicle", its tags and ₹650, with "Pick this seat".
- **Given** open desk A4 has no photos but the Open desk type has one, **when** I tap A4, **then** the sheet shows the Open desk photo.
- **Given** B2 is booked, **when** I tap it, **then** I can see its photos and that it is booked, with no pick button.
- **Given** I use a screen reader in the list view, **when** I open "Photos" for E3, **then** each photo's alt text is read.
- **Given** I'm on a slow 4G phone, **when** the seat map opens, **then** no seat photos download until I open a seat.

**US-6.6 Show my desk pass at the door** (FR-BA-037, FR-BA-019) · **Draft, not approved**
As a customer, I want a pass on my phone so that I can get in without searching my email.
- **Given** my booking is confirmed, **when** I open the pass link without signing in, **then** I see a large QR, my first name and last initial, date, time, room or seat and the space's logo.
- **Given** my booking is cancelled, rescheduled or over, **when** I open the old link, **then** it no longer works.
- **Given** I opened the pass earlier and now have no network, **when** I open it again before the booking ends, **then** the pass and QR still show.
- **Given** someone reads the link address, **when** they inspect it, **then** it holds no name, phone or email.

**US-6.7 Find what to book** (FR-BA-010, 011, 014, 043, 044, 045, FR-EM-003) · **Draft, not approved**
As a customer, I want to see what's free today and what it costs so that I can book in a few taps.
- **Given** seats are free today, **when** I open the app, **then** I see "Today: <n> seats left · Day pass ₹<price> · Book", then meeting rooms with their next free time.
- **Given** a product page, **when** it opens, **then** I see photos, capacity and price, amenities, add-ons, a one-line policy and a "Check times" bar, and can choose hours, days, months or seats as the product allows.
- **Given** an error, **when** it shows, **then** it speaks as the space and gives the space's phone or WhatsApp.
- **Given** the space set a return link, **when** I press "return to website", **then** I go there.

**US-6.8 See my bookings, invoices and profile** (FR-BA-004, 006, 030, 033) · **Draft, not approved**
As a customer, I want my bookings and invoices in one place so that I don't search my email.
- **Given** I have bookings, **when** I open My bookings, **then** the next one is on top with "Show pass", followed by Upcoming, Past and Cancelled.
- **Given** a paid booking, **when** I open Invoices, **then** I can download its invoice and any credit note.
- **Given** I add my company GSTIN to my profile, **when** I next book, **then** I can bill to the company.
- **Given** I use two spaces on Cowos, **when** I sign in to one, **then** I'm not signed in to the other and neither sees the other's data.

---

## E7 · Requests, enquiries and tours

**US-7.1 Request an event space** (FR-BA-020, FR-TA-093)
As a customer, I want to request the event hall for a Saturday workshop so that the space can confirm my setup.
- **Given** the event hall uses Request to Book with a 24h SLA, **when** I submit a request for 60 people with notes, **then** I see "Awaiting confirmation" and the tenant gets a staff notification.
- **Given** the tenant approves, **when** approval is saved, **then** I get a payment link valid for 24 hours, and the slot is reserved for me until the link expires.
- **Given** the tenant doesn't respond in 24 hours, **when** the SLA expires, **then** the request is auto-declined and I'm notified with the tenant's phone number.

**US-7.2 Book a tour for a private cabin** (FR-BA-021, FR-TA-069, FR-TA-184)
As a startup founder, I want to schedule a visit to see a 6-seat cabin so that I can decide before committing.
- **Given** the tenant has tour slots Mon–Sat 11:00–17:00, **when** I pick Thursday 15:00, team size 6, move-in 1 Dec, **then** the tour is saved in the tenant's Enquiries list (US-7.4), I get a confirmation with directions, and the Owner gets an email and a WhatsApp notification. From Phase 2 the tour also creates a lead at stage "Tour scheduled" (FR-TA-112, C27).

**US-7.4 See every enquiry in one list** (FR-TA-184) · Added v0.7 · **Draft, not approved**
As a tenant owner, I want each website enquiry and tour request sent to me and kept in a list so that I don't lose one while the leads pipeline is not yet there.
- **Given** a visitor sends my website contact form, an Enquire product form or a tour request, **when** it is accepted, **then** I get it by email and WhatsApp, sent as a platform message and not charged to my wallet, and it is added to Enquiries in the Tenant Admin [proposed].
- **Given** I open Enquiries, **when** the list loads, **then** I see each enquiry's date, type, name, phone, email, product and message, newest first, and I can call or WhatsApp the person from it [proposed].
- **Given** an enquiry, **when** I try to edit it, change its stage or convert it to a customer, **then** I can't; the list is read-only at launch, and Phase 2 turns enquiries into leads (13 OQ58).
- **Given** the WhatsApp message to me fails, **when** I open Enquiries, **then** the enquiry is still there.
- **Given** I export all my data (US-12.2), **when** the file is ready, **then** it includes my enquiries.

**US-7.3 Work the lead pipeline** (FR-TA-112, FR-TA-113) · (Phase 2, v0.7 C27)
As a tenant owner, I want to move leads through stages so that I don't lose deals.
- **Given** a lead at "Tour done", **when** I move it to "Won" and click "Create booking", **then** a customer record is created (or matched by phone) and a monthly booking form opens prefilled with the cabin and start date.
- **Given** a lead has a follow-up date of today, **when** I open the dashboard, **then** it appears under "Follow-ups due".

---

## E8 · Booking management and front desk

**US-8.1 Customer cancels within policy** (FR-BA-031, FR-TA-094, FR-PL-050)
As a customer, I want to cancel a booking and see my refund before confirming so that there are no surprises.
- **Given** a confirmed booking 30 hours away with 100% refund tier, **when** I tap Cancel, **then** I see "You'll get ₹1,416 back to your original payment method in 5–7 working days", and after confirming, the booking is `Cancelled`, a refund is created on the tenant's Razorpay account, and a credit note is issued.
- **Given** the refund fails at the gateway, **when** the failure webhook arrives, **then** the tenant sees a "Refund failed" alert with a retry action, and I'm told the tenant will contact me.

**US-8.2 Front desk check-in** (FR-TA-091, FR-TA-096)
As a front-desk executive, I want to scan a customer's QR code so that check-in takes seconds.
- **Given** a day-pass booking for today, **when** I scan its QR code with the admin app on my phone, **then** the booking shows "Checked in at 09:42 by Sneha".
- **Given** I scan a QR for a booking at another tenant or another date, **when** the scan completes, **then** I see "Not valid here/today" without revealing the other booking's details.

**US-8.3 Owner overrides a refund** (FR-TA-094)
As a tenant owner, I want to give a full refund outside the policy so that I can keep a good customer happy.
- **Given** the policy gives 0% refund, **when** I choose "Override" and enter ₹1,416 with reason "Power outage", **then** the refund is processed, the audit log records my name, the policy amount, the override amount and the reason.

**US-8.4 Reschedule** (FR-BA-032, FR-TA-095)
As a customer, I want to move my meeting from Tuesday to Wednesday so that I don't lose my money.
- **Given** I'm before the free-cancellation cutoff and Wednesday 10–12 is free, **when** I reschedule, **then** the booking moves, no extra payment is required for the same price, and both of us get updated notifications with a new `.ics`.

**US-8.5 Renew my booking** (FR-BA-038, FR-TA-095a) · Added v0.5
As a customer, I want to renew before my booking ends so that I keep my seat.
- **Given** my month in Cabin 2 ends on 30 Nov and Cabin 2 is free in December, **when** I tap Renew and pay, **then** I have a new booking for Cabin 2 from 1 Dec with its own invoice.
- **Given** Cabin 2 is already booked for December, **when** I tap Renew, **then** I'm told Cabin 2 isn't free and offered the other free cabins.
- **Given** my meeting room ends at 12:00 and 12:00–13:00 is free, **when** I tap Extend by 1 hour and pay, **then** my booking runs to 13:00.

**US-8.6 Be told my booking is ending** (FR-BA-039, FR-TA-084) · Added v0.5
As a customer, I want a reminder before my booking ends so that I don't lose my place by accident.
- **Given** the tenant's monthly alerts are at 7 and 2 days, **when** my monthly booking is 7 days from its end and not renewed, **then** I get "Your cabin booking ends on 30 Nov. Renew to keep Cabin 2." with a Renew link.
- **Given** I already renewed, **when** the 2-day alert time comes, **then** nothing is sent.
- **Given** my hourly booking ends in 15 minutes and the next slot is taken, **when** the alert time comes, **then** no "extend" alert is sent.

**US-8.7 Validate a booking inside the check-in window** (FR-TA-083, FR-TA-096a, FR-BA-046) · Added v0.5
As front desk staff, I want to validate a customer by QR or code only close to their booking time so that people can't use a booking early.
- **Given** check-in opens 10 minutes before the start and a booking starts at 10:00, **when** I scan the pass at 9:40, **then** I see "Check-in opens at 9:50" and the customer is not checked in.
- **Given** it is 9:55 and my camera doesn't work, **when** I type the customer's 6-digit code, **then** I see their name, seat and time and they are checked in.
- **Given** a customer arrives 30 minutes early and I'm a Manager, **when** I check them in with the reason "arrived early", **then** they are checked in and the override is in the audit log.

**US-8.8 Choose which messages go out** (FR-TA-170, FR-TA-171, FR-BA-040, FR-PL-041) · **Draft, not approved**
As an owner, I want to choose channels per event so that customers hear what matters and I control the cost.
- **Given** I switch WhatsApp off for reminders, **when** a reminder is due, **then** it goes by email and my other events are unchanged.
- **Given** a customer opted out of SMS, **when** an event would send them one, **then** no SMS is sent. Email always goes.
- **Given** I edit the confirmation email's subject and intro, **when** the next booking is confirmed, **then** the email uses my text inside the platform layout. SMS and WhatsApp use the approved templates.
- **Given** a reminder falls between 9 PM and 8 AM IST and the booking isn't inside that window, **when** it is due, **then** it waits until 8 AM.

**US-8.9 See my day on the dashboard** (FR-TA-173) · **Draft, not approved**
As an owner, I want today's numbers on one screen so that I know what needs attention.
- **Given** I sign in, **when** the dashboard opens, **then** I see today's bookings, this month's revenue (online and offline), occupancy by product, pending requests, unpaid invoices and visitor count. The "new leads" tile is Phase 2 (C27).
- **Given** my first online booking is paid, **when** I open the dashboard, **then** a card says "Your first online booking: ₹<amount> straight to your bank. Cowos took ₹0." with a share button, I get it on WhatsApp once, and a dismissed card never returns.

**US-8.10 See bookings on a calendar and their history** (FR-TA-090, FR-TA-097) · **Draft, not approved**
As front desk staff, I want a calendar and a timeline so that I can answer any question about a booking.
- **Given** bookings this week, **when** I open the calendar, **then** I can switch day, week and month, filter by location, product, unit and status, and see meeting rooms on a timeline.
- **Given** a booking, **when** I open it, **then** I see when it was created, held, paid, invoiced, messaged (with delivery status), checked in, changed and refunded, and by whom.

**US-8.11 Book for a customer** (FR-TA-092, FR-TA-159 S, FR-PL-080) · **Draft, not approved**
As front desk staff, I want to book for someone on the phone or at the desk so that every booking is recorded.
- **Given** a caller, **when** I create a booking and choose "Send payment link", **then** the slot is held until the link expires and they get the link.
- **Given** I'm Staff, **when** I try to mark it complimentary, **then** I can't; a Manager can, with a reason.
- **Given** a promo code, **when** I apply it for the customer, **then** the same rules apply as online.
- **Given** the booking is confirmed, **when** the customer gets the message, **then** it has a calendar file and a Google Calendar link.

**US-8.12 Manage customers and companies** (FR-TA-110, 111, 114 S, 115) · **Draft, not approved**
As an owner, I want my customers and companies in one place so that I can serve and bill them.
- **Given** I search a phone number, **when** results show, **then** I can open the profile with bookings, payments, invoices, notes and consent records.
- **Given** a company with a GSTIN, **when** a member books, **then** it can be billed to the company.
- **Given** a CSV with 3 bad rows, **when** I import it, **then** I see which rows failed and why.
- **Given** the customer list, **when** I export it, **then** I get a CSV or Excel file.

**US-8.13 See who changed what** (FR-TA-178, FR-PL-070) · **Draft, not approved**
As an owner, I want a change history so that I can trace a mistake.
- **Given** a Manager changes a price, **when** I open the audit log, **then** I see who, when, the old value and the new value.
- **Given** anyone, including SSPL support, **when** they try to edit or delete an entry, **then** they can't.

**US-8.14 Let customers check themselves in at the door** (FR-TA-083, FR-TA-096b) · Added v0.7 · **Draft, not approved**
As an owner, I want customers to check themselves in by scanning a QR at the door so that my front desk isn't a queue.
- **Given** self check-in is off for a location, **when** a customer scans an old door QR there, **then** they see "Self check-in isn't available here · Ask at the desk" and nothing is checked in.
- **Given** I turn self check-in on with Printed poster, **when** I download the poster, **then** it shows my logo, the location name, "Scan to check in" and a QR that opens only this location's check-in page.
- **Given** a poster is printed, **when** I choose "Make a new poster", **then** a scan of the old poster is refused and the change is in the audit log.
- **Given** I choose Door screen and link a tablet, **when** the screen has been open for a minute, **then** its QR has changed at least once and a photo of the first code is refused.
- **Given** a customer checked themselves in, **when** I open Today, **then** I see "Self (poster)" or "Self (door screen)" and the time, and as a Manager I can undo it with a reason.

**US-8.15 Check myself in at the door** (FR-BA-048, FR-BA-037, FR-TA-096a) · Added v0.7 · **Draft, not approved**
As a customer, I want to scan the QR at the door so that I can go straight to my seat.
- **Given** my booking starts at 10:00, check-in opens 10 minutes before and it is 9:55, **when** I open my pass, tap "Check in at the door" and scan the door QR, **then** I see my seat and time in green and I am checked in, without signing in.
- **Given** it is 9:40, **when** I scan the door QR, **then** I see "Check-in opens at 9:50" and I am not checked in.
- **Given** I scan the door QR with my phone's camera and I'm not signed in, **when** I sign in with the OTP, **then** I see my bookings at this location for today and can check in.
- **Given** I have a desk and a meeting room here inside the window, **when** I scan, **then** I choose which to check in, or check in both.
- **Given** I scan another space's door QR, **when** the page opens, **then** none of my bookings is checked in and I'm told the booking isn't at this location.

---

## E9 · Platform billing, dunning and suspension

**US-9.1 Add a payment method to go Active** (FR-TA-176, FR-PL-062, FR-PL-063) · (Phase 2, v0.7 C27)
At launch SSPL activates the tenant and records how it pays (US-10.18).
As a trial tenant, I want to add a payment method so that I can use my own domain and get indexed.
- **Given** I'm in Trial, **when** I add a custom domain, **then** I'm told custom domains need an Active tenant and shown "Add a payment method"; there is no plan picker (28A).
- **Given** I'm in Trial, **when** I add a payment method (Razorpay payment link details, or UPI Autopay / e-mandate with a ₹5,000 maximum), **then** my tenant becomes `Active` straight away, the domain step unlocks and my site is no longer `noindex`; my first server invoice arrives on the 1st of the next month, for the server units used since I became Active (Pricing Rules #5, #7).

**US-9.2 Transparent billing page** (FR-TA-175, FR-PL-064, FR-PL-068, FR-MW-003) · (Phase 2, v0.7 C27)
At launch the Owner gets each server invoice by email and WhatsApp, with units per meter and the slab breakdown on a Usage plan (US-9.6), and sees the status banner (US-9.11).
As a tenant owner, I want to see exactly what I'm paying for so that I trust Cowos.
- **Given** I open Billing, **when** the page loads, **then** I see my latest server invoice (issued on the 1st, due date, amount with GST, status) with one line per server meter showing units and the slab breakdown, "0% commission: ₹0 on ₹3,42,000 of bookings" and my wallet balance, but never another tenant's usage (5A, Pricing Rule #5).
- **Given** it's mid-month, **when** I open Billing, **then** I see month-to-date units per server meter with the slab breakdown and "This month so far: about ₹<amount> + GST · estimate, final on the 1st", updated daily (15A).
- **Given** I want to check an invoice line, **when** I open the invoice, **then** I see the daily units per meter behind it (FR-PL-068).

**US-9.3 Restricted after non-payment** (FR-PL-062, FR-PL-063, FR-PL-012)
As SSPL, I want to restrict, not break, a non-paying tenant so that their customers aren't harmed.
- **Given** a tenant's server invoice is 8 days past due, **when** the daily billing job runs, **then** the tenant moves to `Restricted`: the website stays live with every Book CTA switched to "Call / WhatsApp to book" within about 2 minutes and no billing mention to visitors, the booking app home shows the same contact options, existing customers can still view, cancel and download invoices, and the Owner gets email + WhatsApp (10A, R11).
- **Given** the tenant pays, **when** payment is confirmed, **then** state returns to `Active` within 1 minute, online booking resumes, and Book CTAs are restored.

**US-9.4 Suspension and data retention** (FR-PL-062, FR-PL-071, FR-SA-052)
As a tenant owner who stopped paying, I want my data kept for a while so that I can come back or take it with me.
- **Given** I'm 22 days past due, **when** the billing job runs, **then** my website shows a page in my theme with my name, address, phone, WhatsApp and "Online booking is temporarily unavailable", and I can still pay by the invoice's payment link (also in the status banner, US-9.11) and log in to export (10A, C27).
- **Given** I've been suspended for 90 days, **when** the retention job runs after 3 reminder emails, **then** personal data and content are deleted, tax invoices are archived per retention rules, and SSPL keeps an audit record of the deletion.

**US-9.5** Removed in v0.3 (end of the pilot free year removed with the pilot programme; every tenant's server usage is billed once it becomes Active, Pricing Rule #7).

**US-9.6 Slab-priced server invoice** (FR-PL-060, FR-PL-066, FR-PL-067, FR-TA-175)
As a tenant owner, I want my server usage priced in slabs like an electricity bill so that I can check every line.
- **Given** the request-unit slabs in force for October are units 1–100 at ₹0 and 101 upwards at ₹P per unit, and I used 250 request units in October, **when** the invoice is issued on 1 November, **then** the request line shows 100 units × ₹0 and 150 units × ₹P, GST is added, and the due date is 11 November (Pricing Rules #4, #5).
- **Given** SSPL published a new rate card effective 1 November, **when** October is invoiced, **then** the October version is used.
- **Given** my stored media and files were 2 GB for the first 15 days and 4 GB for the last 16 days of a 31-day month, **when** the month is rated, **then** my storage units are the average of the daily snapshots, about 3.03 GB-month (Pricing Rule #3).
- **Given** WAF blocked 5,000 requests to my site, **when** request units are counted, **then** those requests are not counted, nor are SSPL's health checks and monitoring (Pricing Rule #3).
- **Given** I was in Trial from 3 to 16 October and became Active on 17 October, **when** October is invoiced, **then** only units from 17 October onwards are billed (Pricing Rule #7).

**US-9.8 Choose the Fixed plan** (FR-TA-182, FR-PL-060, FR-PL-062, FR-TA-175, FR-SA-020, FR-MW-002) · (Phase 2, v0.7 C27)
At launch SSPL sets the plan and the Fixed plan invoice rules are tested in US-10.18. What the pricing page shows at launch is in US-10.15 (C24); with `usage_plan_enabled` off it shows no Usage column.
As a tenant owner, I want one flat monthly fee with unlimited use so that my bill is the same every month.
- **Given** the rate card in force has a Fixed plan fee of ₹F and allowances of 1,000 WhatsApp, 500 SMS and 5,000 emails a month, **when** I visit the pricing page, **then** I see a "Start free trial" button and one comparison table with sample spaces as rows and Fixed ("₹F/month · unlimited website and booking-app traffic · includes 1,000 WhatsApp, 500 SMS, 5,000 emails a month") and Usage as columns, the cheaper cell in each row marked "Lower" (Pricing Rule #12, DR3-1A, DR3-9A).
- **Given** my trial is running, **when** I add a payment method and choose Fixed on 17 October (a 31-day month), **then** I become Active and October's invoice on 1 November has one line, "Fixed plan, 15 of 31 days" at ₹F × 15 ÷ 31, plus GST, with no server meter lines.
- **Given** I'm on Fixed for all of November and my website had 3 million page views, **when** November is invoiced, **then** the invoice is exactly ₹F + GST.
- **Given** I've sent 1,000 WhatsApp messages this month on Fixed, **when** the 1,001st is sent, **then** it is debited from my wallet at the Usage plan WhatsApp slab price, and Billing shows "WhatsApp allowance used · further messages come from your wallet".
- **Given** I was Suspended from 22 to 30 November, **when** November is invoiced, **then** the Fixed plan line covers 1–21 November only.

**US-9.9 Switch plans** (FR-TA-182, FR-TA-175, FR-PL-060) · (Phase 2, v0.7 C27)
At launch SSPL switches the plan for the Owner, from the 1st of the next month (US-10.18).
As a tenant owner, I want to move between Fixed and Usage when my business changes so that I always pay the better way.
- **Given** I'm on Usage, **when** I open Billing after my first full month, **then** I see "Last month on the Fixed plan: about ₹<amount>" next to what I paid.
- **Given** I'm on Usage, **when** I choose "Switch to Fixed" on 12 December, **then** Billing shows "Fixed plan from 1 January", I get a confirmation email, and December is still billed on Usage.
- **Given** a switch is scheduled, **when** I cancel it before 1 January, **then** I stay on Usage.
- **Given** I'm a Manager, **when** I open Billing, **then** I can't change the plan.

**US-9.7 Notification wallet with slab prices** (FR-PL-042, FR-PL-040, FR-TA-184, FR-SA-060)
As a tenant owner, I want each message priced by my monthly count so that I know what notifications cost.
- **Given** the WhatsApp slabs are messages 1–500 at ₹A and 501 upwards at ₹B, and I've sent 500 WhatsApp messages this month, **when** the 501st is sent, **then** my wallet is debited ₹B in the same transaction that sets the count to 501, and the wallet transaction records the count and slab 2 for WhatsApp, which SSPL sees in Super Admin (Pricing Rules #4, #6, R4). The Owner's wallet page is Phase 2 (FR-TA-180, C27).
- **Given** a WhatsApp message fails and its SMS fallback is sent, **when** both are counted, **then** each counts once on its own meter (Pricing Rule #3).
- **Given** my balance is ₹0, **when** a booking confirmation is due by WhatsApp or SMS, **then** it goes by email only, the Tenant Admin status banner shows "Customers now get email-only notifications · Top up" with a wallet top-up payment link, and I get the same notice by email and WhatsApp (C27).
- **Given** my balance is ₹0, **when** a customer signs in by phone OTP, **then** the OTP is sent and my balance goes below zero, down to a floor of −₹500 (Pricing Rule #6).
- **Given** a new calendar month starts (IST), **when** the first message of the month is sent on any channel, **then** it is priced at that channel's slab 1.
- **Given** my balance covers one more WhatsApp message, **when** two WhatsApp notifications are sent at the same moment, **then** only one debit succeeds, the other goes by email, and the balance never drops below ₹0 (R4).

**US-9.10 Be warned about rising usage** (FR-TA-181) · (Phase 2, v0.7 C27) · **Draft, not approved**
As an owner, I want an alert when my usage climbs so that the bill doesn't surprise me.
- **Given** I set ₹1,000, **when** the month's estimate passes ₹800 and then ₹1,000, **then** each time I get one email, one WhatsApp message and a banner, none charged to my wallet.
- **Given** I set nothing, **when** the estimate passes last month's invoice by 50%, **then** I get one alert.
- **Given** any alert, **when** it fires, **then** my website and bookings keep working.

**US-9.11 See what needs action on my account** (FR-TA-184, FR-SA-060) · Added v0.7 · **Draft, not approved**
As a tenant owner, I want a banner when my trial, wallet or invoice needs action so that I can pay or ask Cowos without hunting for a billing page.
- **Given** my trial is in its last days (daily reminders from day 10, BRD §7.3), **when** I open the Tenant Admin, **then** a banner shows the trial end date and "Contact Cowos" to agree a plan.
- **Given** my trial has ended and I haven't agreed a plan, **when** I open the Tenant Admin, **then** the banner says "Your trial has ended" with the date my site pauses (day 45 by default, FR-SA-042) and "Contact Cowos".
- **Given** my wallet balance has reached ₹0, **when** I open the Tenant Admin, **then** the banner shows the balance with a wallet top-up payment link and "Contact Cowos", and paying the link credits my wallet automatically [proposed].
- **Given** my server invoice is past due, **when** I open the Tenant Admin, **then** the banner shows the amount, the due date and the invoice's Razorpay payment link.
- **Given** nothing needs action, **when** I open the Tenant Admin, **then** no banner shows, and there is no Billing, plan or wallet page in the menu (Phase 2, C27).
- **Given** I'm Staff, **when** I sign in, **then** I don't see the banner's amounts or payment links [proposed].

**US-9.12 Ask for dedicated hosting** (FR-TA-185, FR-SA-057, FR-SA-054) · Added v0.7 · Phase 2 · **Draft, not approved**
As a tenant owner, I want to ask Cowos for my own server and database so that my space runs separately from others.
- **Given** I'm the Owner, **when** I open Settings, **then** I see a "Dedicated hosting" card that explains what it is, with no price, and a Request button; a Manager sees no Request button.
- **Given** I tap Request and add a note, **when** I send it, **then** I get an email confirming it, the card shows "Requested on <date> · Cowos will contact you", and SSPL sees the request in Demo requests tagged "Dedicated hosting" with my tenant linked.
- **Given** I've sent a request, **when** SSPL hasn't set anything up yet, **then** my plan, bills and site don't change.

---

## E10 · Super Admin and support

**US-10.1 Review first publish** (FR-SA-010)
As an SSPL reviewer, I want automated checks and a preview in one place so that I can approve safely in minutes.
- **Given** a tenant submits a first publish, **when** I open the queue item, **then** I see GSTIN/PAN verification, phone/email verification, gateway connection, content scan flags, a preview link, and the SLA time left.
- **Given** the GSTIN is cancelled per the GST portal, **when** I review, **then** the check shows red and I can reject with a reason the tenant will see.

**US-10.2 Support access with consent** (FR-SA-030, FR-TA-177)
As a support executive, I want temporary access to a tenant's admin so that I can fix their configuration.
- **Given** a ticket from Workloft, **when** I request read-only access for 4 hours, **then** Workloft's Owner gets an approval request in-app and by email.
- **Given** the Owner approves, **when** I open their admin, **then** a banner reads "Viewing as SSPL Support (Divya), expires 15:40", customer phone numbers are masked unless write access was granted, and every page view is in both audit logs.
- **Given** the grant expires, **when** I click anything, **then** I'm returned to the Super Admin portal.

**US-10.3 Suspend a fraudulent tenant** (FR-SA-011, FR-PL-010, FR-PL-012, FR-TW-012)
As a Super Admin, I want to take down a site that is collecting money fraudulently so that customers are protected.
- **Given** a verified fraud report, **when** I suspend the tenant with reason "Fraud", **then** within about 2 minutes the website shows the suspended page in the tenant's theme ("Online booking is temporarily unavailable" with the tenant's contact details), new payments can't start, the tenant is notified, and the action is logged with my identity (10A, CEO-A1).
- **Given** the owner's publish was rendering when I suspended, **when** that render finishes, **then** it is discarded and the suspended page stays live; the owner's next publish attempt is rejected while Suspended (CEO-A1).
- **Given** the issue is resolved, **when** I reinstate the tenant, **then** the normal site is restored within about 2 minutes.

**US-10.4** Removed in v0.3 (Create pilot tenant, Owner invite by SSPL and the pre-handover setup grant removed with the pilot programme; Owners sign up self-serve, US-1.1, Pricing Rule #9).

**US-10.5 Triage demo requests** (FR-MW-008, FR-SA-055, FR-SA-057)
As SSPL sales, I want every demo request saved where I can see it so that no owner is lost.
- **Given** an owner submits the Book a demo form, **when** the email to sales fails, **then** the request is still in Tenants → Demo requests with an "Email to sales failed" badge (CEO-A2).
- **Given** a bot fills the hidden honeypot field, or the same IP sends a 6th request within an hour, **when** it submits, **then** it is rejected and nothing is saved.
- **Given** a message contains `<script>`, **when** I open the request, **then** it shows as plain text.
- **Given** an owner ticks "We need dedicated hosting" (v0.7, C30), **when** I open Demo requests, **then** the request has a "Dedicated hosting" tag and I can filter the list by it.

**US-10.6 Track tenant success** (FR-SA-058)
As SSPL, I want each live tenant's paid online bookings per month so that I know whether the success criteria and the expansion gate are met.
- **Given** a tenant had 12 customer-made online bookings paid in March, of which 1 was later fully refunded, plus 2 staff-created bookings, **when** I open the tenant scorecard, **then** March shows 11 for that tenant.
- **Given** a payment captured at 00:01 IST on 1 April, **when** the scorecard counts it, **then** it counts in April, not March (R20).
- **Given** 10 tenants in the beachhead city have had 10 or more paid online bookings in each of the last 3 months, **when** I open the roll-up, **then** "Expansion gate met" shows yes, and I can export the scorecard as CSV (CEO-A4).
- **Given** 30 active tenants, 18 of them at 10 or more paid online bookings this month, **when** I open the roll-up, **then** it shows 60% of active tenants at 10 or more (G2).

**US-10.7 Edit the rate card** (FR-SA-020, FR-MW-003, FR-MW-013)
As SSPL, I want to set slab prices per meter in one place so that tenant bills, wallet debits and the pricing page all use the same prices.
- **Given** I create a version effective 1 January with a slab table for each of the six meters (server request units, server storage units, OTP SMS, other SMS, WhatsApp, email), **when** I publish it, **then** the publish is audited with my name, its prices apply from 1 January (the pricing page shows Fixed fee plans' fees but never units or slab tables, C24), and December's invoices and wallet debits still use the December version (Pricing Rule #4).
- **Given** a slab table with a gap or an overlap, or more than one open-ended slab, **when** I publish, **then** it is rejected with the meter and the slab named.
- **Given** slab 1 for email is 1–1,000 at ₹0, **when** I publish, **then** it is accepted as a free allowance.
- **Given** a version already in force, **when** I try to change a price in it, **then** I can't; I create a new version from a later 1st.

**US-10.9 Give an early tenant a free period** (FR-SA-059, FR-SA-060) · Added v0.5 · changed v0.7 (C27): at launch SSPL attaches the code; the Owner enters codes from Phase 2 (FR-TA-183)
As SSPL, I want to give the first few tenants a code that makes Cowos free for some months so that they join early.
- **Given** I created the code LAUNCH5 for 100% off, 6 months and 5 tenants, **when** I attach it to a tenant in Super Admin, **then** the Owner gets an email saying "100% off the plan fee and server usage for 6 months", the action is audited, and that month's server invoice is ₹0 with a discount line.
- **Given** 5 tenants have redeemed LAUNCH5, **when** I attach it to a sixth, **then** it is refused with "This code has been fully used".
- **Given** LAUNCH5 is limited to chosen plans [proposed], **when** I attach it to a tenant on another plan, **then** it is refused with the reason (C23).
- **Given** a tenant's free period ends in 30 days, **when** the day comes, **then** the Owner is told the end date and the estimated first full invoice.

**US-10.8 Compare cost with billed revenue** (FR-SA-022, FR-PL-069) · Launch + about 4 weeks (CEO review 3, R3-C2)
As SSPL, I want actual AWS and messaging-provider cost next to billed revenue each month so that I can set slab prices.
- **Given** last month's CUR 2.0 data and provider charges are loaded, **when** I open the cost view, **then** I see production AWS cost by service, messaging cost per channel, billed server and wallet revenue, and the difference; no tenant's bill is computed from this view (Pricing Rule #10).

**US-10.10 Sign in as SSPL staff** (FR-SA-001) · **Draft, not approved**
As SSPL staff, I want to sign in with my work account so that no extra password exists to leak.
- **Given** my SSPL Google or Entra account with MFA, **when** I sign in from an allowed network, **then** I get my role's access.
- **Given** a network that isn't allowed, **when** I try, **then** I'm refused.

**US-10.11 Find a tenant and see everything about it** (FR-SA-002, FR-SA-003) · **Draft, not approved**
As SSPL staff, I want to search tenants and open one so that I can help quickly.
- **Given** many tenants, **when** I filter by status and city, **then** each shows bookings in 30 days, last sign-in and publish status.
- **Given** a tenant, **when** I open it, **then** I see profile, KYC, trial end, usage, invoices, wallet, domains, versions, staff, support grants, notes and audit log.

**US-10.12 Run billing follow-up** (FR-SA-021, FR-SA-023, FR-SA-024 S) · **Draft, not approved**
As SSPL finance, I want invoices, dues and wallet corrections in one place so that money is collected correctly.
- **Given** a monthly rating run with a failure, **when** I retry it, **then** the missing invoice is issued and none is duplicated.
- **Given** an offline payment, **when** I mark the invoice paid, **then** the tenant leaves dunning and the action is audited.
- **Given** past-due tenants, **when** I open dunning, **then** I see each one's stage, last reminder and next action.
- **Given** I credit a wallet with a reason, **when** the tenant opens the wallet, **then** the adjustment shows.

**US-10.13 Run the platform** (FR-SA-040, 041, 050, FR-PL-061) · **Draft, not approved**
As a Super Admin, I want themes, settings and health in one place so that I can operate without a deploy.
- **Given** a new theme that hasn't passed its checks, **when** tenants browse themes, **then** it isn't listed.
- **Given** I add a reserved slug, **when** someone signs up with it, **then** it is refused.
- **Given** failed jobs or a tenant's certificate problem, **when** I open monitoring, **then** I see it.

**US-10.14 Handle support tickets** (FR-SA-031 S) · **Draft, not approved**
As SSPL support, I want tenant tickets in a list so that none is lost.
- **Given** an owner creates a ticket, **when** I open support, **then** it is listed with its tenant and status, and my reply reaches the owner.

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

**US-10.16 Edit trial and billing settings** (FR-SA-042, NFR-CFG-01) · Added v0.7 · **Draft, not approved**
As SSPL, I want trial and billing values to be settings so that I can change them without a code change.
- **Given** no setting has been changed, **when** I open the trial and billing settings, **then** I see the defaults: trial length 14 days, TrialEnded reminders on days 15, 22, 29 and 40, Suspended on day 45, invoices due in 10 days, the dunning stage days (Pricing Rule #8), wallet floor −₹500 and minimum top-up ₹500.
- **Given** I change the trial length, **when** a tenant signs up after the change, **then** its trial uses the new length, and tenants already in Trial keep their end date [proposed].
- **Given** I change the invoice due period, **when** the next invoices are issued, **then** they use the new period, and invoices already issued keep their due date [proposed].
- **Given** I change the minimum top-up, **when** SSPL next sends a wallet top-up payment link, **then** the link can't be for less than the new minimum.
- **Given** I save any change, **when** I open the audit log, **then** it shows my name, the time, the old value and the new value.

**US-10.17 Turn manual verification of new tenants on or off** (FR-SA-010, FR-SA-010a, FR-SA-041a) · Added v0.7 · **Draft, not approved**
As SSPL, I want to choose whether a person reviews each new tenant's first publish so that tenants can go live at once when the automated checks are enough.
- **Given** `manual_verification_required` is on (the value the pack assumes at launch, 13 OQ57), **when** a tenant publishes for the first time, **then** it goes to the review queue as in US-3.1 and US-10.1.
- **Given** the flag is off, **when** a tenant that has entered its legal name, GSTIN or PAN, address and contact publishes for the first time, and GSTIN or PAN verification, phone and email verification and the content scan all pass, **then** its site goes live with no SSPL step and the Owner gets the live link by email and WhatsApp.
- **Given** the flag is off, **when** any automated check fails or can't run (for example the GSTIN service is down), **then** the tenant goes to the manual review queue with the reason shown to the reviewer.
- **Given** the flag is off and Razorpay KYC is pending, **when** the tenant's checks pass, **then** it goes live with online payment off until KYC completes (33A).
- **Given** the flag is off, **when** I mark one tenant as "Manual review required" [proposed], **then** that tenant's first publish goes to the queue.
- **Given** tenants are waiting in the queue, **when** I turn the flag off, **then** they stay in the queue [proposed], and the change is audited with my name.
- **Given** a tenant went live without review, **when** I find a problem, **then** I can unpublish or suspend it (FR-SA-011, US-10.3).

**US-10.18 Operate a tenant's plan and payments from Super Admin** (FR-SA-060, FR-SA-059, FR-PL-060, FR-PL-062, FR-SA-024) · Added v0.7 · **Draft, not approved**
As SSPL, I want to set a tenant's plan, activate it and record its payments in Super Admin so that billing runs at launch without self-serve billing screens in the Tenant Admin.
- **Given** a tenant in Trial or TrialEnded has agreed a plan, **when** I choose the plan, record how it pays (Razorpay payment link, or UPI Autopay / e-mandate with a ₹5,000 maximum) and activate it, **then** the tenant becomes `Active` at once, the plan starts that day, custom domains and indexing unlock, the Owner gets an email confirming the plan, and the action is audited with my name (Pricing Rules #7, #12).
- **Given** I activated a tenant on a Fixed fee plan on 17 October (a 31-day month), **when** October is invoiced on 1 November, **then** the invoice has one line, "<plan name>, 15 of 31 days" at ₹F × 15 ÷ 31, plus GST, with no server meter lines.
- **Given** a tenant on a Fixed fee plan has used its WhatsApp allowance for the month, **when** the next WhatsApp message is sent, **then** it is debited from the wallet at the Usage plan WhatsApp slab price.
- **Given** an Active tenant, **when** I switch its plan on 12 December, **then** the new plan applies from 1 January, December is billed on the old plan, the Owner gets an email, and I can cancel the switch before 1 January.
- **Given** `usage_plan_enabled` is off, **when** I choose a plan for a tenant, **then** no Usage-type plan is offered (US-10.15).
- **Given** an invoice is issued, **when** it is sent, **then** the Owner gets it by email and WhatsApp with a Razorpay payment link, and paying the link marks the invoice paid.
- **Given** the Owner asks to top up the wallet, **when** I send a wallet top-up payment link for at least the minimum top-up and the Owner pays it, **then** the wallet is credited automatically [proposed] and the top-up shows in the tenant's wallet transactions in Super Admin.

**US-10.19 Price dedicated hosting and custom domains as add-ons** (FR-SA-020b, FR-PL-060, NFR-CFG-01) · Added v0.7 · Phase 2 · **Draft, not approved**
As SSPL, I want to define dedicated hosting sizes and a custom domain charge with prices I set so that tenants who need more pay for it without a code change.
- **Given** I create a Dedicated hosting add-on "Medium" with a monthly price in a draft rate card version, **when** the version takes effect on the 1st, **then** I can assign "Medium" to a tenant and tenants can't see or choose it themselves.
- **Given** a tenant has "Medium" from the 10th of a 30-day month, **when** the month is rated, **then** its server invoice has a "Dedicated hosting · Medium" line for 21 days, plus its plan's lines.
- **Given** the Custom domain add-on is ₹0, **when** a tenant's own domain is live, **then** its invoice has no custom domain line.

**US-10.20 Move a tenant to dedicated hosting** (FR-SA-054, FR-SA-022, NFR-MT-08) · Added v0.7 · Phase 2 · **Draft, not approved**
As SSPL, I want to move a tenant that asks for it to its own app server and database so that it gets isolation and capacity, and to see what that cell costs me.
- **Given** a tenant asked for dedicated hosting, **when** I choose a size and schedule the move, **then** the Owner gets an email with the window, the cell is created with resources tagged with the tenant, and the data is copied and checked before the tenant catalog switches.
- **Given** the move has finished, **when** a customer books on the tenant's site, **then** the booking is stored in the tenant's own database and the site and booking app work as before.
- **Given** the month ends, **when** I open the SSPL cost view, **then** I see the cell's actual AWS cost next to its add-on revenue.
- **Given** the tenant wants to return to the shared platform, **when** I move it back, **then** its data is copied back, the add-on ends from that day, and every step is in the audit log.

---

## E11 · Existing-website integration

**US-11.1 Booking app on my subdomain** (FR-EM-001, FR-EM-002)
As a tenant with a WordPress site, I want `book.acmehub.in` to open my booking app so that customers book without leaving my brand.
- **Given** I chose booking-only and added CNAME `book` as instructed, **when** verification passes, **then** `https://book.acmehub.in` serves my branded booking app with SSL, and the integration page shows copy-paste "Book now" button code and per-product links.

**US-11.2 Floating booking widget** (FR-EM-004) · Phase 2
As a tenant, I want a "Book a space" button on every page of my existing site so that booking is one click away.
- **Given** I paste the widget script into my site footer, **when** a visitor clicks the button on desktop, **then** the booking flow opens in a modal; **when** they proceed to login or payment, **then** it continues in a full browser tab so OTP and UPI work.
- **Given** my site's domain is not in my allowed-origins list, **when** the widget loads there, **then** it doesn't render and logs a console warning.

---

## E12 · Privacy and data rights

**US-12.1 Customer data request** (FR-BA-005, FR-TA-116)
As a customer, I want to download or delete my data so that I control my information.
- **Given** I request deletion from my profile, **when** the request is submitted, **then** the tenant sees it in the DPDP queue with a due date, and I get an acknowledgement.
- **Given** the tenant executes the deletion, **when** it completes, **then** my profile is anonymised, I can no longer log in, my invoices are retained in anonymised-access form only for statutory periods, and I'm notified.

**US-12.2 Tenant exports everything** (FR-PL-071, BR-22)
As a tenant owner, I want to export all my data so that I'm never locked in.
- **Given** I click "Export all data", **when** the job finishes, **then** I get an email with a download link (valid 24 hours, requires login) containing CSV/JSON for customers, companies, bookings, payments, invoices, enquiries (leads from Phase 2, C27), content, and a media zip.

---

## E13 · Memberships and credits (Phase 2)

**US-13.1 Sell a membership with meeting-room credits** (FR-TA-151, FR-TA-152, FR-TA-153)
As a tenant owner, I want a "Dedicated Desk ₹7,000/month incl. 5 meeting room hours" plan so that members get value and I get predictable revenue.
- **Given** a member on this plan, **when** a new billing cycle starts, **then** 5 hours of credits are granted, last cycle's unused credits expire (rollover disabled), and a renewal invoice was sent 5 days earlier.

**US-13.2 Pay with credits** (FR-BA-022)
As a member, I want to use my included hours for meeting rooms so that I don't pay twice.
- **Given** I have 3 credit hours, **when** I book 4 hours, **then** 3 hours are paid by credits and I pay for 1 hour online, and the invoice shows the credit line at ₹0 with the paid hour taxed normally.

---

## E14 · Conversational assistants with form prefill (after launch)

Added 2026-11-11. Not launch scope and not yet reviewed (04 §9, 13 OQ37).

**US-14.1 Book through chat, confirm on the form** (FR-AI-003, FR-AI-004, FR-AI-005, FR-AI-006, FR-AI-007, FR-AI-011)
As a customer, I want to tell the booking app what I need in my own words so that the booking form is filled in for me.
- **Given** I'm in a tenant's booking app, **when** I type "I want to book a desk for next Monday" and answer "Hyderabad branch, full day", **then** the assistant reads back that Monday's date, says it is opening the booking form, and the form opens with Location = Hyderabad, that date and Duration = Full day filled in.
- **Given** the form opened prefilled, **when** I change the date and submit, **then** the booking uses the date I changed it to, and sign-in, the hold and payment work as they do without the assistant.
- **Given** I close the form without submitting, **when** I look at my bookings, **then** nothing was booked, held or charged.
- **Given** the time I asked for is no longer free, **when** the form opens, **then** the form shows its normal "not available" message on that field and I can pick another time.

**US-14.2 Start tenant sign-up through chat** (FR-AI-004, FR-AI-010, FR-AI-014)
As a coworking owner, I want to start signing up by chatting on the Cowos site so that I don't have to find the right form.
- **Given** I'm on the Cowos marketing site, **when** I type "I want to onboard as a tenant" and give my name, work email, mobile, business name and city, **then** the sign-up form opens with those fields filled in and I set my password and verify the OTPs on the form.
- **Given** I type a password or an OTP into the chat, **when** the assistant replies, **then** it tells me to enter it on the form, and the value is not stored or prefilled.

**US-14.3 Use the form without the assistant** (FR-AI-001, FR-AI-009, FR-AI-016)
As any user, I want the forms to work exactly as before so that the chat is my choice.
- **Given** I never open the chat, **when** I use any form, **then** it behaves as it does without the assistant.
- **Given** I have answered some of the assistant's questions, **when** I choose to go to the form, **then** it opens with what I gave so far and I fill in the rest.
- **Given** the assistant is unavailable, **when** I open the chat, **then** I see a short message with a link to the form, and the form works.

**US-14.4 Each app's assistant stays in its own app** (FR-AI-002, FR-AI-012, FR-AI-015)
As a tenant owner, I want the Tenant Admin assistant to help only with my admin forms so that it never touches what it shouldn't.
- **Given** I'm an Owner in the Tenant Admin, **when** I type "create a promo code for 10% off day passes in December", **then** the promo code form opens with the discount, product and dates filled in, and no code exists until I submit.
- **Given** I'm a customer in a tenant's booking app, **when** I ask the assistant to sign me up as a tenant, **then** it says it can help with bookings and tours at this space only.
- **Given** I'm a staff user whose role can't create promo codes, **when** I ask the Tenant Admin assistant for one, **then** it tells me my role doesn't allow it and opens nothing.

---

## Requirements covered by existing work, no new story

| Requirement | Covered by |
|-------------|------------|
| FR-TA-005 platform slug | US-1.1 (add a criterion for the 3 to 30 character rule) |
| FR-TA-068d seat map limits | US-4.6 (add a criterion for 10 maps per location and 40 × 60 cells) |
| FR-PL-001, FR-PL-002 tenant resolution and isolation | Built in the foundation work (Sprint 0, not started) |
| FR-PL-051 hold expiry and late payment | US-6.1 |

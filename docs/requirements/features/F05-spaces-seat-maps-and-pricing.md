# F05 · Spaces, seat maps, pricing and policies

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

Locations, floors, products, seat maps traced over floor plans, seat types and prices, amenities, holidays and booking policies.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Inventory: locations, products, resources (was 04 §3.5)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-060 | The tenant shall manage locations (name, address, map pin, hours, holidays, amenities, photos, contact, GST registration per state if different). MVP UI optimised for 1; data and API support many. | M | P1 |
| FR-TA-061 | The tenant shall create products of type: Hot Desk (capacity pool), Dedicated Desk, Private Cabin, Meeting Room, Event Space, Virtual Office, Custom; each with name, description, photos, amenities, capacity per unit, booking mode (Instant / Request / Enquire), visibility (public / members only / hidden). | M | P1 |
| FR-TA-062 | For resource-based products (dedicated desk, cabin, meeting room, event space) the tenant shall define units (e.g. "Cabin 3, 6 seats, 2nd floor"), each bookable individually; bulk create ("add 20 desks D-01 to D-20"). | M | P1 |
| FR-TA-063 | For pool products (hot desk), the tenant shall set capacity per day and optional per-time-slot capacity. When seats on a seat map are assigned to the product, capacity is the number of its active seats and can't be typed (FR-TA-068b). Only one capacity source is live at a time: the daily capacity ledger while Seat choice is Off, free seats while it is Optional or Required; the switch happens inside the map publish (or the Seat choice change) and rebuilds the ledger when seats are turned off (eng review 5, D3). | M | P1 |
| FR-TA-064 | Pricing per product: hour, half-day, day, week, month prices (any subset), minimum and maximum booking duration, time slot granularity (15/30/60 min), member price per unit, GST inclusive/exclusive, SAC code (default 997212, editable), GST rate (default 18%). | M | P1 |
| FR-TA-065 | Add-ons per product: name, price, pricing basis (per booking / per hour / per person), max quantity, optional stock. | S | P1 |
| FR-TA-066 | Availability rules per product or unit: buffer before/after (minutes), lead time, advance window, allowed days/hours (overrides location hours), maintenance blocks with reason. | M | P1 |
| FR-TA-067 | Peak/off-peak pricing (time-of-day and day-of-week multipliers). | C | P2 |
| FR-TA-068 | Seat map builder (Inventory → Seat maps; Pricing Rule #13, 00 §C13): per location the tenant (Owner, or Manager for assigned locations) creates seat maps, one per floor or zone, each a grid of rows × columns. A new map starts from a template (Rows of desks, Pods of 4, Cabins along a wall, Meeting room + desks, Blank) or a size the tenant enters. Tools: Desk (1 cell = 1 seat), Cabin and Meeting room (rectangular multi-cell blocks), Aisle, Wall, Entrance, Text label. Tap paints one cell; drag paints many; an area can be selected to copy, move or clear; undo and redo cover every change since the last save. Works by touch on phones and tablets and by mouse and keyboard on desktop, with pinch or button zoom. Replaces the v0.3 Phase 2 floor-plan pins. Design (Design Review 3): works fully on 390px phones as an exception to 26A: opens in View mode; bottom tool bar (Desk, Cabin, Room, Aisle, Wall, Entrance, Label, Select) with 44px buttons; one finger uses the tool, two fingers pan and zoom, long-press starts an area select; cells ≥ 32px at default zoom; desktop uses a left rail with keyboard shortcuts (DR3-11A). The draft autosaves after each change with "Saved / Saving… / Not saved · Retry" in the header and a leave warning after a failed save; one editor per draft ("<name> is editing this draft · View only"); limit messages at 10 maps and 40 × 60 (DR3-6A). Template sizes per DR3-13A. A successful publish shows "Map is live" (DR3-16A). | M | P1 |
| FR-TA-068a | Seat labels: desks are labelled automatically by row letter and column order (A1, A2...), skipping non-seat cells; the tenant can rename any seat or relabel a row. Labels are unique per location. Each seat can carry tags (window, power, monitor, standing, custom) and a status (active, or out of service with a reason). Auto-labelling applies only to never-published seats; a published label changes only by a manual rename, which the publish check lists with affected bookings. Row letters follow rows that contain seats and continue Z → AA → AB (DR3-13A). A label that any seat at this location (active or removed) ever had a booking under is never reused: auto-labelling skips it and a manual rename to it is blocked with "A3 was used for past bookings" (eng re-review, D4). | M | P1 |
| FR-TA-068b | Seat assignment: each desk belongs to a product (a hot desk pool or a dedicated desk product); each cabin or meeting-room block links to a unit of a Cabin or Meeting Room product. Painting a desk or block creates the unit automatically, as bulk create does (FR-TA-062); a block can also be linked to an existing unit. Each hot desk product has "Seat choice": Off (plain pool, FR-TA-063), Optional (default once seats are assigned) or Required. | M | P1 |
| FR-TA-068c | Draft, preview and publish: a map has a draft and a live version. "Preview as customer" shows the booking app's seat picker with today's availability. "Publish map" validates (every seat assigned to a product; no duplicate labels; no overlapping blocks) and makes the layout live in the booking app within 1 minute, without a site publish. A seat or block with future bookings can't be deleted, merged or reassigned: the editor lists those bookings with a link to move each one (FR-TA-068f). Every publish is versioned and audited (FR-TA-178). When a publish turns seats on (or adds seats) for a hot desk product that already has future bookings without a seat, each of those bookings gets a free seat by the "Any available seat" rule in the same transaction and the customer is told the seat by email and WhatsApp; publish fails, listing the days, if any day has more bookings than seats (CEO review 3, R3-A1). Concurrency: publish locks the ProductUnit rows it removes or reassigns (FOR UPDATE) and then re-checks their future allocations; seat holds lock the picked or assigned units (FOR SHARE) and reject archived units (R3-D1). Seat choice can be Optional or Required only with at least one active seat. "Publish map" first opens a publish check sheet listing the bookings that will get seats and the customers to be notified (or "No customers affected"), blocked seats and short days; each blocked item has "Move booking", which opens Change seat in a side panel without leaving the editor; "Publish" is enabled only when nothing is blocked (DR3-5A). The check is a dry run of the real publish and returns a fingerprint of the affected bookings; Publish sends it back, and if the affected set has changed the publish saves nothing and the sheet refreshes with "Bookings changed since you checked · review and publish" (eng re-review, D3). | M | P1 |
| FR-TA-068d | Limits, the same for every tenant: up to 10 maps per location and 40 rows × 60 columns per map (13 OQ36). SSPL support can build or edit a map only under an Owner-approved support grant (FR-SA-030, Pricing Rule #9). | M | P1 |
| FR-TA-068f | Change seat (staff): from a booking's detail page, staff pick another free seat or unit of the same product for the same time from a list; the customer is notified (email and WhatsApp) and the desk pass updates; the move is recorded as a BookingEvent. Used to clear seats before a map edit (FR-TA-068c) (CEO review 3, R3-C4). On phones it is a bottom sheet in three steps: which seat to move (multi-seat bookings); seats free for every day and time of the booking, grouped by row with tags; a confirm screen with the exact customer message and "Notify customer" on by default (DR3-14A). Seat-assigned and seat-moved messages name the seat and why, in the tenant's voice, and offer the space's WhatsApp for a different seat (DR3-8A). | M | P1 |
| FR-TA-068g | **Added v0.5 (00 §C15).** Floors and floor plans: for each location the tenant sets the number of floors, names each floor ("Ground floor", "1st floor") and can upload one floor plan per floor (PDF, JPG or PNG up to 10 MB: an architect's drawing, a phone photo of a printed plan or a hand sketch). File handling (eng review 6, R5-4): images are limited to 8000 pixels a side, re-encoded, stripped of metadata and stored privately (never on the public CDN). For a PDF, only the first page is converted to an image, in an isolated worker with time and memory limits, one conversion at a time; the PDF itself is not kept. A file that can't be read or converted is refused with "We couldn't read this file. Try a JPG or PNG." The plan can be cropped and rotated after upload. Each floor has one or more seat maps (FR-TA-068); the limit of 10 maps per location stands (FR-TA-068d). A floor with no plan starts from a template. | M | P1 |
| FR-TA-068h | **Added v0.5 (00 §C15).** Trace over the plan: the uploaded plan shows behind the grid in the builder as a guide. The tenant sets the cell size so one cell covers one desk and moves or scales the plan to line it up; the plan's opacity is adjustable and it can be hidden. Uploading works on any device; the line-up step is offered at 768 pixels wide and above, and on a phone shows "Line up your plan on a tablet or computer" with a link to send to yourself. Once lined up, the plan is a fixed backdrop on phones, where painting works as before (Design Review 4, DR4-5A). The tenant then paints desks, cabins and rooms over it with the FR-TA-068 tools. Cells outside the floor's shape stay empty, so the published map follows the real outline (an L-shaped floor, for example). The plan is a builder aid only: bookable seats and blocks remain grid units (FR-TA-068b), and customers see the drawn map, not the uploaded picture (13 OQ44). | M | P1 |
| FR-TA-068i | **Added v0.5 (00 §C15).** Seat types: per location the tenant defines seat types (for example Open desk, Partition desk, Cubicle), each with a name, a colour, a shape (no partition, partition on 1 side, on 2 sides, or cubicle with 3 sides), a short description and an optional photo. Selecting seats on the map and choosing a type sets it. A seat has exactly one type; a default type "Standard" exists so maps without types keep working. The shape draws as thick edges on the seat's cell in the builder and in the booking app. The type's colour is used in the Tenant Admin only; in the booking app colour is reserved for seat state (Design Review 4, DR4-1A). Seat tags (FR-TA-068a) stay as information only and carry no price. | M | P1 |
| FR-TA-068j | **Added v0.5 (00 §C15).** Prices by seat type and by unit: for a desk product the tenant enters, in one table, a price per seat type for each duration the product sells (hour, half-day, day, week, month; FR-TA-064); a type with no price uses the product's price. Each cabin and meeting-room unit can have its own price per duration (PriceRule.applies_to_unit_id, 09); otherwise the product's price applies. The price lookup order is unit, then seat type, then product, in one place used by the quote, the hold re-quote, renewals and staff bookings (eng review 6). The product page shows the range ("from ₹400/day"). A price change applies to bookings made after it is saved; bookings already paid keep their price. Member price, GST, add-ons and promo codes apply to the seat-type or unit price in the same way as to the product price. | M | P1 |
| FR-TA-068k | **Added v0.5 (00 §C15).** Changing a layout: when the space is rearranged the tenant edits the draft map, or replaces a floor's plan picture and re-traces over it; the live map stays as it is until "Publish map". The publish rules of FR-TA-068c apply (a seat or block with future bookings can't be removed until those bookings are moved; a seat with an open renewal hold counts as booked for this check). A floor can be removed only after its maps are archived. Changing a seat's type changes its price for new bookings only, and the publish check lists future bookings on seats whose type changed. | M | P1 |
| FR-TA-068l | **Added v0.5 (00 §C15). Not scheduled (13 OQ43).** Suggest seats from the plan: Cowos reads the uploaded plan and proposes desks, cabins and rooms as outlines on the grid; the tenant accepts all, accepts some or paints by hand. Nothing is created until the tenant accepts. Accuracy on real plans is untested. | C | P2 |
| FR-TA-068m | **Added v0.6 (00 §C21).** Seat and unit photos: in the seat map builder, the details panel of a selected desk, cabin or meeting-room block has a Photos field. It takes up to 5 photos per seat or unit (JPG, PNG, WebP or HEIC, up to 10 MB each, through the media pipeline FR-PL-030), each with alt text (FR-TA-024), in an order the tenant sets. With several seats selected, "Add photos to <n> seats" adds the same photos to all of them, stored once. Photo changes are part of the map draft: "Preview as customer" shows them and "Publish map" makes them live (FR-TA-068c). Units that aren't on a map (FR-TA-062) get the same Photos field in the product's Units list, live on save. A seat removed from the map loses its photos when that publish goes live. **Added by CEO review 5 (T5), eng review 8:** the public photo endpoint serves only the photos of published map versions (and of units outside maps, which are live on save); a photo that exists only in a draft returns not found, whether or not the caller guesses its address. At most 5 photos per unit; thumbnails load lazily and full-size images only when opened (08 §10). | M | P1 |
| FR-TA-068e | **After launch (CEO review 3, R3-C4).** Today on the map (front desk): for a chosen map and date, each seat and block shows free, booked, checked in or out of service, with the customer name on tap. Staff can drag a booking to another free seat or unit of the same product for the same time; the customer is notified of the new seat (email and WhatsApp) and the desk pass updates. | S | P1 |
| FR-TA-072 | **Added v0.5 (00 §C17).** Amenities: the tenant manages an amenity list per location in Inventory → Amenities. Cowos supplies a starter list with icons (Wi-Fi, pantry, coffee and tea, fridge, microwave or oven, printer, parking, power backup, AC, lockers, phone booth, reception). The tenant switches each on or off, adds its own amenities (name, an icon from the icon set, an optional note such as "Free coffee till 6 PM"), marks an amenity as included or paid, and sets the order. Amenities are set for the whole location and can be narrowed per product (FR-TA-060, FR-TA-061). Changes show in the booking app within a minute and on the website at the next publish. | M | P1 |
| FR-TA-069 | Tour slots: define tour availability (days, times, duration, staff capacity) for Enquire products. | S | P1 |
| FR-TA-070 | Security deposit amount per monthly product. | S | P1 |
| FR-TA-071 | Optional convenience / booking fee per product (flat or %), off by default, shown as a separate line to customers; collected by the tenant. Cowos adds no fee of its own to any customer payment. | S | P1 |

### Tenant Admin: Policies (was 04 §3.6)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-080 | Cancellation policy builder: tiers of (hours/days before start → refund %), no-show rule, gateway fee handling, reschedule rule; assign policies to products; default templates per product type (BRD §5.4). | M | P1 |
| FR-TA-081 | Policy text shown to customers is generated from the configured rules so text and behaviour always match; tenant can add free-text notes. | M | P1 |
| FR-TA-082 | Privacy policy and terms generated from templates with tenant details, grievance officer contact; tenant can edit (with a warning that edits are their responsibility). | M | P1 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E4 · Inventory, pricing and policies -->
**US-4.1 Create a meeting room product** (FR-TA-061, FR-TA-062, FR-TA-064, FR-TA-066)
As a tenant owner, I want to add my two meeting rooms with hourly prices so that customers can book them online.
- **Given** I create product "Meeting Rooms" of type Meeting Room with units "Boardroom (10 seats)" and "Huddle (4 seats)", hourly price ₹600 and ₹300 GST exclusive, 15-minute buffer after, minimum 1 hour, **when** I save, **then** both units appear in the booking app with their own prices, and their free start times show in the start-times list (1A).
- **Given** a booking ends at 11:00 in the Boardroom, **when** a customer picks the Boardroom and a 1h duration, **then** no start time between 11:00 and 11:15 is listed, and 11:15 is the next start option.

<!-- E4 · Inventory, pricing and policies -->
**US-4.2 Create a hot desk day pass pool** (FR-TA-063)
As a tenant owner, I want 30 flexible seats sold as day passes so that I don't need to label each seat.
- **Given** a hot desk product with daily capacity 30, **when** 28 seats are booked for 12 Nov, **then** customers see "2 left" and can book at most 2 seats for that date.
- **Given** capacity is reached, **when** a customer selects 12 Nov, **then** the date shows "Sold out".

<!-- E4 · Inventory, pricing and policies -->
**US-4.3 Configure cancellation policy** (FR-TA-080, FR-TA-081)
As a tenant owner, I want to set refund tiers so that cancellations are handled without arguments.
- **Given** I set "100% if ≥24h before, 50% if ≥2h before, 0% otherwise" on Meeting Rooms, **when** a customer views checkout, **then** the policy summary shows exactly these tiers in plain language.
- **Given** a customer cancels 5 hours before a ₹1,180 booking, **when** the refund is calculated, **then** it is ₹590 and shown to the customer before they confirm.

<!-- E4 · Inventory, pricing and policies -->
**US-4.4 Holidays** (FR-TA-060)
As a tenant owner, I want to mark Diwali as closed so that nobody books that day.
- **Given** I add 1 Nov 2026 as a holiday for my location, **when** a customer opens the calendar, **then** 1 Nov is shown closed for all products, and existing bookings on that date are listed for me to handle.

<!-- E4 · Inventory, pricing and policies -->
**US-4.6 Draw my space as a seat map** (FR-TA-068, FR-TA-068a, FR-TA-068b, FR-TA-068c)
As a tenant owner, I want to draw my hall the way it really is so that customers can choose a seat without calling me.
- **Given** I open Inventory → Seat maps for my Madhapur location, **when** I create "Ground floor · Main hall" from the template "Rows of desks" (4 rows of 6 with a centre aisle), **then** I see a 6 × 8 grid with 24 desks labelled A1–A6 to D1–D6, and a prompt to assign them to a product (DR3-13A).
- **Given** the map is open on my phone, **when** I drag across row B with the Aisle tool, **then** those cells become aisle, the row B seats are removed from the draft, no other seat changes its label, and Undo brings them back (DR3-13A).
- **Given** I paint a 2 × 3 Cabin block and link it to "Cabin 3", **when** I press Publish map, **then** the map goes live in the booking app within a minute, without publishing my website.
- **Given** 4 desks are not assigned to any product, **when** I press Publish map, **then** publishing is blocked and those 4 desks are highlighted with "Assign these seats to a product".
- **Given** I assign 20 desks to "Hot desk day pass", **when** I open that product, **then** its capacity shows 20, can't be typed, and Seat choice is set to Optional.

<!-- E4 · Inventory, pricing and policies -->
**US-4.7 A booked seat can't disappear from the map** (FR-TA-068c, FR-TA-068f)
As a tenant owner, I want the map to protect seats people have already booked so that no customer turns up to a seat that no longer exists.
- **Given** seat A3 has a booking on 20 Nov, **when** I paint A3 as Wall and press Publish map, **then** publishing is blocked, and the editor lists the 20 Nov booking with a "Move to another seat" link.
- **Given** I move that booking to A4, **when** I publish again, **then** the map goes live and the customer gets an email and WhatsApp with the new seat, and their desk pass shows A4.

<!-- E4 · Inventory, pricing and policies -->
**US-4.9 Seats for bookings sold before the map** (FR-TA-068c, FR-TA-068f)
As a tenant owner, I want bookings I sold before drawing the map to get real seats so that nobody is double-seated.
- **Given** my hot desk product has 3 bookings for 12 Nov and no map, **when** I publish a map with 20 desks assigned to it, **then** each of the 3 bookings gets a different seat, each customer gets an email and WhatsApp with their seat, and 17 seats show free for 12 Nov.
- **Given** 14 bookings for 12 Nov and a map with 12 desks, **when** I publish, **then** publishing is blocked with "12 Nov: 14 bookings, 12 seats" and nothing changes.
- **Given** a customer is booking seat B2 while I publish a map that removes B2, **when** both finish, **then** either my publish is blocked because B2 is booked, or the customer sees "B2 was just booked · pick another seat"; nobody ends up on a removed seat.

<!-- E4 · Inventory, pricing and policies -->
**US-4.10 Upload my floor plan and trace over it** (FR-TA-068g, FR-TA-068h, FR-TA-068k) · Added v0.5
As an owner, I want to upload each floor's plan and paint my seats over it so that the map matches my real space.
- **Given** my Madhapur location has 3 floors, **when** I set the floor count to 3 and upload a plan for the ground floor, **then** the plan shows behind the grid and I can set the cell size and line the plan up before painting.
- **Given** my ground floor is L-shaped, **when** I paint only the cells inside the plan's outline and publish, **then** the booking app shows an L-shaped map.
- **Given** I rearranged the 1st floor, **when** I replace its plan picture and edit the draft, **then** the live map is unchanged until I publish, and a seat with future bookings can't be removed until I move them.

<!-- E4 · Inventory, pricing and policies -->
**US-4.11 Price my seats by type** (FR-TA-068i, FR-TA-068j) · Added v0.5
As an owner, I want open desks, partition desks and cubicles to have different prices so that I charge what each seat is worth.
- **Given** I created the seat types Open desk, Partition desk (2 sides) and Cubicle, **when** I select seats A1–A6 and choose Cubicle, **then** those cells draw with three thick edges.
- **Given** the day pass sells by day and month, **when** I enter ₹400, ₹500 and ₹650 per day for the three types, **then** the product page shows "from ₹400/day" and each seat shows its own price.
- **Given** I raise the Cubicle day price to ₹700, **when** a customer who already paid ₹650 opens their booking, **then** their price is still ₹650.

<!-- E4 · Inventory, pricing and policies -->
**US-4.12 List my amenities** (FR-TA-072, FR-BA-047) · Added v0.5
As an owner, I want to choose which amenities my space shows so that customers know what they get.
- **Given** the starter list, **when** I switch on Wi-Fi, pantry, coffee, fridge and oven and add "Terrace seating", **then** the booking app shows those six with icons and labels within a minute.
- **Given** I mark Parking as paid with the note "₹50/day", **when** a customer opens the amenities, **then** Parking shows "Paid · ₹50/day".

<!-- E4 · Inventory, pricing and policies -->
**US-4.15 Show each seat, cabin and room in photos** (FR-TA-068m, FR-TA-024) · Added v0.6 · **Draft, not approved**
As an owner, I want to add photos to seats and cabins while I draw my map so that customers know what they're booking.
- **Given** I select cabin C2 in the builder, **when** I add 3 photos with alt text, **then** they show in C2's panel in my order and in "Preview as customer", but not in the live booking app until I publish the map.
- **Given** I select 12 open desks, **when** I choose "Add photos to 12 seats" with 2 photos, **then** all 12 seats show those photos and each file is stored once.
- **Given** a seat already has 5 photos, **when** I try to add a sixth, **then** I'm told the limit is 5 per seat.
- **Given** I upload a photo without alt text, **when** I save, **then** I'm shown a suggested alt text that I must confirm or edit.
- **Given** C2 has a photo that exists only in my unpublished draft, **when** anyone requests that photo from the public booking app (signed in or not, by its address), **then** it returns not found, and after I publish the map it is served (test: draft-photo returns not found).

<!-- E4 · Inventory, pricing and policies -->
**US-4.8 See today on the map** (FR-TA-068e) · After launch (CEO review 3, R3-C4)
As front desk staff, I want to see who sits where today so that I can greet people and fix mix-ups quickly.
- **Given** 12 seats are booked today and 5 guests have checked in, **when** I open Today on the map, **then** the 5 seats show checked in, 7 show booked, the rest free, and tapping a seat shows the customer's name.
- **Given** a customer asks to sit by the window, **when** I drag their booking from C2 to A1 (free, tagged window), **then** the booking moves and the customer is notified.

<!-- E4 · Inventory, pricing and policies -->
**US-4.13 Sell extras with a booking** (FR-TA-065 S, FR-TA-070 S, FR-TA-071 S) · **Draft, not approved**
As an owner, I want add-ons, deposits and fees so that I charge for everything I provide.
- **Given** a "Projector ₹200 per booking" add-on, **when** a customer adds it, **then** the total and invoice show it as its own line.
- **Given** a ₹5,000 deposit on a monthly cabin, **when** a customer checks out, **then** the deposit is shown separately.
- **Given** I never switch on the convenience fee, **when** a customer pays, **then** there is no fee line. Cowos adds none of its own.

<!-- E4 · Inventory, pricing and policies -->
**US-4.14 Publish my privacy policy and terms** (FR-TA-082) · **Draft, not approved**
As an owner, I want ready-made policy pages so that my site is compliant without a lawyer.
- **Given** my business details and grievance officer, **when** I generate the pages, **then** both are filled with them and linked in the footer.
- **Given** I edit the text, **when** I save, **then** I'm warned that edits are my responsibility.
## Related

- Changes: [C2](../changes/C02-hosting-one-ec2-per-tenant-shared-multi.md), [C13](../changes/C13-seat-maps-owners-draw-their-space-customers.md), [C15](../changes/C15-layout-floors-an-uploaded-floor-plan-to.md), [C17](../changes/C17-amenities-the-tenant-configures.md), [C21](../changes/C21-photos-of-each-seat-cabin-and-room.md)

# C13. Seat maps: owners draw their space, customers pick a seat like a movie ticket (decided, revision 2)

> Cowos requirements change record · decided, revision 2 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Original:** "floor layout (optional)" in inventory and "select seat/room" in the booking app.

**v0.1–v0.3 position (superseded):** a list of units at launch, with "upload a floor image and drop pins" in Phase 2 (old FR-TA-068).

**Decision (product owner, 2026-11-04, revision 2; Pricing Rule #13):** every coworking space has a different shape and seating, and describing it is the hardest setup step for an owner. At launch, owners build a **grid seat map** per floor or zone in the Tenant Admin: start from a template (Rows of desks, Pods of 4, Cabins along a wall, Meeting room + desks, Blank) or a rows × columns grid, then tap or drag to paint Desk, Cabin, Meeting room, Aisle, Wall, Entrance and Label cells. Seats get labels automatically (A1, A2...). Painting creates the bookable units. Customers then choose a seat on the map in the booking app (free green, booked grey, out of service hatched, their pick gold), or keep the one-tap "Any available seat". A list view gives the same choice to keyboard and screen-reader users. The full design is "Seat maps (revision 2)" in the design doc.

Why a grid and not a free canvas or floor photo: a grid works on a phone, an owner can finish it in minutes, the same grid renders fast for customers, and seat-level availability is simple to compute. A floor photo behind the grid is a possible later option.

**Cost:** about 4 weeks of frontend and backend work in the full-team plan (12 §3); a 2-week slice for two developers in the small-team build plan (14, weeks 8–9).

Affects: 03 BRD §5, 04 SRS (FR-TA-068, FR-TA-068a–e, FR-TA-063, FR-TA-091, FR-BA-013, FR-BA-017, FR-BA-019), 05 stories (US-4.6–US-4.8), 06 flows, 07 NFR (accessibility of the map), 09 data model (SeatMap, seat fields on ProductUnit), 10 API, 12 release plan, 13 OQ36.

# C15. Layout: floors, an uploaded floor plan to trace over, and prices by seat type (added 2026-11-11, v0.5)

> Cowos requirements change record · added 2026-11-11, v0.5 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-11-11):** every coworking space has its own layout and floors. The tenant gives the number of floors and uploads a layout plan per floor, the layout grid in the booking app and Tenant Admin comes from it, and the tenant sets prices for seats and rooms the way cinemas price seat categories.

**What the pack now says:**
- **Floors and plans.** The tenant sets the number of floors per location, names each one and uploads one plan per floor (FR-TA-068g). A floor with no plan still starts from a template.
- **Trace over the plan.** The plan shows behind the grid in the builder. The tenant sizes the grid so one cell covers one desk, lines the plan up and paints desks, cabins and rooms over it (FR-TA-068h). The bookable map is still the grid (C13); the plan is a guide. Customers see the drawn map with the floor's real outline, not the uploaded picture.
- **Seat types.** The tenant defines seat types such as Open desk, Partition desk and Cubicle, each with a shape (no partition, 1 side, 2 sides, cubicle) that draws on the seat's cell (FR-TA-068i).
- **Prices.** Cinemas price a category of seats, not each seat. Cowos does the same: a price per seat type for each duration, and a price per cabin or meeting-room unit (FR-TA-068j). The booking app shows the prices in the legend and a tab per floor (FR-BA-013a).
- **Editing later.** The tenant can edit the map or replace the plan picture at any time; the live map changes only on publish, and seats with future bookings are protected as before (FR-TA-068k).
- **Automatic suggestion.** Cowos proposing seats from the picture is recorded but not scheduled, because its accuracy on real plans is untested (FR-TA-068l, 13 OQ43).

This replaces two earlier positions: the design doc's "not in this version: a floor-plan photo behind the grid", and the Phase 3 row "floor photo behind the seat map grid".

Affects: 04 SRS (FR-TA-068g to FR-TA-068l, FR-BA-013a), 05 stories (US-4.10, US-4.11, US-6.5), 09 data model, 12 release plan §2, 13 (R34, OQ43–OQ45), design doc "Seat maps".

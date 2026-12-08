# C21. Photos of each seat, cabin and room (added 2026-12-07, v0.6)

> Cowos requirements change record · added 2026-12-07, v0.6 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Request (2026-12-07):** the tenant adds a photo of a seat or room while building or changing the seat map, so customers can preview seats and cabins.

**What the pack now says:**
- **In the builder.** Selecting a desk, cabin or meeting-room block opens its details panel, which has a Photos field: up to 5 photos per seat or unit, each with alt text (FR-TA-068m). With several seats selected, "Add photos to 12 seats" gives them all the same photos, stored once. Units that aren't on a map get the same field in the product's Units list.
- **Photos go live with the map.** Photo changes made in the builder go live with the next "Publish map", like every other map change. "Preview as customer" shows them first.
- **In the booking app.** Tapping a seat, cabin or room opens a sheet with its photos (swipe, full screen), label, floor, seat type, tags and price, and a "Pick this seat" button (FR-BA-013b). A seat with no photos of its own shows its seat type's photo (FR-TA-068i). With neither, the sheet shows the details without an image. Booked seats can be viewed but not picked. The list view offers the same photos.
- **Fast on phones.** Photos load only when a seat is opened, as small responsive variants from the media pipeline (FR-PL-030). The map itself carries no images.

This replaces "tapping a seat shows its type photo" in FR-BA-013a with a photo of the seat itself. It doesn't change OQ44: customers still never see the uploaded floor plan.

Affects: 04 SRS (FR-TA-068m, FR-BA-013a, FR-BA-013b), 05 stories (US-4.15, US-6.9), 09 data model (UnitPhoto), 10 API (seat map draft, unit photos), 13 (R39, OQ51).

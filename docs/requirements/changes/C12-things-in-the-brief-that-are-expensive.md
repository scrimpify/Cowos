# C12. Things in the brief that are expensive for the value, moved later

> Cowos requirements change record · original recommendation, pack v0.1 · [All changes](README.md) · [Pack start](../00-start-here.md)

| Item | Why it's expensive | Where it goes |
|------|-------------------|---------------|
| Free-form floor-plan canvas (drag, rotate and resize desks anywhere) | Months of work, and hard for owners to use | Not planned. Replaced in v0.4 by the grid seat map at launch (C13, Rule #13) |
| Two-way Google/Outlook calendar sync | OAuth per user, webhook channels, conflict resolution | MVP: `.ics` attachment + "Add to Google Calendar" link. Phase 3: one-way push for meeting rooms |
| Free-form drag-and-drop builder | See section 4 of the BRD; large build and support cost | Not planned; section-based builder instead |
| Per-tenant WhatsApp Business numbers | Meta Business verification for each tenant | MVP: platform WhatsApp number with tenant name in approved templates. Phase 2: tenant's own number through embedded signup |
| GST e-invoicing (IRN) | GSP integration and per-tenant credentials | Phase 3 (needed by tenants over the e-invoice turnover threshold) |

# Sprints

Cowos works in **2-week sprints** (product owner, 2026-12-08). This file is the sprint calendar. Every sprint in the calendar has its own folder, `sprint-NN/`, with a draft plan made from the build plan. At planning, the team confirms the plan, assigns who does what and sets the sprint to Active. A sprint added later is made by copying [template/](template/README.md). Each folder holds:

- `README.md`: the sprint plan (goal, dates, committed items with links to their stories and feature documents, status, demo outcome).
- `review-notes.md`: the product owner's comments at the demo, one row each, with the change record any of them causes.
- Anything else the sprint produces that isn't code or a requirement: demo screenshots, decisions taken in the sprint.

Requirements and stories are not copied into sprint folders. They stay in the [feature documents](../requirements/features/README.md), because a story can move to another sprint but never to another feature; the sprint plan links to them.

## Rules

- **A sprint is two weeks, Monday to the second Friday.** Planning is on the first Monday and the demo to the product owner on the last working day.
- **The sprint plan is confirmed at planning**: goal, dates, the stories or items committed, and who does them. During the sprint, each item's status is kept there. At the demo, record what the product owner accepted, what carries over and why.
- **Story status lives in [BACKLOG.md](../BACKLOG.md).** When a story changes status in a sprint, update BACKLOG in the same commit. A story is Done only by the definition in CLAUDE.md.
- **Only approved stories go into a build sprint.** A story tagged **Draft, not approved** in its [feature document](../requirements/features/README.md) is approved first.
- **New requirements raised in a sprint** (at a prototype review, for example) are written as change records in [requirements/changes/](../requirements/changes/README.md) and scheduled into a later sprint, not added to the current one.
- **Keep the calendar below current**: when a sprint starts, set it to Active; when it ends, set it to Done and the next one to Active. The README project status shows the Active sprint, or the next Planned one.

## Calendar

Sprints 1 and 2 are the prototype phase the product owner asked for on 2026-12-08. Sprints 3 to 15 are the build, taken from the week-by-week plan in [14-build-plan.md §4](../requirements/14-build-plan.md) (two plan weeks per sprint). **The build sprints are proposed:** their dates move if the prototypes take longer, and the v0.7 additions still need a launch re-estimate (pack 13 OQ59). The start date, Monday 2026-12-14, is assumed (the owner gave none).

| Sprint | Dates | Goal | Stories or items | Status |
|--------|-------|------|------------------|--------|
| [1](sprint-01/README.md) | 2026-12-14 to 2026-12-25 | Prototypes: Tenant Admin and the booking app | Prototype items P1, P2 | Planned |
| [2](sprint-02/README.md) | 2026-12-28 to 2027-01-08 | Prototypes: tenant website themes, marketing site and Super Admin; owner signs off all prototypes | Prototype items P3 to P6 | Planned |
| [3](sprint-03/README.md) | 2027-01-11 to 2027-01-22 | Foundations, and an owner can sign up and set up the business (plan weeks 1–2) | Foundations (setup); US-1.1, US-1.2, US-1.3, US-1.4, US-1.6, US-1.7, US-8.13, US-2.8 | Planned |
| [4](sprint-04/README.md) | 2027-01-25 to 2027-02-05 | The owner lists what they sell, and the first paid booking end to end (weeks 3–4, **checkpoint**) | US-4.1, US-4.2, US-4.3, US-4.4, US-6.2, US-6.1, US-5.1, US-6.6, US-4.13, US-6.7 | Planned |
| [5](sprint-05/README.md) | 2027-02-08 to 2027-02-19 | The money is right, and the owner's website (weeks 5–6) | US-5.2, US-5.3, US-5.4, US-8.1, US-8.3, US-8.4, US-2.1, US-2.2, US-2.3, US-2.4, US-2.9, US-5.5, US-5.6, US-5.7, US-6.8, US-2.5, US-2.6, US-2.7, US-4.14 | Planned |
| [6](sprint-06/README.md) | 2027-02-22 to 2027-03-05 | Go live on the owner's address; seat maps start; notifications and enquiries (weeks 7–8) | US-3.1, US-10.1, US-3.2, US-3.3, US-1.10, US-11.1, US-10.10, US-3.4, US-3.5, US-3.6, US-4.6, US-4.7, US-9.7, US-7.1, US-7.2, US-8.8, US-7.4 | Planned |
| [7](sprint-07/README.md) | 2027-03-08 to 2027-03-19 | Seat maps with floors and seat types; safe PDF floor plans (weeks 9–10, **checkpoint**) | US-4.9, US-6.4, US-4.10, US-4.11, US-6.5 | Planned |
| [8](sprint-08/README.md) | 2027-03-22 to 2027-04-02 | Front desk, check-in, customers and offers; renewals and ending alerts (weeks 11–12) | US-8.2, US-4.5, US-6.3, US-12.1, US-12.2, US-8.7, US-8.14, US-8.15, US-4.12, US-4.16, US-8.9, US-8.5, US-8.6, US-8.10, US-8.11, US-8.12 | Planned |
| [9](sprint-09/README.md) | 2027-04-05 to 2027-04-16 | SSPL billing from the plan catalogue (weeks 13–14) | US-9.6, US-9.3, US-9.4, US-10.7, US-10.15, US-10.16 | Planned |
| [10](sprint-10/README.md) | 2027-04-19 to 2027-04-30 | SSPL billing operations and offer codes; Super Admin and the marketing site (weeks 15–16) | US-10.9, US-10.18, US-9.11, US-10.2, US-10.3, US-10.5, US-10.6, US-10.17, US-10.11, US-10.12, US-10.13, US-10.14, US-1.8, US-1.9 | Planned |
| [11](sprint-11/README.md) | 2027-05-03 to 2027-05-14 | Three more themes and seat photos (weeks 17–18) | US-2.10, US-4.15, US-6.9 | Planned |
| [12](sprint-12/README.md) | 2027-05-17 to 2027-05-28 | Feature freeze: finish and polish; hardening starts (weeks 19–20) | Rejected or carried-over stories; launch gate (12 §4.1) | Planned |
| [13](sprint-13/README.md) | 2027-05-31 to 2027-06-11 | Hardening; the first 3–5 real tenants on production (weeks 21–22) | Launch gate; first tenants | Planned |
| [14](sprint-14/README.md) | 2027-06-14 to 2027-06-25 | First tenants live; launch checklist (weeks 23–24) | Launch checklist (12 §4.2) | Planned |
| [15](sprint-15/README.md) | 2027-06-28 to 2027-07-09 | Launch: 10 tenants live (week 25 in the v0.6 plan; eng review 8 moved launch to week 27 [estimated], so a Sprint 16 is added once the owner confirms 13 OQ59) | Launch | Planned |

Every story still tagged **Draft, not approved** (BACKLOG lists them) needs the product owner's approval before its sprint starts. The drafts written on 2026-12-04 were not in the build plan's weekly table; they are placed here in the sprint that covers their BACKLOG week, and their effort is not yet in the launch estimate (05, draft question 2). The plan's "new" items are now these stories: staff invite US-1.6, desk pass US-6.6, notification settings US-8.8, Enquiries list US-7.4, dashboard US-8.9, plan catalogue and settings US-10.15 and US-10.16, SSPL billing operations US-10.18, status banner US-9.11, verification flag US-10.17.

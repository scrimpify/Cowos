# F14 · Dedicated hosting

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

A dedicated cell (own app server and database) for a tenant that asks, sold as a monthly add-on.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Notifications, staff, reports, billing with Cowos (was 04 §3.11)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-185 | **Added v0.7 (00 §C30).** Dedicated hosting request: in Settings, a "Dedicated hosting" card explains that the tenant can have its own server and database, with the same features, at a price agreed with Cowos, and has a **Request** button (Owner only). The request asks for an optional note, is saved to Super Admin (FR-SA-057, tagged "Dedicated hosting") and confirmed to the Owner by email; the card then shows "Requested on <date> · Cowos will contact you". Nothing changes until SSPL sets it up (FR-SA-054). No price is shown. | S | P2 |

### Super Admin (was 04 §7)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-SA-054 | **Changed v0.7 (00 §C30, 13 D24).** Dedicated hosting: SSPL moves a tenant to a dedicated cell (its own app server with the API, worker and renderer containers, and its own PostgreSQL database; same code and releases, same region; website still on S3 and CloudFront [proposed]). In Super Admin SSPL chooses a dedicated hosting add-on (FR-SA-020b), provisions the cell from infrastructure as code with its resources tagged with the tenant, copies the data in a planned window with a short read-only period shown to the tenant [proposed], checks it, and switches the tenant catalog to the cell (NFR-MT-08). A tenant can be moved back to the shared platform the same way. Super Admin can show a hint on tenants whose server usage is above a level SSPL sets, so SSPL can offer dedicated hosting [proposed]. Each step is audited, and the Owner is told the window in advance by email. Features don't change (Pricing Rule #2). | S | P2 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E9 · Platform billing, dunning and suspension -->
**US-9.12 Ask for dedicated hosting** (FR-TA-185, FR-SA-057, FR-SA-054) · Added v0.7 · Phase 2 · Approved 2026-12-08
As a tenant owner, I want to ask Cowos for my own server and database so that my space runs separately from others.
- **Given** I'm the Owner, **when** I open Settings, **then** I see a "Dedicated hosting" card that explains what it is, with no price, and a Request button; a Manager sees no Request button.
- **Given** I tap Request and add a note, **when** I send it, **then** I get an email confirming it, the card shows "Requested on <date> · Cowos will contact you", and SSPL sees the request in Demo requests tagged "Dedicated hosting" with my tenant linked.
- **Given** I've sent a request, **when** SSPL hasn't set anything up yet, **then** my plan, bills and site don't change.

<!-- E10 · Super Admin and support -->
**US-10.20 Move a tenant to dedicated hosting** (FR-SA-054, FR-SA-022, NFR-MT-08) · Added v0.7 · Phase 2 · **Draft, not approved**
As SSPL, I want to move a tenant that asks for it to its own app server and database so that it gets isolation and capacity, and to see what that cell costs me.
- **Given** a tenant asked for dedicated hosting, **when** I choose a size and schedule the move, **then** the Owner gets an email with the window, the cell is created with resources tagged with the tenant, and the data is copied and checked before the tenant catalog switches.
- **Given** the move has finished, **when** a customer books on the tenant's site, **then** the booking is stored in the tenant's own database and the site and booking app work as before.
- **Given** the month ends, **when** I open the SSPL cost view, **then** I see the cell's actual AWS cost next to its add-on revenue.
- **Given** the tenant wants to return to the shared platform, **when** I move it back, **then** its data is copied back, the add-on ends from that day, and every step is in the audit log.
## Related

- Changes: [C30](../changes/C30-dedicated-hosting-for-a-tenant-that-asks.md)
- Non-functional requirements (in [07](../07-non-functional-requirements.md)): NFR-MT-08

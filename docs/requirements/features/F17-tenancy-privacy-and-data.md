# F17 · Tenancy, privacy and data rights

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

Tenant resolution and data isolation, customer data requests and full tenant export.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Platform services (was 04 §8)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-PL-001 | Tenant resolution: every request resolves a tenant from (a) hostname for public sites, the booking app and its `/api/v1/public` calls, or (b) the authenticated user's tenant claim for admin APIs, or the bearer token's tenant claim on `api.cowos.scrimpifysoftware.com` (mobile apps and partners, 00 §C31); requests with no resolvable tenant are rejected. | M | P1 |
| FR-PL-002 | Data isolation: every tenant-owned table has `tenant_id`; application queries filtered by tenant; PostgreSQL RLS policies enforce the same at the database. | M | P1 |
| FR-PL-071 | Data export service: async job builds a zip (CSV/JSON + media) and emails a time-limited link to the Owner. | M | P1 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E12 · Privacy and data rights -->
**US-12.1 Customer data request** (FR-BA-005, FR-TA-116)
As a customer, I want to download or delete my data so that I control my information.
- **Given** I request deletion from my profile, **when** the request is submitted, **then** the tenant sees it in the DPDP queue with a due date, and I get an acknowledgement.
- **Given** the tenant executes the deletion, **when** it completes, **then** my profile is anonymised, I can no longer log in, my invoices are retained in anonymised-access form only for statutory periods, and I'm notified.

<!-- E12 · Privacy and data rights -->
**US-12.2 Tenant exports everything** (FR-PL-071, BR-22)
As a tenant owner, I want to export all my data so that I'm never locked in.
- **Given** I click "Export all data", **when** the job finishes, **then** I get an email with a download link (valid 24 hours, requires login) containing CSV/JSON for customers, companies, bookings, payments, invoices, enquiries (leads from Phase 2, C27), content, and a media zip.
## Related

- Changes: [C27](../changes/C27-leads-plans-and-billing-in-tenant-admin.md)

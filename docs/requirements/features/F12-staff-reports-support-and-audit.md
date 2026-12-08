# F12 · Staff, reports, support and audit

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

Staff and roles, the dashboard and reports, support access, the audit log, webhooks and API keys.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Notifications, staff, reports, billing with Cowos (was 04 §3.11)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-172 | Staff management: invite by email/phone, assign role (Manager, Staff) and locations, deactivate; Owner transfer with re-verification. The Owner creates the account at sign-up (FR-MW-005); SSPL does not invite Owners (Pricing Rule #9). | M | P1 |
| FR-TA-173 | Dashboard: today's bookings, revenue this month (online + offline), occupancy % by product, new leads, pending requests, unpaid invoices, visitor count (6A). **Changed v0.7 (00 §C27):** the "new leads" tile moves to Phase 2 with the leads pipeline (FR-TA-112). On the tenant's first paid online booking, a one-time dismissible card (and WhatsApp message) reads "Your first online booking: ₹<amount> straight to your bank. Cowos took ₹0." with a one-tap share of the booking link; `Tenant.first_online_booking_at` is set atomically with the booking confirmation so it sends once (14A). | M | P1 |
| FR-TA-174 | Reports: revenue by product/location/period, occupancy by product/unit and hour heatmap, booking source, coupon usage, lead conversion, member churn; export CSV. **Changed v0.7 (00 §C27):** lead conversion reports need the leads pipeline (FR-TA-112, Phase 2). | S | P2 |
| FR-TA-177 | Support: in-app help widget, create ticket, view tickets, approve/revoke SSPL support access grants. Every SSPL support grant needs the Owner's approval (FR-SA-030, Pricing Rule #9). | M | P1 |
| FR-TA-178 | Tenant audit log: who changed what (pricing, policy, publish, refunds, staff) with before/after values. | M | P1 |
| FR-TA-179 | Webhooks and public API keys for tenants. Available to every tenant; there are no paid tiers (D1). | C | P3 |

### Platform services (was 04 §8)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-PL-070 | Audit log service: append-only, tenant-scoped and platform-scoped events with actor, impersonator, IP, before/after. | M | P1 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E1 · Tenant sign-up and onboarding -->
**US-1.6 Invite my staff and give them a role** (FR-TA-172) · **Draft, not approved**
As an owner, I want to invite my staff with a role and locations so that they can work without my password.
- **Given** I invite `sneha@acmehub.in` as Staff for Madhapur, **when** Sneha opens the invitation and sets a password, **then** Sneha can sign in and sees only Madhapur.
- **Given** an invitation is older than 7 days **[proposed]** or already used, **when** it is opened, **then** it is refused and I can send a new one.
- **Given** I deactivate Sneha, **when** Sneha next does anything, **then** Sneha is signed out and can't sign in.
- **Given** I'm a Manager, **when** I open Staff, **then** I can't change the Owner or transfer ownership.
- **Given** I transfer ownership, **when** the new Owner passes re-verification, **then** there is still exactly one Owner.

<!-- E8 · Booking management and front desk -->
**US-8.9 See my day on the dashboard** (FR-TA-173) · **Draft, not approved**
As an owner, I want today's numbers on one screen so that I know what needs attention.
- **Given** I sign in, **when** the dashboard opens, **then** I see today's bookings, this month's revenue (online and offline), occupancy by product, pending requests, unpaid invoices and visitor count. The "new leads" tile is Phase 2 (C27).
- **Given** my first online booking is paid, **when** I open the dashboard, **then** a card says "Your first online booking: ₹<amount> straight to your bank. Cowos took ₹0." with a share button, I get it on WhatsApp once, and a dismissed card never returns.

<!-- E8 · Booking management and front desk -->
**US-8.13 See who changed what** (FR-TA-178, FR-PL-070) · **Draft, not approved**
As an owner, I want a change history so that I can trace a mistake.
- **Given** a Manager changes a price, **when** I open the audit log, **then** I see who, when, the old value and the new value.
- **Given** anyone, including SSPL support, **when** they try to edit or delete an entry, **then** they can't.
## Related

- Changes: [C27](../changes/C27-leads-plans-and-billing-in-tenant-admin.md)

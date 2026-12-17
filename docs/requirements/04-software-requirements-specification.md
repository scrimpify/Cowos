# 04 · Software Requirements Specification (SRS): Functional Requirements

> Cowos requirements pack · v0.7 draft · Non-functional requirements are in [07](07-non-functional-requirements.md)

> **Since 2026-12-08 the requirements live in one document per feature area, in [features/](features/README.md).** This file keeps the shared rules and lists where each item went.

## 1. Conventions

**IDs:** `FR-<APP>-<NNN>`

| Prefix | Application |
|--------|-------------|
| FR-MW | Cowos Marketing Web App |
| FR-TA | Tenant Admin Portal |
| FR-TW | Tenant Website (public, pre-rendered) |
| FR-BA | Tenant Booking App (customer-facing) |
| FR-EM | Embedding / existing-website integration |
| FR-SA | Cowos Super Admin Portal |
| FR-PL | Platform services (cross-cutting, no UI of their own) |
| FR-AI | Conversational assistants with form prefill (after launch, §9) |

**Priority (MoSCoW, relative to the MVP release):**
- **M** Must: MVP cannot launch without it.
- **S** Should: planned for MVP; can slip to the first post-MVP release without blocking launch.
- **C** Could: Phase 2 or 3 candidate.
- **W** Won't (this release): explicitly deferred; kept for traceability.

**Phase:** P1 (MVP launch), P2, P3 (defined in [12](12-release-plan.md)).

**Revenue model:** Cowos has no feature tiers and no commission. Every tenant gets every feature. Each tenant is on one plan from the plan catalogue that SSPL configures in Super Admin (FR-SA-020a; D1 as amended by D20, 00 §C23). A plan is one of two types: **Fixed fee** (one flat monthly fee, unlimited server usage not billed, messages included up to a monthly allowance per channel, above it debited from the prepaid wallet) or **Usage** (no fee; server request units and server storage units invoiced monthly in arrears, and notification units debited from a prepaid wallet, each meter priced in telescopic slabs that SSPL sets in the rate card). Plans differ only in price, never in features. Usage-type plans are offered only while the platform flag `usage_plan_enabled` is on (FR-SA-041a). Plans, prices, trial and billing values, offers and feature flags are configuration, not code (NFR-CFG-01). At launch SSPL operates each tenant's plan and billing from Super Admin (FR-SA-060); the Owner's self-serve billing screens come in Phase 2 (00 §C27, D22) (D1, Pricing Rules #3 to #6, #12).

---

## 2. FR-MW · Cowos Marketing Web App

Moved to the feature documents on 2026-12-08:

- [F01 · Marketing website (cowos.scrimpifysoftware.com)](features/F01-marketing-website.md): FR-MW-001, FR-MW-002, FR-MW-003, FR-MW-004, FR-MW-005, FR-MW-006, FR-MW-007, FR-MW-008, FR-MW-009, FR-MW-010, FR-MW-011, FR-MW-012, FR-MW-013

---

## 3. FR-TA · Tenant Admin Portal

Moved to the feature documents on 2026-12-08:

### 3.1 Account, onboarding wizard

Moved to the feature documents on 2026-12-08:

- [F02 · Sign-up, onboarding and verification](features/F02-sign-up-onboarding-and-verification.md): FR-TA-001, FR-TA-002, FR-TA-003, FR-TA-004, FR-TA-005, FR-TA-006, FR-TA-007, FR-TA-008, FR-TA-009

### 3.2 Site builder (themes, branding, content)

Moved to the feature documents on 2026-12-08:

- [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md): FR-TA-020, FR-TA-020a, FR-TA-021, FR-TA-022, FR-TA-022a, FR-TA-023, FR-TA-024, FR-TA-025, FR-TA-026, FR-TA-027, FR-TA-028, FR-TA-029, FR-TA-030, FR-TA-031, FR-TA-032, FR-TA-033, FR-TA-034, FR-TA-035, FR-TA-036

### 3.3 Publishing and versions

Moved to the feature documents on 2026-12-08:

- [F04 · Publishing and domains](features/F04-publishing-and-domains.md): FR-TA-040, FR-TA-041, FR-TA-042, FR-TA-043, FR-TA-044, FR-TA-045, FR-TA-046

### 3.4 Domains

Moved to the feature documents on 2026-12-08:

- [F04 · Publishing and domains](features/F04-publishing-and-domains.md): FR-TA-050, FR-TA-051, FR-TA-052, FR-TA-053, FR-TA-054, FR-TA-055, FR-TA-056

### 3.5 Inventory: locations, products, resources

Moved to the feature documents on 2026-12-08:

- [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md): FR-TA-060, FR-TA-061, FR-TA-062, FR-TA-063, FR-TA-064, FR-TA-065, FR-TA-066, FR-TA-067, FR-TA-068, FR-TA-068a, FR-TA-068b, FR-TA-068c, FR-TA-068d, FR-TA-068f, FR-TA-068g, FR-TA-068h, FR-TA-068i, FR-TA-068j, FR-TA-068k, FR-TA-068l, FR-TA-068m, FR-TA-068e, FR-TA-072, FR-TA-069, FR-TA-070, FR-TA-071

### 3.6 Policies

Moved to the feature documents on 2026-12-08:

- [F05 · Spaces, seat maps, pricing and policies](features/F05-spaces-seat-maps-and-pricing.md): FR-TA-080, FR-TA-081, FR-TA-082
- [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md): FR-TA-083, FR-TA-083a, FR-TA-084

### 3.7 Bookings and front desk

Moved to the feature documents on 2026-12-08:

- [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md): FR-TA-090, FR-TA-091, FR-TA-092, FR-TA-093, FR-TA-094, FR-TA-095, FR-TA-095a, FR-TA-096, FR-TA-096a, FR-TA-096b, FR-TA-096c, FR-TA-097, FR-TA-098, FR-TA-099

### 3.8 Customers, companies, leads

Moved to the feature documents on 2026-12-08:

- [F08 · Customers, enquiries, requests and leads](features/F08-enquiries-requests-and-leads.md): FR-TA-110, FR-TA-111, FR-TA-112, FR-TA-113, FR-TA-114, FR-TA-115, FR-TA-116, FR-TA-117

### 3.9 Payments, invoices, credit notes

Moved to the feature documents on 2026-12-08:

- [F09 · Payments, invoices and credit notes](features/F09-payments-and-invoices.md): FR-TA-130, FR-TA-130a, FR-TA-131, FR-TA-132, FR-TA-133, FR-TA-134, FR-TA-135, FR-TA-136, FR-TA-137, FR-TA-138, FR-TA-139, FR-TA-140, FR-TA-141, FR-TA-142, FR-TA-143, FR-TA-144

### 3.10 Memberships, credits, coupons

Moved to the feature documents on 2026-12-08:

- [F10 · Promo codes, memberships and credits](features/F10-promo-codes-memberships-and-credits.md): FR-TA-150, FR-TA-150a, FR-TA-156, FR-TA-157, FR-TA-158, FR-TA-159, FR-TA-151, FR-TA-152, FR-TA-153, FR-TA-154, FR-TA-155

### 3.11 Notifications, staff, reports, billing with Cowos

Moved to the feature documents on 2026-12-08:

- [F11 · Notifications](features/F11-notifications.md): FR-TA-170, FR-TA-171
- [F12 · Staff, reports, support and audit](features/F12-staff-reports-support-and-audit.md): FR-TA-172, FR-TA-173, FR-TA-174, FR-TA-177, FR-TA-178, FR-TA-179
- [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md): FR-TA-175, FR-TA-182, FR-TA-183, FR-TA-176, FR-TA-180, FR-TA-181, FR-TA-184
- [F14 · Dedicated hosting](features/F14-dedicated-hosting.md): FR-TA-185

---

## 4. FR-TW · Tenant Website (public)

Moved to the feature documents on 2026-12-08:

- [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md): FR-TW-001, FR-TW-002, FR-TW-003, FR-TW-004, FR-TW-005, FR-TW-006, FR-TW-007, FR-TW-008, FR-TW-009, FR-TW-010, FR-TW-011, FR-TW-012, FR-TW-013

---

## 5. FR-BA · Tenant Booking App (customer-facing)

Moved to the feature documents on 2026-12-08:

### 5.1 Account

Moved to the feature documents on 2026-12-08:

- [F06 · Customer booking app](features/F06-customer-booking-app.md): FR-BA-001, FR-BA-002, FR-BA-003, FR-BA-004, FR-BA-005, FR-BA-006

### 5.2 Browse and book

Moved to the feature documents on 2026-12-08:

- [F06 · Customer booking app](features/F06-customer-booking-app.md): FR-BA-010, FR-BA-047, FR-BA-011, FR-BA-012, FR-BA-013, FR-BA-013a, FR-BA-013b, FR-BA-014, FR-BA-015, FR-BA-016, FR-BA-017, FR-BA-018, FR-BA-019, FR-BA-020, FR-BA-021, FR-BA-022, FR-BA-023, FR-BA-024, FR-BA-025, FR-BA-026, FR-BA-049, FR-BA-050, FR-BA-051, FR-BA-052, FR-BA-053

### 5.3 Manage bookings

Moved to the feature documents on 2026-12-08:

- [F06 · Customer booking app](features/F06-customer-booking-app.md): FR-BA-030, FR-BA-031, FR-BA-032, FR-BA-038, FR-BA-039, FR-BA-033, FR-BA-034, FR-BA-035, FR-BA-046, FR-BA-048, FR-BA-036, FR-BA-037, FR-BA-054, FR-BA-055

### 5.4 Notifications and app shell

Moved to the feature documents on 2026-12-08:

- [F06 · Customer booking app](features/F06-customer-booking-app.md): FR-BA-040, FR-BA-041, FR-BA-042, FR-BA-043, FR-BA-044, FR-BA-045

---

## 6. FR-EM · Existing-website integration

Moved to the feature documents on 2026-12-08:

- [F16 · Existing-website integration](features/F16-website-integration.md): FR-EM-001, FR-EM-002, FR-EM-003, FR-EM-004, FR-EM-005, FR-EM-006, FR-EM-007

---

## 7. FR-SA · Cowos Super Admin Portal

Moved to the feature documents on 2026-12-08:

- [F02 · Sign-up, onboarding and verification](features/F02-sign-up-onboarding-and-verification.md): FR-SA-010, FR-SA-010a
- [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md): FR-SA-040
- [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md): FR-SA-020, FR-SA-020a, FR-SA-020b, FR-SA-021, FR-SA-022, FR-SA-023, FR-SA-024, FR-SA-042, FR-SA-059, FR-SA-060
- [F14 · Dedicated hosting](features/F14-dedicated-hosting.md): FR-SA-054
- [F15 · Super Admin operations](features/F15-super-admin-operations.md): FR-SA-001, FR-SA-002, FR-SA-003, FR-SA-011, FR-SA-030, FR-SA-031, FR-SA-041, FR-SA-041a, FR-SA-050, FR-SA-051, FR-SA-052, FR-SA-053, FR-SA-055, FR-SA-056, FR-SA-057, FR-SA-058

---

## 8. FR-PL · Platform services (cross-cutting)

Moved to the feature documents on 2026-12-08:

- [F03 · Website themes, branding and builder](features/F03-website-themes-and-builder.md): FR-PL-030
- [F04 · Publishing and domains](features/F04-publishing-and-domains.md): FR-PL-010, FR-PL-011, FR-PL-012, FR-PL-020, FR-PL-090
- [F07 · Bookings, front desk and check-in](features/F07-bookings-front-desk-and-check-in.md): FR-PL-051, FR-PL-080, FR-PL-081
- [F09 · Payments, invoices and credit notes](features/F09-payments-and-invoices.md): FR-PL-050, FR-PL-052
- [F11 · Notifications](features/F11-notifications.md): FR-PL-040, FR-PL-041
- [F12 · Staff, reports, support and audit](features/F12-staff-reports-support-and-audit.md): FR-PL-070
- [F13 · Plans, billing and metering](features/F13-plans-billing-and-metering.md): FR-PL-042, FR-PL-060, FR-PL-062, FR-PL-063, FR-PL-064, FR-PL-065, FR-PL-066, FR-PL-067, FR-PL-068, FR-PL-069
- [F15 · Super Admin operations](features/F15-super-admin-operations.md): FR-PL-061
- [F17 · Tenancy, privacy and data rights](features/F17-tenancy-privacy-and-data.md): FR-PL-001, FR-PL-002, FR-PL-071

---

## 9. FR-AI · Conversational assistants with form prefill (after launch)

Moved to the feature documents on 2026-12-08:

### 9.1 Rules for every assistant

Moved to the feature documents on 2026-12-08:

- [F18 · Conversational assistants (after launch)](features/F18-conversational-assistants.md): FR-AI-001, FR-AI-002, FR-AI-003, FR-AI-004, FR-AI-005, FR-AI-006, FR-AI-007, FR-AI-008, FR-AI-009, FR-AI-014, FR-AI-015, FR-AI-016, FR-AI-017, FR-AI-018

### 9.2 Assistant per app (proposed split)

Moved to the feature documents on 2026-12-08:

- [F18 · Conversational assistants (after launch)](features/F18-conversational-assistants.md): FR-AI-010, FR-AI-011, FR-AI-012, FR-AI-013, FR-AI-019

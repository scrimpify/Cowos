# F11 · Notifications

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

Which messages go out, templates, quiet hours and the notification service.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Notifications, staff, reports, billing with Cowos (was 04 §3.11)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-170 | Notification settings: enable/disable channels per event (booking confirmed, reminder, cancelled, refund, invoice, request approved, payment link, lead received) for customers and for staff. **Changed v0.7 (00 §C27):** the "lead received" event comes with the leads pipeline in Phase 2 (FR-TA-112); at launch an enquiry reaches the Owner by email and WhatsApp as FR-TA-184 says. | M | P1 |
| FR-TA-171 | Customise email templates (subject, intro text) within platform layouts; SMS/WhatsApp use pre-approved platform templates with tenant name variables. | S | P1 |

### Platform services (was 04 §8)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-PL-040 | Notification service: templated email (SES), SMS (DLT-compliant CPaaS), WhatsApp (BSP/Cloud API); per-message status tracking, retries, fallback channel (WhatsApp fails → SMS); every message sent is counted on its channel's meter and debited from the wallet at its slab price (FR-PL-042). A WhatsApp message followed by its SMS fallback counts once on each meter (Pricing Rules #3, #6). | M | P1 |
| FR-PL-041 | Quiet hours for non-urgent messages (no promotional/reminder messages 9 PM–8 AM IST except booking within that window). | S | P1 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E8 · Booking management and front desk -->
**US-8.8 Choose which messages go out** (FR-TA-170, FR-TA-171, FR-BA-040, FR-PL-041) · **Draft, not approved**
As an owner, I want to choose channels per event so that customers hear what matters and I control the cost.
- **Given** I switch WhatsApp off for reminders, **when** a reminder is due, **then** it goes by email and my other events are unchanged.
- **Given** a customer opted out of SMS, **when** an event would send them one, **then** no SMS is sent. Email always goes.
- **Given** I edit the confirmation email's subject and intro, **when** the next booking is confirmed, **then** the email uses my text inside the platform layout. SMS and WhatsApp use the approved templates.
- **Given** a reminder falls between 9 PM and 8 AM IST and the booking isn't inside that window, **when** it is due, **then** it waits until 8 AM.
## Related

- Changes: [C27](../changes/C27-leads-plans-and-billing-in-tenant-admin.md)

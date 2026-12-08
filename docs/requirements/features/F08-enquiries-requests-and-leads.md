# F08 · Customers, enquiries, requests and leads

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

Customers and companies, Request to Book, tours, the launch Enquiries list and the Phase 2 leads pipeline.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Customers, companies, leads (was 04 §3.8)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-110 | Customer list with search (name, phone, email, company), filters (member, active booking, last visit), and profile showing bookings, payments, invoices, memberships, credits, notes, consent records. | M | P1 |
| FR-TA-111 | Companies: name, GSTIN (validated), billing address, admin contact, members; bookings by members can bill to the company. | M | P1 |
| FR-TA-112 | **Changed v0.7 (00 §C27, 13 D22):** moved to Phase 2. At launch, enquiries are kept in the read-only Enquiries list (FR-TA-184); Phase 2 turns them into leads (13 OQ58). Leads pipeline: leads from website contact form, Enquire products, tour bookings, and manual entry; stages New → Contacted → Tour scheduled → Tour done → Proposal → Won / Lost (with reason); owner assignment; follow-up date; notes; one-click WhatsApp/call. | S | P2 |
| FR-TA-113 | **Changed v0.7 (00 §C27, 13 D22):** moved to Phase 2 with the leads pipeline (FR-TA-112). Convert lead to customer and create a monthly booking/membership from the lead. | S | P2 |
| FR-TA-114 | Import customers from CSV (with mapping and validation report). | S | P1 |
| FR-TA-115 | Export customers, bookings, payments, invoices to CSV/Excel. | M | P1 |
| FR-TA-116 | DPDP request handling: view/download a customer's data, correct, erase (anonymise while retaining tax invoices), with a request log and due dates. | M | P1 |
| FR-TA-117 | Customer tags and segments; send a WhatsApp/email broadcast to a segment (marketing templates, consent-checked). | C | P2 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E7 · Requests, enquiries and tours -->
**US-7.1 Request an event space** (FR-BA-020, FR-TA-093)
As a customer, I want to request the event hall for a Saturday workshop so that the space can confirm my setup.
- **Given** the event hall uses Request to Book with a 24h SLA, **when** I submit a request for 60 people with notes, **then** I see "Awaiting confirmation" and the tenant gets a staff notification.
- **Given** the tenant approves, **when** approval is saved, **then** I get a payment link valid for 24 hours, and the slot is reserved for me until the link expires.
- **Given** the tenant doesn't respond in 24 hours, **when** the SLA expires, **then** the request is auto-declined and I'm notified with the tenant's phone number.

<!-- E7 · Requests, enquiries and tours -->
**US-7.2 Book a tour for a private cabin** (FR-BA-021, FR-TA-069, FR-TA-184)
As a startup founder, I want to schedule a visit to see a 6-seat cabin so that I can decide before committing.
- **Given** the tenant has tour slots Mon–Sat 11:00–17:00, **when** I pick Thursday 15:00, team size 6, move-in 1 Dec, **then** the tour is saved in the tenant's Enquiries list (US-7.4), I get a confirmation with directions, and the Owner gets an email and a WhatsApp notification. From Phase 2 the tour also creates a lead at stage "Tour scheduled" (FR-TA-112, C27).

<!-- E7 · Requests, enquiries and tours -->
**US-7.4 See every enquiry in one list** (FR-TA-184) · Added v0.7 · **Draft, not approved**
As a tenant owner, I want each website enquiry and tour request sent to me and kept in a list so that I don't lose one while the leads pipeline is not yet there.
- **Given** a visitor sends my website contact form, an Enquire product form or a tour request, **when** it is accepted, **then** I get it by email and WhatsApp, sent as a platform message and not charged to my wallet, and it is added to Enquiries in the Tenant Admin [proposed].
- **Given** I open Enquiries, **when** the list loads, **then** I see each enquiry's date, type, name, phone, email, product and message, newest first, and I can call or WhatsApp the person from it [proposed].
- **Given** an enquiry, **when** I try to edit it, change its stage or convert it to a customer, **then** I can't; the list is read-only at launch, and Phase 2 turns enquiries into leads (13 OQ58).
- **Given** the WhatsApp message to me fails, **when** I open Enquiries, **then** the enquiry is still there.
- **Given** I export all my data (US-12.2), **when** the file is ready, **then** it includes my enquiries.

<!-- E7 · Requests, enquiries and tours -->
**US-7.3 Work the lead pipeline** (FR-TA-112, FR-TA-113) · (Phase 2, v0.7 C27)
As a tenant owner, I want to move leads through stages so that I don't lose deals.
- **Given** a lead at "Tour done", **when** I move it to "Won" and click "Create booking", **then** a customer record is created (or matched by phone) and a monthly booking form opens prefilled with the cabin and start date.
- **Given** a lead has a follow-up date of today, **when** I open the dashboard, **then** it appears under "Follow-ups due".

<!-- E8 · Booking management and front desk -->
**US-8.12 Manage customers and companies** (FR-TA-110, 111, 114 S, 115) · **Draft, not approved**
As an owner, I want my customers and companies in one place so that I can serve and bill them.
- **Given** I search a phone number, **when** results show, **then** I can open the profile with bookings, payments, invoices, notes and consent records.
- **Given** a company with a GSTIN, **when** a member books, **then** it can be billed to the company.
- **Given** a CSV with 3 bad rows, **when** I import it, **then** I see which rows failed and why.
- **Given** the customer list, **when** I export it, **then** I get a CSV or Excel file.

## User flows

### Flow 6 · Request to Book (event space)

```mermaid
sequenceDiagram
    actor C as Customer
    participant API as Cowos API
    actor T as Tenant staff
    C->>API: Submit request (date, time, attendees, notes)
    API->>API: Booking = Requested, tentative hold (not blocking by default)
    API->>T: Staff notification (WhatsApp + admin)
    alt Approved within SLA
        T->>API: Approve (optional price adjustment)
        API->>API: Booking = AwaitingPayment, slot blocked for 24h
        API->>C: Payment link (24h)
        C->>API: Pays
        API->>API: Booking = Confirmed, invoice
    else Declined
        T->>API: Decline with message
        API->>C: Declined + alternatives
    else SLA expired
        API->>C: Auto-declined, tenant contact shown
    end
```

### Flow 7a · Enquiries at launch (C27)

```mermaid
flowchart LR
    A[Website contact form /<br/>Enquire product / Tour request] --> B[Enquiry saved<br/>in Tenant Admin Enquiries<br/>read-only list]
    B --> C[Owner told by email + WhatsApp<br/>platform message, not charged]
    C --> D[Owner calls or messages<br/>the person]
```

Key rules (enquiries):
- At launch there is no leads pipeline. Each enquiry is kept in the read-only Enquiries list, so nothing is lost if a message fails (FR-TA-184, 13 OQ58) [proposed].
- A tour request still sends the customer a confirmation with directions (US-7.2).
- Phase 2 turns enquiries into leads (Flow 7b).

### Flow 7b · Lead → tour → membership (sales-led cabins and dedicated desks) · Phase 2 (C27)

```mermaid
flowchart LR
    A[Website form / Enquire product /<br/>Tour booking / Walk-in / Phone] --> B[Lead: New]
    B --> C[Contacted<br/>WhatsApp/call from admin]
    C --> D[Tour scheduled<br/>reminder to lead + staff]
    D --> E[Tour done]
    E --> F[Proposal sent<br/>price, unit, start date, deposit]
    F --> G{Outcome}
    G -- Won --> H[Customer + company created<br/>monthly booking / membership<br/>deposit recorded<br/>first invoice + payment link]
    G -- Lost --> I[Lost reason captured<br/>price, location, size, competitor]
```
## Related

- Changes: [C27](../changes/C27-leads-plans-and-billing-in-tenant-admin.md)

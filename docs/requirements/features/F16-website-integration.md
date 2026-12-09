# F16 · Existing-website integration

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

Adding the booking app to a tenant's existing website: subdomain link first, widget later.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Existing-website integration (was 04 §6)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-EM-001 | Booking-only tenants shall get a booking app on `<slug>.booking.scrimpifysoftware.com` and can map `booking.<theirdomain>` via CNAME to `edge.cowos.scrimpifysoftware.com` with automatic SSL; it serves the booking app at its root (FR-TA-053, 00 §C31). | M | P1 |
| FR-EM-002 | The integration page shall generate copy-paste snippets: button HTML linking to the booking app (styled with tenant colours), direct links per product, and a QR code poster (PDF) for the reception. | M | P1 |
| FR-EM-003 | Booking app shall support a "return to website" link configured by the tenant. | M | P1 |
| FR-EM-004 | Script widget: one `<script>` tag that adds a floating "Book a space" button and/or inline buttons (`data-cowos-product`), opening the booking flow in a modal on desktop and full-page on mobile; login and payment steps open in a top-level window to avoid third-party cookie and UPI-intent issues. | S | P2 |
| FR-EM-005 | Widget events (`cowos:booking_completed`) exposed to the host page for their analytics. | C | P2 |
| FR-EM-006 | Allowed embedding origins configured per tenant (CSP `frame-ancestors`). | S | P2 |
| FR-EM-007 | WordPress plugin wrapping the widget (shortcode + block). | C | P3 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E11 · Existing-website integration -->
**US-11.1 Booking app on my subdomain** (FR-EM-001, FR-EM-002)
As a tenant with a WordPress site, I want `booking.acmehub.in` to open my booking app so that customers book without leaving my brand.
- **Given** I chose booking-only and added CNAME `booking` as instructed, **when** verification passes, **then** `https://booking.acmehub.in` serves my branded booking app with SSL, and the integration page shows copy-paste "Book now" button code and per-product links.

<!-- E11 · Existing-website integration -->
**US-11.2 Floating booking widget** (FR-EM-004) · Phase 2
As a tenant, I want a "Book a space" button on every page of my existing site so that booking is one click away.
- **Given** I paste the widget script into my site footer, **when** a visitor clicks the button on desktop, **then** the booking flow opens in a modal; **when** they proceed to login or payment, **then** it continues in a full browser tab so OTP and UPI work.
- **Given** my site's domain is not in my allowed-origins list, **when** the widget loads there, **then** it doesn't render and logs a console warning.

## User flows

### Flow 2 · Existing-website integration (booking app only)

The "I already have a website" goal choice is wizard step 1 (FR-TA-006).

```mermaid
flowchart TD
    A[Tenant chooses 'I already have a website'] --> B[Business, location, inventory,<br/>policies, payments]
    B --> C[Branding: logo + colours only<br/>to match existing site]
    C --> D[Preview booking app]
    D --> E{How to integrate?}
    E -- Subdomain link MVP --> F[Add CNAME booking.theirdomain.com<br/>+ TXT verify]
    F --> G[Cert issued, booking.theirdomain.com live]
    G --> H[Copy 'Book now' button HTML<br/>and per-product deep links<br/>into existing site]
    E -- Script widget Phase 2 --> I[Copy one script tag<br/>set allowed origins]
    I --> J[Floating button + inline buttons<br/>on existing site]
    J --> K[Browse in modal, login + payment<br/>open in full tab]
    E -- No domain change --> L[Use acme.booking.scrimpifysoftware.com link]
    H --> M[Customer books on Cowos booking app<br/>'Back to website' link returns them]
    K --> M
    L --> M
```
## Related

- Changes: [C31](../changes/C31-all-urls-on-scrimpifysoftware-com.md)


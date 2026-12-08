# F04 · Publishing and domains

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

Pre-publish checks, publish, versions and rollback, the Cowos address or the tenant's own domain, and the site build service.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Publishing and versions (was 04 §3.3)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-040 | The portal shall hold one working draft per tenant site; edits never affect the live site until published. | M | P1 |
| FR-TA-041 | Publish shall run pre-publish checks, shown as a pass/fail list with Fix links: required fields present, one primary CTA on the first screen (FR-TA-033), badge present, all images have alt text, policies present, at least one bookable or enquirable product, and no sample items (FR-TA-008). Instant Book products without a live Razorpay connection show to customers as "Request" and do not block publish (33A). Tenant state: an Active tenant publishes normally; a Trial tenant publishes to the platform subdomain only (Pricing Rule #7); while the tenant is Suspended, publish and rollback are rejected with "Your site is suspended. Contact SSPL support." and the reason (CEO-A1). Publishing does not depend on the plan: every plan includes every feature (D1, D20, Pricing Rule #12). **Changed v0.7 (00 §C26):** when `manual_verification_required` is off, the pre-publish checks of the first publish also list the business details (legal name, GSTIN or PAN, address, contact) and the automated checks of FR-SA-010a. During the build the owner sees "Building… usually under 2 min"; if the render fails, the owner can retry and the previous version stays live (11A). | M | P1 |
| FR-TA-042 | **Changed v0.7 (00 §C26):** the first publish goes to SSPL approval only when manual verification applies: the flag `manual_verification_required` is on, SSPL requires review for this tenant, or an automated check failed or couldn't run (FR-SA-010). Otherwise it goes live at once (FR-SA-010a) and the Owner sees Live with the link and the share kit. When review applies, the first publish shall go to SSPL approval (FR-SA-010); the tenant sees "In review · typical under 4 working hours · you can keep editing" with the share-preview link, and gets notified on decision. Changes requested shows the reviewer's notes with Fix links. Live shows the link and the share kit. Later publishes go live immediately (11A). | M | P1 |
| FR-TA-043 | Each publish shall create an immutable version with timestamp, publisher, and optional note; version history lists the last 20 versions. | M | P1 |
| FR-TA-044 | Rollback shall make a chosen previous version live within 60 seconds and create a new version entry ("Rolled back to v12"). Inventory and prices are live data and not part of the website version (stated in the UI). | M | P1 |
| FR-TA-045 | The tenant shall be able to compare draft vs live (list of changed sections). | C | P2 |
| FR-TA-046 | Scheduled publish (publish at date/time). | C | P2 |

### Tenant Admin: Domains (was 04 §3.4)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-050 | **Changed v0.7 (00 §C29, §C31).** The domain screen shall offer exactly two choices as radio buttons: **Use a Cowos address** (default), with the website at `<slug>.sites.scrimpifysoftware.com` and the booking app at `<slug>.booking.scrimpifysoftware.com`; or **Use my own domain**, where the Owner enters the website address, for example `www.acmehub.in` (FR-TA-051), and the booking app goes on `booking.` of the same domain (FR-TA-053). The Cowos addresses stay available in both cases and are always shown on the screen. Under "Use my own domain" the screen shows the same "buy a domain from a registrar, then enter it here" line and help link as the wizard (FR-TA-001), with no domain price; Cowos does not sell domains (FR-TA-056). | M | P1 |
| FR-TA-051 | The tenant shall add a custom domain by entering it; the system detects the DNS provider (via NS lookup) and shows provider-specific instructions: two CNAMEs, `www` and `booking`, → `edge.cowos.scrimpifysoftware.com` (a booking-only tenant adds only `booking`); TXT `_cowos-verify` for ownership; apex forwarding instructions. | M | P1 |
| FR-TA-052 | The system shall check DNS every 5 minutes for 72 hours after adding a domain (and on "Check now"), show per-record status (found / wrong value / missing), and on success request an SSL certificate automatically. | M | P1 |
| FR-TA-053 | **Changed v0.7 (00 §C31).** On the tenant's own domain the website is at `www.<domain>` and the booking app at `booking.<domain>`, the same pattern as the Cowos addresses; there is no separate placement choice. The booking app is always a subdomain, never `/book`. A booking-only tenant (FR-TA-006, FR-EM-001) connects only `booking.<domain>`, which serves the booking app at its root (answers 13 OQ62). | M | P1 |
| FR-TA-054 | When a custom domain is live, the platform subdomains shall 301-redirect to it (canonical URL) for SEO: `<slug>.sites…` to `www.<domain>` and `<slug>.booking…` to `booking.<domain>`. | M | P1 |
| FR-TA-055 | The system shall alert the tenant (email + admin banner) if DNS later stops pointing to Cowos or the certificate cannot renew. | M | P1 |
| FR-TA-056 | **Removed v0.7 (00 §C30).** Cowos does not buy or register domains. The tenant buys its domain from any registrar, pays the registrar and enters it under "Use my own domain" (FR-TA-051). | — | — |

### Platform services (was 04 §8)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-PL-010 | Site build service: on publish or rollback, render the site version to static files, upload to S3 under a versioned prefix, atomically switch the tenant's live pointer, invalidate CDN paths. **State check (CEO-A1):** the pointer switch re-reads tenant state in the same transaction; a normal-site render aborts if the tenant is Suspended, and a suspended-page render aborts if it is not. Owner publish and rollback are rejected while Suspended. **Edge sync (R17):** every pointer or state change adds a tenant row to an `edge_sync` outbox in the same transaction as the DB switch. One EdgeSyncWorker drains the outbox, reads each tenant's current DB pointer and state at send time, and writes them to CloudFront KeyValueStore with IfMatch, retrying on 409 and batching tenants. Publish, rollback, domain, state and sign-up jobs never write KVS directly. | M | P1 |
| FR-PL-011 | Data-refresh render when data shown on the website changes (inventory names, prices, hours), without creating a new content version; refreshes run at lower priority than owner publishes. `tenant.data_seq` is incremented in the same transaction as every website-visible data change and every tenant state change (so RT4 suspend and reinstate renders pass the rule); every render records the data_seq it read, and the pointer stores (version_id, data_seq). A data refresh switches the pointer only if version_id is unchanged and its data_seq is higher; otherwise it discards itself and logs (CEO-A3, R18). | S | P1 |
| FR-PL-012 | TenantStateCtaService: on each TenantStateChanged event, enqueue a data-refresh render of the tenant's live site version (rules as FR-PL-011) so pages are correct within about 2 minutes p95. Suspended → suspended page (FR-TW-012); leaving Suspended → normal site; entering Restricted → Book CTAs become "Call / WhatsApp to book"; leaving Restricted → Book restored. Triggers are FR-SA-011 suspend/reinstate (CEO-A1) and the dunning-driven Restricted and Suspended moves (FR-PL-063) (R11, Pricing Rule #8). | M | P1 |
| FR-PL-020 | Domain service: add domain, ownership verification via TXT, DNS polling, certificate issuance and renewal, health checks, removal. | M | P1 |
| FR-PL-090 | Search-engine-friendly redirects and canonical handling across platform and custom domains. | M | P1 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E1 · Tenant sign-up and onboarding -->
**US-1.10 Choose my web address** (FR-TA-001, FR-TA-002, FR-TA-050, FR-MW-010) · Added v0.7 · Approved 2026-12-08
As a new owner, I want to choose my web address before I publish, and be told how to get my own domain, so that I can go live now and add a domain later.
- **Given** I reach the "Your web address" step, **when** it opens, **then** "Use a Cowos address" is selected and shows `acme-hub.sites.scrimpifysoftware.com` and `acme-hub.booking.scrimpifysoftware.com`.
- **Given** I choose "Use my own domain" and don't have one, **when** I read the line under it, **then** it tells me to buy one from a registrar such as GoDaddy, Hostinger or BigRock and come back, links to "How to buy a domain", and shows no price.
- **Given** I skip the step, **when** I publish, **then** my site goes live on the Cowos address and the checklist shows the optional item "Connect your own domain".
- **Given** my own domain is live, **when** I open the dashboard, **then** the "Connect your own domain" item is gone.

<!-- E3 · Publishing, versions and domains -->
**US-3.1 First publish with approval** (FR-TA-041, FR-TA-042, FR-SA-010, FR-SA-010a)
As a tenant owner, I want to publish my site so that customers can find and book me.
- **Given** all pre-publish checks pass and manual verification is on (`manual_verification_required`, C26), **when** I click Publish for the first time, **then** the site status becomes "In review · typical under 4 working hours · you can keep editing", and SSPL's queue receives the request (11A).
- **Given** I'm in Trial, **when** my site is published, **then** it goes live on the platform subdomain only, marked `noindex`, and custom domains stay locked until my tenant is Active; at launch SSPL activates it in Super Admin when I agree a plan (Pricing Rule #7, C27).
- **Given** manual verification is off, **when** I click Publish for the first time, **then** my site goes live without SSPL review if all automated checks pass, or goes to SSPL's queue with the reason if any check fails (US-10.17).
- **Given** my tenant is Suspended, **when** I click Publish, **then** it is rejected with "Your site is suspended. Contact SSPL support." and the reason (CEO-A1).
- **Given** SSPL approves, **when** the approval is recorded, **then** the site is live on `acme-hub.sites.scrimpifysoftware.com` within 2 minutes and I get an email and WhatsApp with the live link.
- **Given** SSPL requests changes, **when** I open the admin, **then** I see the reviewer's notes and can republish after fixing.

<!-- E3 · Publishing, versions and domains -->
**US-3.2 Republish and roll back** (FR-TA-043, FR-TA-044)
As a tenant owner, I want to republish edits and undo a bad change so that my live site is never stuck broken.
- **Given** my site is live at version 7, **when** I edit the hero and publish, **then** version 8 is live within 2 minutes, without approval, and version 7 is in history.
- **Given** version 8 has a mistake, **when** I click "Restore" on version 7, **then** version 7's content is live within 60 seconds and history shows "v9: rolled back to v7".

<!-- E3 · Publishing, versions and domains -->
**US-3.3 Connect my own domain** (FR-TA-051, FR-TA-052, FR-TA-053, FR-TA-054)
As a tenant owner with a GoDaddy domain, I want step-by-step DNS instructions so that my site runs on `www.acmehub.in` with SSL.
- **Given** I choose "Use my own domain" and enter `www.acmehub.in`, **when** the system detects GoDaddy nameservers, **then** I see GoDaddy-specific steps with exact record names and values to copy: CNAMEs for `www` and `booking` to `edge.cowos.scrimpifysoftware.com`, and apex forwarding to `www`.
- **Given** I've added the records, **when** DNS check runs, **then** each record shows "Found" or "Wrong value: expected X, found Y", and once all pass, SSL is issued and the domain shows "Live" within 30 minutes of verification.
- **Given** my custom domain is live, **when** someone visits `acme-hub.sites.scrimpifysoftware.com`, **then** they get a 301 redirect to `https://www.acmehub.in` with the same path, and `acme-hub.booking.scrimpifysoftware.com` redirects to `https://booking.acmehub.in`.
- **Given** I open the domain screen, **when** I look at the choices, **then** I see exactly two radio buttons, "Use a Cowos address" (`acme-hub.sites.scrimpifysoftware.com` and `acme-hub.booking.scrimpifysoftware.com`) and "Use my own domain", and with my own domain live my booking app is at `https://booking.acmehub.in` (v0.7, C29, C31).
- **Given** DNS verification hasn't succeeded within 72 hours, **when** the window ends, **then** I get an email with troubleshooting tips and a "Check again" button, and the platform subdomain stays live.

<!-- E3 · Publishing, versions and domains -->
**US-3.6 Be warned when my domain breaks** (FR-TA-055, FR-PL-020) · **Draft, not approved**
As an owner, I want to know if my domain stops working so that I can fix it before I lose bookings.
- **Given** my DNS no longer points to Cowos, **when** the daily check runs, **then** I get an email and an admin banner saying what is wrong, and my Cowos addresses (`<slug>.sites…` and `<slug>.booking…`) keep working.
- **Given** I remove a domain, **when** removal finishes, **then** it no longer serves my site and its certificate is released.

## User flows

### Flow 1b · Pre-publish checks → review → publish

```mermaid
flowchart TD
    O[Live preview<br/>desktop / tablet / mobile<br/>test-mode payments] --> P[Pre-publish checks<br/>pass/fail list]
    P -- Fail --> Q[Fix links] --> O
    P -- Pass --> ST{Tenant state}
    ST -- Suspended --> SX[Your site is suspended.<br/>Contact SSPL support.]
    ST -- Trial, platform subdomain only, noindex --> S
    ST -- Active --> R{Domain choice}
    R -- Platform subdomain --> S{First publish?}
    R -- Own domain --> V[DNS instructions per registrar<br/>TXT verify + CNAMEs<br/>MFA inline if not done]
    V --> W[DNS poll every 5 min<br/>up to 72h]
    W -- Verified --> X[Certificate issued automatically]
    X --> S
    S -- Yes --> MV{manual_verification_required on,<br/>or manual review set for this tenant?}
    MV -- Yes --> Y[In review · typical under 4 working hours<br/>you can keep editing<br/>auto KYC checks + manual review]
    MV -- No --> AC{Business details complete and<br/>automated checks pass?<br/>GSTIN or PAN, phone, email, content scan}
    AC -- All pass --> Z
    AC -- A check fails or can't run --> Y
    Y -- Changes requested --> Q
    Y -- Approved --> Z
    S -- No --> Z[Building… usually under 2 min<br/>render to S3, switch live pointer<br/>with state check, edge_sync outbox]
    Z -- Render failed --> ZF[Retry; previous version stays live]
    Z --> AA[Live. Notify owner by email + WhatsApp<br/>share kit: links, QR poster, GBP tips]
```

Key rules (publish):
- Domain verification runs in the background. The tenant can publish on the platform subdomain while waiting.
- Manual verification (C26, FR-SA-010, FR-SA-010a, FR-SA-041a). With the flag **on** (the pack's assumption at launch, 13 OQ57), every first publish goes to SSPL's review queue. With it **off**, a tenant whose business details are complete (legal name, GSTIN or PAN, address, contact) and whose automated checks all pass goes live at once with no SSPL step. A check that fails or can't run (for example the GSTIN service is down) sends the tenant to the queue with the reason, whatever the flag says. SSPL can require manual review for one tenant [proposed], and can unpublish or suspend any live tenant (FR-SA-011). Turning the flag on or off is audited and doesn't move tenants already in the queue [proposed]. D12 applies whenever review happens: only the first publish is reviewed.
- Razorpay KYC pending doesn't block either branch: the tenant goes live with online payment off until KYC completes (33A).
- The live-pointer switch re-reads tenant state in the same transaction, so a publish that finishes after a suspension never puts the normal site back (CEO-A1). The edge learns of the switch only through the edge_sync outbox (R17).
## Related

- Changes: [C26](../changes/C26-sspl-s-manual-verification-of-a-new.md), [C27](../changes/C27-leads-plans-and-billing-in-tenant-admin.md), [C29](../changes/C29-domains-two-choices-in-tenant-admin-and.md), [C30](../changes/C30-dedicated-hosting-for-a-tenant-that-asks.md), [C31](../changes/C31-all-urls-on-scrimpifysoftware-com.md)

# 08 · High-Level Architecture

> Cowos requirements pack · v0.7 draft · Stack: ASP.NET Core (.NET 10 LTS), React + TypeScript, PostgreSQL, AWS (ap-south-1 Mumbai primary)

## 1. Architecture principles

1. **Shared platform, isolated data.** One deployment serves all tenants (pool model): one app server plus a managed PostgreSQL database, with tenant websites on S3 + CloudFront (D2, Rule #11). Isolation by `tenant_id` + Row-Level Security. Dedicated cells later (P3) for tenants who need them.
2. **Static where possible.** Tenant websites are rendered at publish time and served from the CDN. No compute per page view.
3. **Modular monolith first.** One .NET API and one worker, split into modules with enforced boundaries. Extract services only when a module has a scaling or team reason.
4. **Money paths are boring and idempotent.** Every payment-affecting operation has an idempotency key, a state machine, and a reconciliation job.
5. **Tenant context is never trusted from the client.** It comes from the host (verified at the edge) or a signed token.

## 2. System context

```mermaid
flowchart LR
    subgraph Users
        V[Website visitor /<br/>Customer]
        T[Tenant owner / staff]
        S[SSPL staff]
    end

    subgraph Edge[AWS edge]
        CF1[CloudFront: tenant hosts<br/>*.sites + *.booking.scrimpifysoftware.com<br/>+ custom domains<br/>WAF + CloudFront Functions + KeyValueStore]
        CF2[CloudFront: cowos.scrimpifysoftware.com marketing<br/>+ admin., api., hooks.cowos.scrimpifysoftware.com]
        CF3[CloudFront: ops.cowos.scrimpifysoftware.com<br/>IP allowlist]
    end

    subgraph Static[S3 static origins]
        S3S[sites bucket<br/>tenants/id/v/n/...]
        S3A[app bundles<br/>booking app, admin SPAs, marketing]
        S3M[media bucket<br/>images, variants]
    end

    subgraph VPC[VPC ap-south-1, 3 AZs]
        ALB[ALB]
        subgraph APP[App server: one EC2 instance]
            API[Cowos API<br/>ASP.NET Core]
            WRK[Worker<br/>.NET, Hangfire jobs]
            RND[Site Renderer<br/>Node + React SSR]
            SEQ[(Seq<br/>application logs, 30 days)]
        end
        DB[(RDS PostgreSQL<br/>Multi-AZ, backups + PITR)]
        RED[(ElastiCache Valkey/Redis<br/>cache, rate limits)]
    end

    subgraph External
        RZ[Razorpay<br/>tenant accounts + SSPL account]
        MSG["SMS CPaaS (DLT)<br/>WhatsApp BSP / Cloud API"]
        SES[Amazon SES]
        GM[Google Maps Platform]
        GST[GST verification API]
    end

    V --> CF1
    T --> CF2
    S --> CF3
    CF1 --> S3S & S3A & S3M
    CF1 -->|"/api/*"| ALB
    CF2 --> S3A
    CF2 -->|"/api/*"| ALB
    CF3 --> S3A
    CF3 -->|"/api/*"| ALB
    ALB --> API
    API --> DB & RED
    WRK --> DB & RED
    WRK --> RND
    RND --> S3S
    API & WRK & RND -- logs --> SEQ
    API --> RZ
    RZ -- "webhooks (hooks.cowos…)" --> CF2
    WRK --> MSG & SES
    API --> GM & GST
```

## 3. Deployable units

| Unit | Tech | Hosting | Notes |
|------|------|---------|-------|
| Marketing site (`cowos.scrimpifysoftware.com`) | React + TS, pre-rendered (Vite SSG or Next.js static export) | S3 + CloudFront | Rebuilt on content change; CMS optional (MDX files in repo for v1) |
| Tenant Admin SPA (`admin.cowos.scrimpifysoftware.com`, 00 §C31) | React + TS, Vite, TanStack Query, React Router, component library (e.g. shadcn/ui on Radix for accessibility) | S3 + CloudFront | Talks to API via BFF endpoints under `/api` (same origin) |
| Super Admin SPA (`ops.cowos.scrimpifysoftware.com`) | Same stack, separate build | S3 + CloudFront with IP allowlist / AWS Verified Access | Separate build so admin code never ships to tenants |
| Booking App (`<slug>.booking.scrimpifysoftware.com` or `booking.<domain>`, 00 §C31) | React + TS, Vite, one build for all tenants and every theme | S3 + CloudFront (tenant distribution) | Reads tenant config at boot; the tenant's branding (colour roles including background, logo, font pair) via CSS variables; no per-theme code (§9, 00 §C22) |
| Tenant websites | Static HTML/CSS (+ small JS) per tenant version | S3 + CloudFront (tenant distribution) | Produced by the Site Renderer |
| Cowos API | ASP.NET Core 10 Web API, EF Core 10, Npgsql | App server (one EC2 instance, container), behind ALB (Rule #11) | Modular monolith. Serves the API and BFF for the admin portals and the booking app; their static bundles stay on S3 + CloudFront |
| Worker | .NET 10 Worker + Hangfire (PostgreSQL storage) | Same app server, one process (container) | Background and scheduled jobs, including the single EdgeSyncWorker consumer (§6, R17) and the metering and rating jobs (§4.1) |
| Site Renderer | Node.js 22 LTS + React `renderToString`, shares theme packages with admin preview | Same app server, container fed by the job queue, with a concurrency limit | Only Node service; stateless |
| Database | PostgreSQL 17 on RDS, Multi-AZ, gp3, automated backups and point-in-time recovery | RDS (managed) | `btree_gist`, `pg_trgm`, `citext` extensions |
| Log server | Seq (Datalust), self-hosted | Same app server (container), events on its disk | Searchable application logs for 30 days (D17, NFR-OBS-01, NFR-OBS-07). Not public: opened through an AWS Systems Manager port forward. The free licence covers one user; more users need a subscription |
| Cache | ElastiCache (Valkey) | Single small node in v1 | Rate limiting, host→tenant cache, OTP throttles |

## 4. Backend modules (modular monolith)

| Module | Owns | Key collaborators |
|--------|------|-------------------|
| `Identity` | Tenant users, customers (per tenant), OTP, MFA, tokens, roles | All |
| `Tenancy` | Tenants, the full tenant state machine from launch (Trial at sign-up, Active when a plan is agreed, set by SSPL in Super Admin at launch and by the Owner from Phase 2, PastDue, Restricted, Suspended per BRD §7.3; Pricing Rules #7, #8, D22), one `TenantStateChanged` event per state change, `data_seq`, tenant catalog (cell mapping). Reads feature flags and settings through PlatformAdmin's public interface (§4.2). No plan limits (D1, R18) | PlatformBilling, Sites, PlatformAdmin |
| `Sites` | Themes, site drafts, versions, pages, media references, publish pipeline, live pointer `(version_id, data_seq)` and its switch rules, TenantStateCtaService, `edge_sync` outbox and EdgeSyncWorker (§6, §8) | Renderer, Domains, Tenancy |
| `Domains` | Hostnames, verification, certificate status; adds an `edge_sync` row on every routing change (no direct KVS writes, R17) | Sites, Tenancy |
| `Inventory` | Locations, products, units, pricing, add-ons, availability rules, holidays, tours, seat maps (draft and live layout on SeatMap, publish history in AuditEvent; seats and blocks are ProductUnits, Pricing Rule #13) | Booking |
| `Booking` | Availability engine (per seat when a hot desk product has Seat choice on), holds with picked or auto-assigned seats, bookings, requests, check-in, reschedule, seat moves, cancellation | Inventory, Payments, Invoicing |
| `Payments` | Gateway connections, orders, payments, refunds, webhooks, reconciliation | Booking, Invoicing |
| `Invoicing` | Invoice series, invoices, credit notes, PDF generation, GST calculation | Payments, Booking |
| `Crm` | Customers, companies, Enquiries at launch (read-only list, sent to the Owner by email and WhatsApp [proposed]), leads and tours (Phase 2, D22), notes, consent records, DPDP requests | Booking, Notifications |
| `Memberships` (P2) | Plans, memberships, credit ledgers, renewals | Booking, Invoicing |
| `Promotions` | Coupons, redemptions, codes limited to named customers (checked against the signed-in customer, FR-TA-150a) | Booking, Crm (customer ids through Contracts) |
| `Notifications` | Templates, dispatch, delivery tracking, provider cost per message; calls PlatformBilling for the atomic count-and-debit before each send (R4, Pricing Rule #6) | All (via events), PlatformBilling |
| `PlatformBilling` | Metering: daily usage per tenant per meter from the CloudFront log job, the API request counter and the storage snapshot; notification counts at send time (Pricing Rule #3). Rating: the rating job on the 1st applies the telescopic slabs of the rate card version in force to last month's server usage and writes the server invoice with GST (Pricing Rules #4, #5). Invoicing and collection: BillingProfile, ServerInvoice, payment links, UPI Autopay / e-mandate, dunning (BRD §7.3, Pricing Rule #8). Message counts: slab-priced, counted in one atomic step and billed as invoice lines in arrears; no wallet at launch (R4, Pricing Rule #6, D27). Daily month-to-date estimate, shown in Super Admin at launch and on the Owner's Billing page from Phase 2 (D1, D22). SSPL billing operations at launch: plan choice and switch, activation, payment method record, offer codes (no wallet top-ups at launch), called from Super Admin (FR-SA-060) through the same services the Phase 2 Owner screens will use | Tenancy, Notifications, PlatformAdmin (rate card, plans, settings) |
| `PlatformAdmin` | Super Admin actions: Demo requests (CEO-A2), tenant scorecard query over all live tenants (CEO-A4, R20), rate card (versions, the plan catalogue and slabs per meter, published by Super Admin; read by PlatformBilling through a public interface, Pricing Rule #4, FR-SA-020a), platform settings and commercial settings (FR-SA-041, FR-SA-042), feature flags with per-tenant overrides (FR-SA-041a) (§4.2), SSPL cost view (CUR 2.0 and messaging-provider cost next to billed revenue per month, Pricing Rule #10). Create pilot and the pre-handover setup grant: Removed in v0.3 (pilot programme removed) | Tenancy, Identity, Booking (read model), PlatformBilling (revenue read model), Audit |
| `Audit` | Audit events, support grants (tenant-approved) | All |
| `Reporting` | Read models, exports | All (read-only) |

Rules: modules talk through public interfaces (in-process) or domain events via the transactional outbox. No module reads another module's tables directly. Enforced with architecture tests in CI (NetArchTest).

### 4.1 Metering pipeline

SSPL bills each tenant by its plan from the plan catalogue (Pricing Rule #12, D20): a flat fee on a Fixed fee plan (messages above the allowance as invoice lines at slab prices, D27), or metered consumption priced in telescopic slabs on a Usage plan, both from the rate card version in force (D1, Pricing Rules #3 to #7, #12). Usage is counted for every tenant, so Usage plan owners see the daily detail behind an invoice (NFR-MTR-01) and SSPL sees each Fixed tenant's real cost.

```mermaid
flowchart LR
    subgraph Inputs
        CFL[CloudFront standard logs<br/>tenant distribution → S3]
        SNAP[Daily storage snapshot<br/>tenant media and files]
        SEND[Notification send<br/>count + debit, atomic]
    end
    CFL --> J1[Daily log metering job<br/>host → tenant, drop WAF-blocked<br/>and SSPL monitoring; count 2xx/304<br/>page views and /api/* calls]
    J1 --> UD[(UsageDaily<br/>tenant, meter, date)]
    SNAP --> UD
    SEND --> MMC[(MonthlyMeterCount<br/>tenant, channel, month)]
    SEND --> WT[(MessageCount, billed as invoice lines)]
    SEND -->|daily roll-up| UD
    UD --> EST[Daily month-to-date estimate<br/>Super Admin; billing page P2]
    UD --> RJ[Rating job, 1st of month IST<br/>rate card version in force,<br/>telescopic slabs]
    RC[(Rate card version<br/>+ slabs per meter)] --> RJ
    RC --> SEND
    RJ --> INV[ServerInvoice + lines<br/>slab breakdown, GST, due in 10 days]
    INV --> PL[Razorpay payment link /<br/>UPI Autopay, e-mandate]
```

- **Request units (Pricing Rule #3, C2-A1):** 1 unit = 1,000 page views and API calls. Both come from CloudFront standard logs for the tenant's website and booking-app hosts: page views are HTML document requests (images, CSS, JS, fonts and other static files do not count) and API calls are `/api/*` requests (R22). Only 2xx and 304 responses count (R21). Tenant Admin, Super Admin and support traffic is not metered, and there is no in-process API counter, so an app server restart loses nothing. Website and booking-app page views are counted from CloudFront standard logs, which the tenant distribution writes to S3; a daily job maps each request's host to its tenant (Domain table) and counts it. API requests are counted by API middleware per resolved tenant (host or token claim), held in memory and flushed to the database in batches. A request is counted once: the log job skips `/api/*` paths, which the middleware counts (NFR-MTR-04). Requests blocked by WAF and SSPL's own health checks, synthetic checks and monitoring are not counted (NFR-MTR-03).
- **Storage units (Pricing Rule #3):** 1 unit = 1 GB-month. A daily snapshot records each tenant's stored media and files; the month's units are the average of the daily snapshots.
- **Notification units (Pricing Rules #3, #6):** 1 unit = 1 message, metered separately for OTP SMS, other SMS, WhatsApp and email. Counted at send time in one atomic step (§11, R4) and billed as invoice lines in arrears (D27). A WhatsApp message followed by its SMS fallback counts once on each meter.
- **Rate card (Pricing Rule #4):** Super Admin publishes rate card versions, each effective from the 1st of a month, with the plans of the catalogue and their terms (FR-SA-020a) and a slab table per meter (a slab price may be ₹0). Ratings (server and message lines) always use the version in force when the usage happened. Slab counts reset at the start of each calendar month in IST.
- **Rating (Pricing Rule #5):** on the 1st, after the metering jobs for the last day of the month have finished, the rating job takes each tenant's server usage for the previous month, applies the slabs of the version in force, and writes one ServerInvoice per tenant with one line per server meter (units and slab breakdown) on a Usage plan, or one plan line with the plan's fee in that version on a Fixed fee plan, plus GST, due after the invoice due period setting (10 days by default, FR-SA-042), with a Razorpay payment link or a UPI Autopay / e-mandate debit (₹5,000 maximum, RBI pre-debit notice). The invoice records the rate card version used, so it can be reproduced from the usage records (NFR-MTR-02). Usage in Trial is not rated (Pricing Rule #7). Unpaid invoices follow dunning (BRD §7.3, Pricing Rule #8).
- **Estimate (Pricing Rule #5):** once a day after metering, the month-to-date units, slab breakdown and estimate are recomputed at the version in force (shown in Super Admin at launch and on the Owner's Billing page from Phase 2, D22).
- **SSPL cost view (Pricing Rule #10):** CUR 2.0 from the production account is loaded only for the Super Admin cost view (actual AWS and messaging-provider cost next to billed revenue per month). It is never an input to a tenant bill.
- Metering runs for every tenant whatever the `usage_plan_enabled` flag says, because it feeds the cost view and the usage alerts (00 §C23).

### 4.2 Plans, feature flags and settings (D20, D23)

Commercial values are data, read at run time. No plan, price, trial length, billing period, wallet limit or offer is hard-coded, so a commercial change needs no code change and no deploy (NFR-CFG-01).

- **Plan catalogue (FR-SA-020a):** plans are rows in the rate card version (09 §3.11A). PlatformBilling reads the tenant's plan for a month from TenantPlanPeriod and the plan's terms from the version in force through PlatformAdmin's public interface. The pricing page rebuild and sign-up read only Public, Active plans.
- **Feature flags (FR-SA-041a, FR-PL-061):** each flag has a platform-wide value and, where the flag allows one, a per-tenant override set by SSPL. One evaluator in PlatformAdmin resolves a flag for the current tenant (override first, then the platform value) on the server; clients get the result, never the rule. Changing a flag is audited. Launch flags: `usage_plan_enabled` (no tenant override: off hides Usage plans from the pricing page and from plan assignment, and the assign call refuses them) and `manual_verification_required` (override: SSPL can require manual review for one tenant [proposed]).
- **Settings (FR-SA-042):** trial length, TrialEnded reminder days, the Suspend day, the invoice due period, dunning stage days, the trial booking count, trial days, grace days, `trial_message_cap_per_day` and the heavy-sender alert threshold are PlatformSetting rows (the wallet floor and minimum top-up wait for OQ67, D27) with today's numbers as defaults. A running trial and an issued invoice keep the values they started with: the sign-up stamps the trial dates on the tenant and the rating job stamps the due date on the invoice, so a later change never alters them [proposed]. A per-tenant override of a trial value follows the eng review 8 rule: lowering a limit below what the tenant has used ends the trial at once, raising it during TrialEnded returns the tenant to Trial, and the edit shows a confirm screen and is audit-logged (D26).
- Plans, settings and flags are platform data in the platform schema, outside tenant RLS, edited only by Super Admin (§5.2).

## 5. Multi-tenancy strategy

### 5.1 Options compared

| | Shared schema + `tenant_id` + RLS | Schema per tenant | Database per tenant |
|---|---|---|---|
| Isolation | Logical (two layers: app filter + RLS) | Stronger logical boundary | Strong |
| Migrations | One migration, one schema | Run N times; drift and partial-failure handling at 1,000+ schemas | Run N times across N databases |
| Connection pooling | One pool | `search_path` per request complicates pooling; catalog bloat at thousands of schemas | Pool per DB; RDS cost per DB if separate instances |
| Cross-tenant analytics (platform metrics) | Simple SQL | UNION across schemas | ETL required |
| Per-tenant restore | Harder (selective restore runbook) | Easier (dump one schema) | Easiest |
| Cost | Lowest | Low | Highest |
| Fit for 1,500 small tenants | Best | Workable but operationally heavy | Poor (except for a few large tenants) |

### 5.2 Recommendation

**Shared schema with `tenant_id` on every tenant-owned table, enforced by PostgreSQL Row-Level Security and EF Core global query filters.** Large tenants who need it later get a **dedicated cell** (their own database with the same schema), selected through the tenant catalog. **v0.7 (00 §C30, D24):** from Phase 2 a tenant that asks gets a dedicated cell with its own app server (API, worker and renderer containers) and its own PostgreSQL database, deployed by the same pipeline and release as the shared platform, with its AWS resources tagged with the tenant for the cost view; it is charged as a monthly add-on (FR-SA-020b, FR-SA-054). That gives the hybrid model from 00 §C2 without a second code path.

Implementation sketch:

```sql
-- Every tenant table
ALTER TABLE booking ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON booking
  USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
-- missing setting → NULL → zero rows (fail closed, no error)
```

```csharp
// Every DB unit of work (API request, job step) runs in an explicit transaction
// opened by middleware / an interceptor. Its first statement is:
// SELECT set_config('app.tenant_id', @tenantId, true);  -- 'true' = local to the transaction
// The setting ends with commit or rollback. Session-level SET is banned.
// EF Core global query filter: modelBuilder.Entity<Booking>().HasQueryFilter(b => b.TenantId == _tenant.Id);
```

- Tenant context (R3): every API request and job step runs in one explicit transaction that sets the tenant first. Jobs commit per tenant. No code path sets the tenant at session level, because a session setting through RDS Proxy pins the connection and can leak to the next borrower. CI runs a pooled-connection leak test through RDS Proxy that alternates tenants on reused connections, and an architecture test that bans session-level `SET` (NFR-MT-09).
- App DB role: `cowos_app` with `NOBYPASSRLS`. Platform-wide admin queries (Super Admin lists) go through a separate, narrow `cowos_platform` role used only by the platform module, on views that expose non-personal fields. Platform tables that hold no tenant data (for example demo requests, the rate card and plan catalogue, platform settings, feature flags and the cost view) sit in the platform schema outside tenant RLS, readable only by the Super Admin role (CEO-A2).
- Sweeper role (R8): cross-tenant sweeps (hold expiry, reminders, no-show) use a `cowos_sweeper` role whose read-only RLS policies expose only `(id, tenant_id)` of rows matching each sweep predicate. The sweep partial indexes serve these queries (09 §4, R7). The worker then handles each returned row in its own per-tenant transaction as above. The role cannot read other columns or write; an isolation test proves it.
- Primary keys: UUIDv7 (time-ordered, avoids hot index pages, safe to expose). Every tenant table indexes `(tenant_id, …)` first.
- Composite foreign keys including `tenant_id` where practical, so a row can't reference another tenant's row even by bug.

## 6. Tenant resolution by hostname

```mermaid
sequenceDiagram
    participant B as Browser
    participant CF as CloudFront (tenant distribution)
    participant FN as CloudFront Function + KeyValueStore
    participant S3 as S3 sites bucket
    participant API as Cowos API

    B->>CF: GET https://www.acmehub.in/spaces
    CF->>FN: viewer-request
    FN->>FN: KVS lookup host → {tenantId, liveVersion, state, kind: website or booking}
    alt Unknown host
        FN-->>B: 404 "Site not found" page
    else Suspended
        FN->>FN: rewrite to /tenants/{id}/suspended/index.html
    else /api/*
        FN->>FN: set header X-Cowos-Host = original host
    else Website host, /book or /book/*
        FN-->>B: 301 to the same path on the tenant's booking host
    else Website host
        FN->>FN: rewrite URI to /tenants/{id}/v/{n}/spaces/index.html
    else Booking host
        FN->>FN: rewrite to booking app index.html (shared bundle)
    end
    CF->>S3: fetch rewritten object (OAC, private bucket)
    S3-->>B: HTML (cached at edge)
    B->>CF: GET /api/v1/public/site-config
    CF->>API: forward with X-Cowos-Host + secret origin header
    API->>API: verify origin secret, resolve host → tenant (Valkey cache, DB fallback)
    API-->>B: tenant config (theme tokens, products, policies)
```

- The edge routing table (host → tenant, version, state, and whether the host is a website host or a booking host) lives in **CloudFront KeyValueStore**. The database is the source of truth; KVS is a copy that is updated only by the **EdgeSyncWorker** (R17):
  1. Every change to a tenant's live pointer, state or hostnames (publish, rollback, data refresh, any tenant state change, domain change, tenant creation at sign-up) adds a tenant row to the `edge_sync` outbox in the same transaction as the DB change.
  2. One EdgeSyncWorker drains the outbox continuously. For each tenant it reads the **current** DB pointer and state at send time (not the value the job wrote) and writes them to KVS with `UpdateKeys`, passing the store's current ETag in `IfMatch`. On 409 it re-reads the ETag and retries. It batches many tenants into one `UpdateKeys` call.
  3. No other job writes KVS directly. Because the worker always copies current DB values, KVS ends equal to the DB whatever order jobs commit or retry in.
  4. If the worker is down, the outbox grows and the edge keeps its last value; an alert fires when the oldest unsent row is older than 2 minutes. On restart the worker resends current values.
  Updates propagate in seconds. Tests: KVS writes forced into the reverse of the DB commit order end with KVS equal to DB; a worker restart mid-batch resends current values.
- **Rollback path:** rollback (FR-TA-044) switches the DB live pointer to an existing S3 prefix and adds an `edge_sync` row in the same transaction; the EdgeSyncWorker writes it to KVS. No rebuild; live within 60 seconds.
- **Suspended:** the KVS state routes the host to the suspended page, rendered in the tenant's theme by TenantStateCtaService (10A, CEO-A1, §8).
- The API trusts `X-Cowos-Host` only when the request carries the CloudFront-only origin secret header (rotated) or comes through a CloudFront VPC origin. Direct ALB access is blocked by security group (CloudFront managed prefix list).
- Same-origin `/api` on every tenant host and on the admin hosts: no CORS, host-only `__Host-` cookies per host, simpler CSP (00 §C31).
- **Public API host (`api.cowos.scrimpifysoftware.com`, 00 §C31):** for mobile apps and partners, at `/v1/…`. CloudFront forwards it to the same app server. It carries no cookies and accepts only bearer tokens; the tenant is read from a token claim, never from the host. How requests on `api.` are metered is open (13 OQ66): request metering reads CloudFront logs by host (§4.1, R22), and the `api.` host maps to no tenant. There is no `api.` traffic until mobile apps or partners use it.
- **Webhook host (`hooks.cowos.scrimpifysoftware.com/<provider>`):** Razorpay, SES, SMS and WhatsApp webhooks arrive here and are checked by the provider's signature.
- **Dedicated cells (Phase 2, D24):** the edge routes a tenant's website and booking hosts to its cell's origin; `api.` and `hooks.` route by the tenant in the token or payload, using the tenant catalog.

## 7. Custom domains and SSL automation

### 7.1 Options

| Option | How | Pros | Cons |
|--------|-----|------|------|
| **A. CloudFront SaaS Manager (multi-tenant distribution)** | One multi-tenant distribution template; each tenant domain is a "distribution tenant" with a CloudFront-managed ACM certificate validated once the tenant's CNAME points at the distribution | AWS-native, managed certificate issuance and renewal, scales to many domains, shares one config | Newer service (launched 2025): support for CloudFront Functions and KeyValueStore on distribution tenants is unconfirmed; the sprint-0 spike decides it (exit criteria below) |
| B. One CloudFront distribution + ACM cert per tenant | Terraform/API creates a distribution per custom domain | Well-understood | Distribution and certificate quotas need raising; slow propagation; config drift across hundreds of distributions |
| C. Self-managed TLS edge | Caddy (on-demand TLS with Let's Encrypt) or Envoy + cert-manager behind an NLB with static IPs | Full control; static IPs make apex A records possible | You operate a TLS edge (patching, scaling, rate limits from Let's Encrypt, DDoS), lose CloudFront caching unless chained |

**Recommendation:** Option A, subject to a 3-day time-boxed sprint-0 spike (R5). The spike passes only if it proves all four:
1. A viewer-request CloudFront Function reading KeyValueStore works on distribution tenants.
2. Managed certificates issue within 30 minutes of the CNAME pointing at the distribution.
3. Quotas fit 1,500 hosts (tenants per distribution, KVS size).
4. Cost per tenant is recorded.

If any criterion fails, fall back to Option C (Caddy on-demand TLS edge). Decision D15 stays Proposed until the spike passes.

**Certificates, DNS and the Public Suffix List (00 §C31, D25):**

| Certificate | Covers |
|---|---|
| Prod SSPL apps | `cowos.scrimpifysoftware.com`, `*.cowos.scrimpifysoftware.com` |
| Prod tenant sites | `*.sites.scrimpifysoftware.com` |
| Prod tenant booking | `*.booking.scrimpifysoftware.com` |
| Test SSPL apps | the `test.*.cowos…` names listed explicitly |
| Test tenant hosts | One managed certificate per test tenant host (`test.<slug>.sites…`, `test.<slug>.booking…`), issued by the same automation as custom domains (§7.2, D15) |
| Custom domains | Per domain (§7.2) |

- The company zone `scrimpifysoftware.com` delegates three subzones to Route 53 in the prod AWS account: `cowos.`, `sites.` and `booking.`. The company site, `www.` and the company MX records are not changed.
- Prod uses wildcard records (`*.sites`, `*.booking`) pointing at the tenant CloudFront distribution. Test tenant hosts sit inside the prod zones, so they need explicit records; otherwise the wildcard would send them to prod.
- The test account gets an IAM role that may change only record names matching `test.*` in those zones.
- `sites.scrimpifysoftware.com` and `booking.scrimpifysoftware.com` are submitted to the Public Suffix List, so each tenant host is its own site and cannot set cookies on `.scrimpifysoftware.com` or `.cowos.scrimpifysoftware.com`. Inclusion takes weeks and needs `_psl` TXT records, so it starts in Sprint 0. Until it takes effect, `__Host-` cookies and the CSRF and Origin checks protect sessions (NFR-SEC-07).
- Nothing tenant-supplied is served from a `cowos.` host. Tenant media is served from `/media/*` on the tenant's own hosts.

### 7.2 Domain lifecycle

1. Tenant chooses "Use my own domain" and enters `www.acmehub.in`; the booking app goes on `booking.acmehub.in`. A booking-only tenant connects only `booking.acmehub.in`, which serves the booking app at its root (00 §C31).
2. System creates a `Domain` row (status `PendingDns`) with a random TXT token; detects DNS provider by NS lookup; shows provider-specific instructions:
   - `CNAME www → edge.cowos.scrimpifysoftware.com` (not for a booking-only tenant)
   - `CNAME booking → edge.cowos.scrimpifysoftware.com`
   - `TXT _cowos-verify.acmehub.in → cowos-verify=<token>`
   - Apex: forwarding `acmehub.in → https://www.acmehub.in` at the registrar (guides for GoDaddy, Hostinger, BigRock, Namecheap, Cloudflare, Route 53; Cloudflare/Route 53 users can use CNAME flattening/ALIAS directly)
3. Worker polls DNS every 5 minutes (public resolvers, not cached) for up to 72 hours; on success → `Verified`.
4. Create distribution tenant / attach domain; request managed certificate → `CertPending` → `Active`.
5. Edge routing change recorded as an `edge_sync` row and written to KVS by the EdgeSyncWorker (§6); the Cowos addresses (`<slug>.sites…`, `<slug>.booking…`) switch to 301 → custom domain and stay shown in Tenant Admin.
6. Daily health check: DNS still points to Cowos, cert valid > 14 days. On failure → `Degraded`, tenant alerted, the Cowos addresses keep serving.
7. Removal: tenant removes or account deleted → routing removed, certificate released.

Guard rails: block domains already attached to another tenant (unless TXT proves ownership again), block well-known brands/phishing patterns, any limit on custom domains is the same for every tenant (no plans, D1); whether a limit remains, and its number, is open.

## 8. Website rendering and publish pipeline

```mermaid
flowchart LR
    A[Admin builder<br/>edits SiteDraft JSON] --> B[Live preview<br/>same theme components<br/>rendered client-side in iframe]
    A --> C[Publish clicked]
    C --> D[API: validate + snapshot<br/>SiteVersion n immutable JSON]
    D --> E[Outbox: SiteVersionCreated]
    E --> F[Worker enqueues render job]
    F --> G[Site Renderer Node<br/>theme pkg vX + content + live inventory<br/>records data_seq read]
    G --> H[S3: tenants/id/v/n/*<br/>HTML, CSS, sitemap, robots]
    H --> I[DB: switch live pointer<br/>re-read tenant state; data_seq rule<br/>+ edge_sync row, same transaction]
    I --> L[EdgeSyncWorker<br/>current DB pointer + state → KVS]
    L --> J[CloudFront invalidation<br/>/tenants/id/* paths changed]
    J --> K[Notify tenant: live]
```

- **Themes** are versioned React modules in the monorepo, one folder per structural theme (`packages/themes/src/themes/loft`, `.../metro`, ...). Each exports a manifest (key, name, business case, version, supported sections with order rules and defaults, hero kind, density, primary action, suggested font pairs), its section components and CSS that reads only the branding tokens (FR-TA-020a). The registry (`packages/themes/src/registry.ts`) lists them. The builder, admin preview and renderer find themes only through the registry, so adding a theme is one folder plus one registry line, and touches no app, API endpoint or table. A shared contract test runs on every registered theme. The same theme code powers the admin preview (client-side) and the renderer (server-side), so preview equals production. Five themes ship at launch: Loft, Metro, Courtyard, Campus and Suite (00 §C22, 13 D18), each passing Lighthouse, axe and the screen reader pass before release. Themes export nothing for the booking app.
- **Content model** is theme-independent (sections keyed by type), so switching themes keeps content.
- **Live pointer:** the tenant's live pointer in the DB stores `(version_id, data_seq)`. It is the one value every render shares, and it changes only in the pointer switch step. The invariant: after every render job finishes, the pointer shows the newest owner-chosen version (publish or rollback) in the page variant that matches the tenant's current state.
- **State check at the switch (CEO-A1):** the switch re-reads tenant state in the same transaction. A normal-site render aborts if the tenant is Suspended; a suspended-page render aborts if it is not. An aborted render ends and logs tenant, state and version at info level. Owner publish is blocked while Suspended: the API returns 409 with "Your site is suspended. Contact SSPL support." and the reason.
- **First publish and verification (D23, FR-SA-010, FR-SA-010a):** on a tenant's first publish the API evaluates `manual_verification_required` for the tenant (§4.2). The publish goes to SSPL's review queue if the flag is on, if SSPL set a manual-review override for the tenant [proposed], or if any automated check (GSTIN or PAN verification, phone and email verified, content scan) failed or couldn't run; the queue entry records the reason. Otherwise, once all business details are in and every check has passed, the publish goes straight to render and the pointer switch, with no SSPL step. Razorpay KYC is not one of these checks: online payment stays off until it completes (33A). A flag change does not affect tenants already in the queue [proposed]. Later publishes never go to review (D12).
- **Publish and rollback** switch the pointer as before (subject to the state check). **Rollback** points at an existing S3 prefix: no rebuild, live within 60 seconds through the EdgeSyncWorker (§6, FR-TA-044).
- **Live data on a static site:** inventory names and "from" prices are baked at build. A change to prices/inventory/hours triggers a debounced (60 s) **data refresh build** of the current version. The booking app always uses live data, and checkout re-quotes the price before payment (2A).
- **Data refresh rule (CEO-A3, R18):** `tenant.data_seq` increments in the same transaction as every website-visible data change (inventory names, prices, hours) and every tenant state change (suspend, reinstate, Restricted), because the state changes what the site shows; without that bump a reinstate render would carry no higher `data_seq` and be discarded. Every render records the `data_seq` it read. A data refresh (FR-PL-011 rebuilds and the RT4 reinstate render) switches the pointer only if `version_id` is unchanged and its `data_seq` is higher than the pointer's; otherwise it discards itself and logs. So a refresh that finishes after a newer publish, or after a newer refresh, never goes live. Tests: two refreshes released in both orders leave the newest data live; a refresh after a publish is discarded; a refresh with no newer publish goes live.
- **TenantStateCtaService (RT4, R11):** consumes one `TenantStateChanged` event. When a tenant enters or leaves Suspended or Restricted it enqueues a data-refresh render of the live version at lower priority than owner publishes, so pages show the right variant within about 2 minutes p95: Suspended shows the suspended page in the tenant's theme (name, address, phone, WhatsApp, "Online booking is temporarily unavailable", badge); Restricted switches every Book CTA to "Call / WhatsApp to book" (10A). From launch there are two producers of the same event: FR-SA-011 suspend and reinstate (CEO-A1), and dunning's automatic Restricted and Suspended moves for unpaid server invoices (BRD §7.3, Pricing Rule #8). A render that fails 3 times alerts Super Admin, and tenant detail shows "suspended page not live". If RT4 misbehaves, Super Admin falls back to FR-SA-011 unpublish while it is fixed.
- Retain the last 20 versions in S3; older prefixes deleted by a lifecycle job.

## 9. Booking app architecture

- One React SPA main bundle for all tenants, served at the root of every booking host (`<slug>.booking.scrimpifysoftware.com` or `booking.<domain>`, 00 §C31). Its routes have no `/book` prefix: `/`, `/p/<product-slug>`, `/checkout/<booking id>`, `/pass/<opaque token>`, `/checkin/<door token>` and `/account`. `/book` and `/book/*` on a website host answer with a 301 to the same path on the booking host, and the theme's "Book now" buttons link to the booking host. On boot it calls `/api/v1/public/site-config` (cacheable 60 s at the edge per host) for the published version's branding (colour roles including background, logo, favicon, font pair, button shape, mode), products and policies. The booking app does not use the theme key.
- **One booking app structure (00 §C22, 13 D19; replaces 16A and R13):** every tenant gets the same booking screens, header and footer; only the branding differs. The edge inlines the branding CSS variables, logo URL and font-face rules with site-config, so the first paint is already branded; fonts load with `font-display: swap`. There is no ThemeShellLoader and no per-theme chunk.
- **Bundle budgets:** CI fails the build if the main bundle exceeds 200 KB gzip (fonts excluded, NFR-PERF-04) or the inlined brand payload exceeds 4 KB gzip (NFR-PERF-12). Visual-regression tests cover the booking app under several sample brandings.
- Branding tokens map to CSS custom properties (`--color-primary`, `--radius-button`, `--font-heading`). Colour roles are derived in OKLCH from the owner's colour (primary, hover, pressed, tint, border, link, focus ring, text-on-primary; light and dark) (23A), and from the owner's background colour (background, surface, sunken, text, muted text, border; 00 §C20). Fonts are self-hosted WOFF2 from one shared catalogue of pairs, and the owner's pair applies to the website and the booking app (13 D19), Latin subset by default, with matching Noto or Anek families for Telugu and Devanagari loaded only when the page contains that script (25A).
- Data fetching with TanStack Query; availability polling every 30 s on the start-time screen; optimistic UI never used for money operations.
- **Desk pass (17A, R10, R14):** confirmation messages link to `/pass/<opaque token>` on the booking host. PassLinkService resolves the token (purpose `pass`, not expired, not revoked) and shows first name + last initial, date/time, room and tenant logo; the QR is a separate short-lived check-in code that the front desk scan (`admin.cowos.scrimpifysoftware.com/check-ins/scan`) validates against the tenant. Phase 1 registers a service worker scoped to the pass route only, caching the opened pass page and QR image, cleared when the booking ends.
- **Resumable checkout (9A, R16):** `/checkout/<bookingRef>` on the booking host and its status endpoint require the customer's session (ResumeLinkService); without one the page asks for OTP and then shows the state; another customer's session gets 404.
- Phase 2 PWA: service worker for shell caching, Add to Home Screen, web app manifest generated per tenant (name, icons, theme colour), Web Push via VAPID.

## 10. File and image storage

| Bucket | Content | Access |
|--------|---------|--------|
| `cowos-media-<env>` | Tenant uploads (originals private) and generated variants | Variants public via CloudFront with Origin Access Control; originals private |
| `cowos-sites-<env>` | Rendered tenant websites per version | Private, CloudFront OAC only |
| `cowos-apps-<env>` | SPA bundles (hashed, immutable, `Cache-Control: max-age=31536000, immutable`) | CloudFront OAC |
| `cowos-docs-<env>` | Invoices, credit notes, KYC docs, exports | Private; presigned URLs (5 min) issued after authorization; KYC with separate KMS key |

Media pipeline (worker): upload via presigned POST (size/type limited) → scan → decode/re-encode with libvips (NetVips binding; avoids ImageSharp's commercial licence threshold, confirm licensing) → strip EXIF GPS → variants 320/640/1024/1600/2400 in AVIF + WebP + JPEG → record dimensions and blurhash placeholder → available to builder.

**Seat photos (C21, eng review 8):** at most 5 photos per seat, cabin or room (UnitPhoto, FR-TA-068m). The seat map loads no photo until a unit is tapped; the photo panel then loads the 320 and 640 variants as thumbnails lazily through CloudFront, and the full-size image only when the customer opens one. The public photo endpoint serves only the photos of published seat map versions; a photo on a draft version returns not found (US-4.15, US-6.9). Unit photo originals stay private like every other original.

## 11. Notifications

```mermaid
flowchart LR
    E[Domain event<br/>BookingConfirmed] --> O[Outbox table<br/>same transaction]
    O --> D[Dispatcher job]
    D --> N[Notification module:<br/>pick template per tenant/event/channel,<br/>check consent + quiet hours,<br/>check trial cap]
    N --> Q[Hangfire queue per channel]
    Q --> EM[SES email]
    Q --> SM[SMS CPaaS<br/>DLT template id]
    Q --> WA[WhatsApp BSP / Cloud API<br/>approved template]
    EM & SM & WA --> R[Delivery webhooks → status]
    R --> F{Failed?}
    F -- WhatsApp failed --> SM
```

- Email from `"Acme Hub" <bookings@notify.cowos.scrimpifysoftware.com>` with `Reply-To: tenant email`; SPF/DKIM/DMARC on the sending domain. Phase 2: tenant's own sending domain with DKIM CNAMEs.
- SMS uses SSPL's DLT entity and templates with `{#var#}` for tenant name. Header (sender ID) e.g. `COWOSB`.
- WhatsApp: MVP from a Cowos number with tenant-named templates; Phase 2 tenant-owned numbers via embedded signup.
- Each send records provider message ID, provider cost and status. The provider cost feeds the SSPL cost view only (Pricing Rule #10); the tenant pays the slab price.
- **Message count and trial cap (R4, Pricing Rule #6, D27, R5-S1):** before each send, one transaction increments the tenant's month-to-date count for the channel's meter (OTP SMS, other SMS, WhatsApp, email) and records the slab price for that count under the rate card version in force. The monthly rating run turns those counts into invoice lines in arrears; there is no wallet and no floor at launch. For a tenant in Trial or TrialEnded, the same transaction also increments the shared per-tenant per-day message counter (IST day); past `trial_message_cap_per_day` a non-OTP SMS or WhatsApp goes by email for the rest of the day, and SSPL is alerted at 80% and 100% once per tenant per day. The heavy-sender alert reads the same counter and the month-to-date counts. A WhatsApp message followed by its SMS fallback counts once on each meter (Pricing Rule #3). Tests: parallel sends across a slab boundary each get the right price (NFR-MTR-06); the three cap tests (cap reached goes by email, alert fires once, OTP unaffected; NFR-MTR-11).

## 12. Background jobs

Hangfire on PostgreSQL in v1 (one technology, built-in retries and dashboard, easy for a .NET team). Move high-volume queues to SQS if Hangfire throughput becomes a bottleneck.

| Job | Schedule / trigger | Notes |
|-----|-------------------|-------|
| Outbox dispatcher | Continuous (every 1 s) | Publishes domain events to handlers |
| EdgeSyncWorker | Continuous | Single consumer of the `edge_sync` outbox; writes current DB pointer and state to KVS (§6, R17) |
| Hold expiry | Every 30 s | Releases `Held` bookings past `hold_expires_at`; sweep via `cowos_sweeper` and partial index (R7, R8) |
| Request SLA expiry | Every 5 min | Auto-declines expired requests, expires payment links |
| Payment reconciliation | Hourly (last 48h) + nightly (last 7d) | Pulls gateway payments per tenant; fixes missed webhooks |
| Reminders | Every 5 min | Booking reminders per rules; sweep via `cowos_sweeper` and partial index (R7, R8) |
| No-show marking | Every 15 min | After grace period; sweep via `cowos_sweeper` and partial index (R7, R8) |
| DNS verification / health | Every 5 min (pending), daily (active) | |
| Site render / data refresh build | Event-driven | Debounced; switch rules in §8 |
| TenantStateCtaService render | Event-driven (`TenantStateChanged`) | Low priority, below owner publishes (§8, R11, CEO-A1) |
| Request log metering | Daily, per IST day, after the day's CloudFront standard logs have arrived in S3 | Maps host to tenant, drops WAF-blocked, SSPL monitoring and `/api/*` requests, writes request usage to UsageDaily; re-running a day replaces it (§4.1, NFR-MTR-03 to 05) |
| Storage snapshot | Daily | Records each tenant's stored media and files for storage units (§4.1) |
| Notification usage roll-up | Daily | Rolls up the day's messages per channel into UsageDaily for the daily detail; month-to-date counts are kept at send time (§4.1, §11) |
| Month-to-date estimate | Daily, after metering | Units per meter, slab breakdown and estimate at the rate card version in force, for Super Admin and, from Phase 2, the Owner's Billing page (Pricing Rule #5, D22) |
| Rating | 1st of each month (IST), after the last day's metering has finished | Previous month's server usage → telescopic slabs of the version in force (Usage plan) or the plan's fee (Fixed fee plan) → ServerInvoice + lines (+GST), due after the invoice due period setting → payment link or mandate debit, sent to the Owner by email and WhatsApp; one invoice per tenant per month; Trial usage not rated (§4.1, Pricing Rules #4, #5, #7) |
| Pricing page rebuild | When a rate card version is published, when a version takes effect on the 1st, and when `usage_plan_enabled` changes | Marketing pricing page shows the Public, Active plans in force in plain words; Usage plans only while `usage_plan_enabled` is on; never units, meters or slab tables (D21, FR-MW-013); last page kept if a rebuild fails (Pricing Rule #4) |
| Server dunning | Daily 06:00 IST | Reminders and automatic Restricted / Suspended moves per BRD §7.3, raising `TenantStateChanged` (Pricing Rule #8) |
| SSPL cost view load | Daily, after the CUR 2.0 refresh | Loads production AWS cost and sums messaging-provider cost per month into PlatformCostMonth for Super Admin; not used for tenant bills (Pricing Rule #10) |
| Membership renewals (P2) | Daily | Invoices N days ahead, credit grants at cycle start |
| Data export | On request | Zips to S3, emails link |
| Retention and purge | Daily | DPDP retention, tenant deletion |
| Media processing | Event-driven | |

Every job is idempotent and tenant-scoped: each job step runs in an explicit transaction that sets the tenant first, and jobs that iterate tenants commit per tenant (§5.2, R3). Cross-tenant sweeps find work only through the `cowos_sweeper` role.

## 13. Authentication and authorization

| Actor | Mechanism |
|-------|-----------|
| Tenant users | ASP.NET Core Identity + OpenIddict (OIDC server in the API), BFF pattern for the admin SPA (`__Host-` cookie session on `admin.cowos.scrimpifysoftware.com`, tokens held server-side), TOTP MFA. Owners register at self-serve sign-up (FR-MW-005, Pricing Rule #9); staff join through the staff invite (FR-TA-172) |
| Customers | Per-tenant accounts; phone/email OTP → short-lived JWT + rotating refresh cookie, a host-only `__Host-` cookie on the booking host. Mobile apps (later) use bearer tokens on `api.cowos.scrimpifysoftware.com` (§6) |
| SSPL staff | OIDC federation to Google Workspace / Entra ID; MFA enforced by IdP; `ops.cowos.scrimpifysoftware.com` restricted by IP / Verified Access |
| Service to service | IAM roles; no shared static credentials |
| Authorization | Policy-based (`[Authorize(Policy="Bookings.Refund")]`) with resource checks (tenant, location scope, refund limit). SSPL writes in a tenant need a tenant-approved support grant (02 §3.3, Pricing Rule #9) |

## 14. AWS infrastructure (production, v1)

| Component | Choice |
|-----------|--------|
| Region | ap-south-1 (Mumbai); DR backups to ap-south-2 (Hyderabad) |
| Accounts | AWS Organizations: `prod`, `test`, `backup`, `security/logs`. There are two environments, test and prod; every test host takes a `test.` prefix and is `noindex` (00 §C31) |
| Network | VPC, 3 AZs, private subnets for the app server, RDS and Valkey; VPC endpoints for S3, ECR, Secrets Manager, CloudWatch to limit NAT costs |
| Compute | One app server: EC2 (Graviton/ARM64 for cost) running the API, worker and renderer as containers behind the ALB (Rule #11). Automatic instance recovery on failed status or health checks (NFR-AV-10); rebuilt from Terraform and the current release images if lost (NFR-AV-11); health alarms (NFR-AV-12). Instance size to be chosen and checked against the design load (NFR-PERF-11). Single point of failure for admin and booking; tenant websites keep serving from CloudFront |
| Data | RDS PostgreSQL 17 Multi-AZ (db.t4g.medium → m7g.large as load grows), automated backups and point-in-time recovery, RDS Proxy |
| Edge | CloudFront (tenant multi-tenant distribution + platform distributions), AWS WAF, Route 53 (the `cowos.`, `sites.` and `booking.` subzones of `scrimpifysoftware.com`, §7.1) |
| Messaging | SES (ap-south-1), external SMS/WhatsApp providers |
| Secrets | Secrets Manager + KMS (separate keys: general, payment credentials, KYC documents) |
| Observability | Application logs in self-hosted Seq on the app server, with a 1-year console archive in CloudWatch Logs (D17); CloudWatch metrics and alarms; X-Ray or managed Grafana/Prometheus via OpenTelemetry for traces and metrics; Sentry for frontends |
| IaC | Terraform (modules per environment); state in S3 with locking |
| Metering inputs | CloudFront standard logs from the tenant distribution to S3 (page views and `/api/*` calls, R22); daily storage snapshot; notification counts at send time (§4.1, Pricing Rule #3) |
| Cost data | AWS Data Exports (CUR 2.0) from the `prod` account to S3, daily refresh; feeds only the SSPL cost view, never tenant bills (Pricing Rule #10) |

Indicative monthly base cost for production v1 (on-demand, Mumbai, Oct 2026; validate with the AWS Pricing Calculator):

| Item | USD / month |
|------|------------:|
| RDS PostgreSQL db.t4g.medium Multi-AZ + 100 GB gp3 + backups | ~150 |
| App server, one EC2 ARM instance (API, worker, renderer, Seq) | Not yet priced; size to be chosen, with memory for Seq |
| ALB | ~25 |
| NAT gateway (1, plus VPC endpoints) | ~45 |
| CloudFront + S3 (first 200 tenants) | ~30–60 |
| ElastiCache Valkey (small) | ~15 |
| WAF + managed rules | ~20 |
| CloudWatch logs/metrics | ~30 |
| Seq subscription (more than one user, D17) | Not yet priced |
| Cross-region backup copies, KMS, Secrets Manager, Route 53 | ~25 |
| **Total** | **~340–370 plus the app server** |

Tenants don't pay a share of this bill. SSPL charges each tenant only for metered consumption (server request units, server storage units, notification units) at the slab prices in the rate card, which SSPL sets and which may include a margin, or pays the flat fee of its Fixed fee plan; there is no commission (D1, Pricing Rules #3 to #6, #12). SSPL compares this production cost and messaging-provider cost with billed revenue each month in the cost view (Pricing Rule #10) to set slab prices; goal G3 is that billed revenue covers that cost by launch + 18 months. SSPL pays for test, CI, the marketing site and Super Admin, and absorbs unpaid invoices. Test adds ~30–40% of production if kept running; schedule it to scale down outside office hours.

## 15. CI/CD

```mermaid
flowchart LR
    PR[Pull request] --> CI[GitHub Actions CI:<br/>build .NET + React,<br/>xUnit unit + NetArchTest architecture tests,<br/>Testcontainers PostgreSQL 17 integration<br/>+ cross-tenant isolation tests,<br/>Vitest + RTL, bundle budgets,<br/>CodeQL/Semgrep, dependency scan,<br/>axe + Playwright + Lighthouse on launched themes]
    CI --> M[Merge to main]
    M --> B[Build images ARM64 → ECR<br/>SPA bundles → artifact store<br/>EF Core migration bundle]
    B --> ST[Deploy test app server:<br/>Terraform plan/apply,<br/>migration bundle, restart containers,<br/>health check, SPA upload + invalidation]
    ST --> E2E[E2E suite on test, Playwright + axe:<br/>sign up → wizard → publish → book → refund<br/>usage → rating → server invoice → payment link<br/>Razorpay test mode, fixed clock]
    E2E --> AP[Manual approval]
    AP --> PR2[Deploy production app server:<br/>pull images, migration bundle,<br/>restart containers, health check,<br/>roll back to previous images on failure]
    PR2 --> SM[Synthetic checks + canary metrics]
```

- Monorepo layout:

```
/src
  /Cowos.Api                 # ASP.NET Core host
  /Cowos.Worker              # Hangfire worker host
  /Modules/<Module>          # Domain, Application, Infrastructure per module
  /Cowos.SharedKernel
/web
  /apps/marketing  /apps/admin  /apps/ops  /apps/booking
  /packages/ui  /packages/themes/*  /packages/site-schema  /packages/api-client
/renderer                    # Node site renderer
/infra                       # Terraform
/tests                       # integration, isolation, e2e (Playwright)
/docs/requirements           # this pack
```

- Test stack (R6): xUnit + FluentAssertions; integration tests on Testcontainers PostgreSQL 17 through WebApplicationFactory (real RLS, `btree_gist` exclusion constraints, transactions); Vitest + React Testing Library for the React apps; Playwright + axe end to end on test with Razorpay test mode; NetArchTest for module boundaries. Docker is required in CI and locally.
- Deploys to a single host (Rule #11): the app server runs the API, worker and renderer as containers. A deploy pulls the new ARM64 images, runs the migration bundle, restarts the containers and checks `/healthz` and `/readyz`; if the check fails it restarts the previous images. The worker drains in-flight Hangfire jobs before it stops; jobs are idempotent, so an interrupted job reruns safely. The API, admin and booking are briefly unavailable during the restart; tenant websites are not affected. The acceptable downtime per deploy is open (Open Question 6, NFR-AV-05).
- API client for React generated from OpenAPI (e.g. `openapi-typescript` / Orval) so frontend and backend contracts stay in sync.
- Database migrations: EF Core migration bundles run as a one-off step on the app server before the new release starts; expand/contract pattern for breaking changes, so the previous release still runs after a rollback.
- Theme releases: visual regression (Playwright screenshots on 3 viewports × all launched themes × sample tenants, plus the booking app under sample brandings), accessibility checks, Lighthouse CI budgets. Core Web Vitals and Lighthouse budgets must pass on every launched theme (launch checklist, CEO-S3). A new theme deploys as a theme package with no migration (FR-TA-020a); its catalog entry stays hidden until Lighthouse, axe and the screen reader pass succeed. Existing tenants are moved to a new theme version only on their next publish, or via a controlled "rebuild all" job.
- Feature flags (platform-wide, with a per-tenant override where the flag allows one, §4.2) for gradual rollout. Public sign-up, the onboarding wizard, metering, the rate card and plan catalogue, rating, the wallet and dunning all ship at launch (Pricing Rules #3 to #9), with billing operated by SSPL from Super Admin; the Owner's self-serve billing screens ship in Phase 2 (D22).
- Billing readiness before launch: on test, a fixture month runs end to end with a fixed clock (daily metering → rating on the 1st → server invoice → payment link in Razorpay test mode → dunning steps), and a re-rating test confirms the invoice is reproduced from the usage records (NFR-MTR-02).

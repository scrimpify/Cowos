# ADR-0010: Tenant websites are pre-rendered to static files at publish and served from the CDN

- **Status:** Proposed
- **Date:** 2026-10-30 (first written in pack v0.1, change C3)
- **Decided by:** not yet
- **Decision log:** D10 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Sprint 0

## Context

The stack is fixed: React with TypeScript on the frontend (CLAUDE.md, original brief §3). The brief implies a single-page app for everything (00 §C3).

Tenant websites depend on Google ranking for local searches such as "coworking space in Madhapur". A client-rendered React SPA ships an empty HTML shell, ranks poorly and has a slow first paint on mid-range Android phones (00 §C3). The pack sets SEO and performance targets for tenant websites: pre-rendered HTML with all content present without JavaScript (NFR-SEO-01), Core Web Vitals at p75 on mobile (NFR-PERF-01), Lighthouse mobile score of 90 or more on every launched theme (NFR-PERF-02), and a page weight budget (NFR-PERF-03).

Hosting is one app server plus S3 and CloudFront (D2). The pack wants tenant websites to stay up when the app server is down (00 §C2, R28).

## Options considered

1. **SPA.** Con: empty HTML shell, poor ranking, slow first paint on mid-range phones (00 §C3).
2. **Server-side rendering at request time.** The pack lists this option in the decision log but records no analysis of it.
3. **Pre-render at publish.** React server-side rendering in a Node build worker at publish time; the output is uploaded to S3 and served by CloudFront (00 §C3, 08 §8).

## Decision

Recommended: option 3, pre-render at publish, static on the CDN. This is not yet approved by the product owner.

The booking app stays an SPA, because it sits behind interactions and does not need ranking; its landing page gets pre-rendered meta tags. The admin portals stay SPAs (00 §C3).

How it works (08 §8): publish snapshots an immutable site version; the worker queues a render job; the Site Renderer (Node.js 22 LTS with React `renderToString`) renders the theme package with the content and live inventory; the output goes to S3 under the tenant's version prefix; the live pointer switches in the database and the edge routing table is updated. Price, inventory and hours changes trigger a debounced data refresh build of the live version (08 §8).

## Consequences

- **Good:**
  - Static sites cost almost nothing to serve and stay up even if the app server is down (00 §C2, R28).
  - The same theme code powers the admin preview and the renderer, so preview equals production (08 §8).
  - Rollback points at an existing S3 prefix: no rebuild, live within 60 seconds (FR-TA-044, 08 §8).
  - Pre-rendering is a mitigation for R8, SEO underperformance.
- **Bad / accepted trade-offs:**
  - A Node renderer is a second runtime next to the .NET backend (00 §C3, R21). Mitigation: a small, stateless service sharing the theme packages with the admin preview, with documented ownership (R21).
  - Inventory names and "from" prices on the website are baked at build time and refreshed by a rebuild; the booking app always uses live data and checkout re-quotes before payment (08 §8, design 2A).
  - Ordering of publish, refresh and tenant-state renders needs care: the `data_seq` rule and the state check at the pointer switch (08 §8, CEO-A1, CEO-A3).
- **Follow-ups:**
  - A renderer spike is part of sprint 0 (12 §3 M0).
  - The last 20 versions are kept in S3; older ones are removed by a lifecycle job (08 §8).

## References

- [00 §C2, §C3](../requirements/00-start-here.md)
- [07 NFR-SEO-01, NFR-PERF-01 to NFR-PERF-03](../requirements/07-non-functional-requirements.md)
- [08 §3 deployable units, §8 website rendering and publish pipeline](../requirements/08-architecture.md)
- [04 FR-TW-001, FR-TA-044](../requirements/04-software-requirements-specification.md)
- [12 §3 M0](../requirements/12-release-plan.md)
- [13 §1 R8, R21, R28; §3 D10](../requirements/13-risks-open-questions-decisions.md)
- [Design doc](../designs/cowos-platform-v1.md): design decision 2A; CEO review decisions CEO-A1, CEO-A3

## History

- 2026-10-30: Recommended in pack v0.1 (00 §C3), per the handoff note of that date.

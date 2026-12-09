# ADR-0024: A tenant that asks gets dedicated hosting, charged as a monthly add-on; tenants buy their own domains

- **Status:** Accepted
- **Date:** 2026-12-08
- **Decided by:** product owner (SSPL)
- **Decision log:** D24 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Amends:** [ADR-0002](0002-hosting-model.md) (hosting model)

## Context

- Every tenant runs on one shared app server with one managed PostgreSQL database (D2, [ADR-0002](0002-hosting-model.md)). The architecture was built so a tenant can later move to a dedicated cell without a code change (NFR-MT-08), but the pack had this only as a Phase 3 placeholder (FR-SA-054), and how to charge for it was open (OQ20).
- The product owner wants Cowos to give a separate container to any tenant that wants one, with that tenant's bill reflecting the container and domain charges ([00 §C30](../requirements/00-start-here.md)).
- The product owner also decided that Cowos does not buy domains: the tenant buys its own and enters it in Tenant Admin. The pack had a Phase 3 "Buy a domain" item (FR-TA-056).
- Every plan has every feature (Pricing Rule #2), and no commercial change may need a code change (NFR-CFG-01, [ADR-0020](0020-plan-catalogue-and-commercial-settings.md)).

## Options considered

What "separate container" includes:
1. **Own app server and own database (a dedicated cell).** Full isolation of data and performance. Chosen.
2. **Own app containers, shared database.** Performance isolation only; cheaper.
3. **Own database, shared app server.** Data isolation only.

How it is charged:
1. **A monthly add-on with a price SSPL sets in the plan catalogue.** Predictable for the tenant; SSPL sets the price from the cell's real cost. Chosen.
2. **The cell's actual AWS cost plus a margin.** Exact, but the bill changes every month.

## Decision

Chosen by the product owner on 2026-12-08.

- Dedicated hosting is a dedicated cell: the tenant's own app server (API, worker and renderer containers) and its own PostgreSQL database, running the same code and releases in the same region. The website stays on S3 and CloudFront [proposed]. Features don't change.
- SSPL provisions it from Super Admin, copies the data in a planned window, and switches the tenant catalog; it can move the tenant back (FR-SA-054).
- SSPL defines Dedicated hosting add-ons (sizes) with monthly prices in the plan catalogue, inside the rate card version (FR-SA-020b). The add-on is billed monthly in arrears on the server invoice, prorated by day, on top of the tenant's plan (FR-PL-060). On a Usage plan, server meters are recorded but not billed while the tenant is dedicated [proposed] (OQ64).
- Each cell's resources are tagged with the tenant so the SSPL cost view shows its real cost next to its revenue (FR-SA-022).
- Cowos never buys domains. A Custom domain add-on exists with a price SSPL sets, ₹0 by default (OQ65). FR-TA-056 is removed.
- Offered from Phase 2 [assumed; owner to confirm, OQ63].

## Consequences

- **Good:** large or sensitive tenants can be sold isolation and capacity without changing features or code; prices are configuration; SSPL sees each cell's margin. No domain registrar integration to build or support, and no dispute over who owns a domain.
- **Bad / accepted trade-offs:** every cell is another server and database to patch, back up, monitor and release to, which raises operating cost and the chance of cells drifting from the shared platform (R45). Moving a tenant needs a short read-only window. Tenants without a domain must buy one themselves before connecting it.
- **Follow-ups:** OQ63 (phase), OQ64 (Usage plan meters on a dedicated cell), OQ65 (custom domain charge). SSPL sets add-on prices before offering dedicated hosting.

## References

- [00 §C2, §C29, §C30](../requirements/00-start-here.md); [pack 13](../requirements/13-risks-open-questions-decisions.md) D2, D24, OQ20, OQ63 to OQ65, R45
- [SRS](../requirements/04-software-requirements-specification.md) FR-SA-020b, FR-SA-022, FR-SA-054, FR-PL-060, FR-TA-051, FR-TA-056; [07](../requirements/07-non-functional-requirements.md) NFR-MT-08, NFR-CFG-01
- [08 §5.1](../requirements/08-architecture.md); [09 §3.11](../requirements/09-data-model.md) PlanAddOn, TenantAddOnPeriod, Cell
- [ADR-0002](0002-hosting-model.md), [ADR-0004](0004-domain-structure.md), [ADR-0020](0020-plan-catalogue-and-commercial-settings.md)

## History

- 2026-10-30: dedicated cells for large tenants recorded as a later option in pack v0.1 (00 §C2).
- 2026-12-08: decided by the product owner (pack v0.7). CEO-reviewed (CEO review 5) and eng-reviewed (eng review 8) on 2026-12-08; design review still open (OQ54).

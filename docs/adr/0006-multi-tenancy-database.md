# ADR-0006: Shared database schema with row-level security for tenant data

- **Status:** Proposed
- **Date:** 2026-10-30 (proposed in pack v0.1)
- **Decided by:** not yet
- **Decision log:** D6 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Sprint 0

## Context

Cowos is one shared platform for every tenant: one app server and one managed PostgreSQL database (D2, [ADR-0002](0002-hosting-model.md)). The pack plans for about 1,500 small tenants ([08 §5.1](../requirements/08-architecture.md)). Tenant data must stay isolated in that shared database. A cross-tenant data leak is risk R3 (likelihood M, impact H) in [pack 13 §1](../requirements/13-risks-open-questions-decisions.md).

Some large tenants may later need their own database. The hybrid model (pool by default, dedicated cells for large tenants) is designed in from Phase 1 ([00 §C2](../requirements/00-start-here.md), NFR-MT-08).

D6 blocks day-one engineering work ([14 §1](../requirements/14-build-plan.md), item 4).

## Options considered

From [08 §5.1](../requirements/08-architecture.md):

1. **Shared schema with `tenant_id` and row-level security (RLS)**: one schema; every tenant table has `tenant_id`. Pros: one migration and one schema; one connection pool; simple SQL for platform metrics; lowest cost; best fit for 1,500 small tenants. Cons: isolation is logical (two layers: application filter and RLS); restoring one tenant is harder and needs a selective restore runbook.
2. **Schema per tenant**: Pros: stronger logical boundary; restoring one tenant is easier (dump one schema). Cons: migrations run N times, with drift and partial-failure handling at 1,000+ schemas; `search_path` per request complicates pooling; catalog bloat at thousands of schemas; platform metrics need a UNION across schemas. Workable but operationally heavy.
3. **Database per tenant**: Pros: strong isolation; easiest per-tenant restore. Cons: migrations run across N databases; a pool per database; highest cost; platform metrics need ETL. A poor fit except for a few large tenants.

## Decision

Recommended: shared schema with `tenant_id` on every tenant table, enforced by PostgreSQL row-level security and EF Core global query filters. Large tenants who need it later get a dedicated cell (their own database with the same schema), chosen through the tenant catalog, with no second code path ([08 §5.2](../requirements/08-architecture.md)). This is not yet approved. The product owner has to accept or change it; the build plan uses the recommended default unless the owner changes it by the end of build week 1 ([14 §1](../requirements/14-build-plan.md)).

How the recommendation is applied was settled in the engineering review of 2026-11-03 (eng R3, R8):

- Every API request and job step runs in one explicit transaction whose first statement is `set_config('app.tenant_id', id, true)`. Session-level `SET` is banned, because through RDS Proxy it pins the connection and can leak to the next borrower.
- Policies use `current_setting('app.tenant_id', true)`, so a missing setting returns zero rows (fail closed).
- The application role has `NOBYPASSRLS`. Platform-wide queries use a narrow `cowos_platform` role. Cross-tenant sweeps use a `cowos_sweeper` role that sees only `(id, tenant_id)` of matching rows (NFR-MT-02, NFR-MT-10).

## Consequences

- **Good:** one schema to migrate and one connection pool; lowest cost; platform metrics are simple SQL; a dedicated cell later needs a catalog change and a data migration job, not an application code change (NFR-MT-08).
- **Bad / accepted trade-offs:** isolation depends on two logical layers rather than physical separation. Every request holds a transaction, so long requests must stay short and jobs commit per tenant (eng R3). Restoring one tenant needs a selective restore runbook.
- **Follow-ups:** CI guard tests: the cross-tenant suite for every endpoint (NFR-MT-06), a pooled-connection leak test through RDS Proxy and an architecture test banning session-level `SET` (NFR-MT-09), and isolation tests for the sweeper role (NFR-MT-10). Pen test (R3 mitigation). Dedicated cells are a Phase 3 capability ([12](../requirements/12-release-plan.md)).

## References

- [Pack 13 §3](../requirements/13-risks-open-questions-decisions.md) D6; §1 risks R2, R3
- [08 §1, §5.1, §5.2, §12](../requirements/08-architecture.md)
- [07 §NFR-MT-01 to NFR-MT-10](../requirements/07-non-functional-requirements.md)
- [00 §C2 and §3](../requirements/00-start-here.md)
- [14 §1](../requirements/14-build-plan.md)
- [Design doc](../designs/cowos-platform-v1.md), decision ledger: "R3: tenant setting and transactions on pooled database connections" and "R8: how cross-tenant sweeps find work under row-level security"
- [ADR-0002](0002-hosting-model.md) (hosting)

## History

- 2026-10-30: proposed in the pack v0.1 decision log. By 2026-11-04 the design doc lists D3 to D16 as Proposed and says D3 to D6 block engineering (Open Questions, item 8).
- 2026-11-03: engineering review answers eng R3 (transaction per request) and eng R8 (sweeper role), which shape how the recommendation is built.

# ADR-0013: Hangfire on PostgreSQL for background jobs in v1

- **Status:** Proposed
- **Date:** 2026-10-30 (proposed in pack v0.1)
- **Decided by:** not yet
- **Decision log:** D13 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Sprint 0

## Context

Cowos runs many background and scheduled jobs: the outbox dispatcher (every second), hold expiry (every 30 seconds), reminders, no-show marking, payment reconciliation, site renders, the daily metering jobs, rating on the 1st of each month, server dunning, data export, retention and media processing ([08 §12](../requirements/08-architecture.md)).

The jobs run in a separate worker process on the one app server, next to the API and the renderer (D2, [ADR-0002](0002-hosting-model.md); [08 §3](../requirements/08-architecture.md)). The stack is fixed: ASP.NET Core on .NET 10 and PostgreSQL. Every job must be idempotent and tenant-scoped: each job step runs in its own transaction that sets the tenant first, and jobs that go through tenants commit per tenant (NFR-MT-04, [ADR-0006](0006-multi-tenancy-database.md)).

## Options considered

The decision log lists three options. The pack gives reasons only for Hangfire and a later role for SQS.

1. **Hangfire on PostgreSQL**: jobs stored in the same PostgreSQL database. Pros: one technology, built-in retries and dashboard, easy for a .NET team ([08 §12](../requirements/08-architecture.md)). Cons: throughput may become a bottleneck for high-volume queues.
2. **SQS workers**: Pros: the pack keeps SQS as the place to move high-volume queues if Hangfire throughput becomes a bottleneck ([08 §12](../requirements/08-architecture.md); Phase 2 in [12](../requirements/12-release-plan.md): "SQS for high-volume queues if needed"). The pack does not record its cons.
3. **Quartz**: the pack does not record its pros or cons.

## Decision

Recommended: Hangfire with PostgreSQL storage in v1, in a separate worker host. Move high-volume queues to SQS if Hangfire throughput becomes a bottleneck. This is not yet approved. The product owner has to accept or change it; the build plan uses the recommended default unless the owner changes it by the end of build week 1 ([14 §1](../requirements/14-build-plan.md)).

The engineering review of 2026-11-03 (eng R8) considered scheduling a delayed Hangfire job per hold and booking at creation, but chose sweeps through a narrow `cowos_sweeper` role instead. Hold expiry, reminders and no-show marking are therefore recurring sweeps, not one delayed job per booking (NFR-MT-10).

## Consequences

- **Good:** no extra queue service to run; retries and a dashboard come built in; the team stays in .NET and PostgreSQL ([08 §12](../requirements/08-architecture.md)).
- **Bad / accepted trade-offs:** Hangfire throughput may become a bottleneck for high-volume queues, which would then move to SQS. The pack does not record further trade-offs.
- **Follow-ups:** jobs carry `tenant_id` in their payload and set the tenant first in each transaction (NFR-MT-04). Queue age over 5 minutes raises an alert (NFR-OBS-05). Revisit SQS for high-volume queues in Phase 2 if needed ([12](../requirements/12-release-plan.md)).

## References

- [Pack 13 §3](../requirements/13-risks-open-questions-decisions.md) D13
- [08 §3 and §12](../requirements/08-architecture.md)
- [07 NFR-MT-04, NFR-MT-10, NFR-OBS-05](../requirements/07-non-functional-requirements.md)
- [12-release-plan.md](../requirements/12-release-plan.md), platform/infra row
- [14 §1 and §8](../requirements/14-build-plan.md) (the week 1 layout has a Hangfire worker host)
- [Design doc](../designs/cowos-platform-v1.md), decision ledger: "R8: how cross-tenant sweeps find work under row-level security"
- [ADR-0002](0002-hosting-model.md), [ADR-0006](0006-multi-tenancy-database.md)

## History

- 2026-10-30: proposed in the pack v0.1 decision log. By 2026-11-04 the design doc lists D3 to D16 as Proposed (Open Questions, item 8).
- 2026-11-03: engineering review answers eng R8 (sweeper role rather than a delayed Hangfire job per booking).

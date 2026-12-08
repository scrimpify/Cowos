# ADR-0017: Application logs in a self-hosted Seq server

- **Status:** Accepted
- **Date:** 2026-12-04
- **Decided by:** product owner (SSPL)
- **Decision log:** D17 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)

## Context

The API, the worker and the Site Renderer need structured application logs that the team can search, with the trace ID, tenant ID, user ID (pseudonymous) and route on every event (NFR-OBS-01). OTPs, tokens, secrets and full phone numbers and email addresses must never reach the logs; they are masked before an event leaves the process (NFR-OBS-01).

All three services run on one app server (D2, [ADR-0002](0002-hosting-model.md); [08 §3](../requirements/08-architecture.md)). Logging must not put that server at risk: logs must not fill its disk, and a logging outage must not stop a request or a release (NFR-OBS-07).

## Options considered

The decision log lists three options. The pack does not record their pros and cons beyond the costs of the chosen one.

1. **CloudWatch Logs only**
2. **Seq (Datalust), self-hosted**
3. **A managed Grafana/Loki stack**

## Decision

The owner chose Seq on 2026-12-04: a self-hosted Seq server on the app server, not public. CloudWatch Logs keeps a 1-year copy of the services' console output. The owner accepted the Seq licence. The pack does not record why Seq beat the other two options.

What the pack now requires:

- Serilog in the .NET services, and the same event format from the Site Renderer, sent to Seq (NFR-OBS-01). Events go as compact JSON (CLEF) over HTTP inside the app server's private network ([11](../requirements/11-integrations.md)).
- 30 days of searchable logs in Seq; a 1-year archive of console output in CloudWatch Logs (NFR-OBS-07).
- Seq stores events on a disk of fixed size (8 GB on test; staging was replaced by test with D25), so logs cannot fill the app server's disk (NFR-OBS-07).
- Seq is reachable only from inside AWS, through an AWS Systems Manager port forward, never from the internet ([08 §3](../requirements/08-architecture.md), NFR-OBS-07).
- An unavailable Seq never stops a request or a release (NFR-OBS-07).

## Consequences

- **Good:** one searchable place for the logs of all three services, with a CloudWatch Logs Insights fallback over the archive ([11](../requirements/11-integrations.md)).
- **Bad / accepted trade-offs:** a larger app server, with memory for Seq (test t4g.medium), and a Seq subscription. The free licence covers one user, so SSPL must buy a subscription before more people use a shared server. Seq's events are lost if the app server is replaced; the CloudWatch copy remains. Neither the larger server nor the subscription is priced yet ([08 §14](../requirements/08-architecture.md)).
- **Follow-ups:** price the app server and the Seq subscription ([08 §14](../requirements/08-architecture.md)). Build logging to Seq with masking ([BACKLOG](../BACKLOG.md), "Not started"). Traces and metrics are a separate choice: OpenTelemetry to CloudWatch / X-Ray or a managed Grafana stack (NFR-OBS-02).

## References

- [Pack 13 §3](../requirements/13-risks-open-questions-decisions.md) D17
- [07 §7: NFR-OBS-01, NFR-OBS-02, NFR-OBS-07](../requirements/07-non-functional-requirements.md)
- [08 §3 and §14](../requirements/08-architecture.md)
- [11-integrations.md](../requirements/11-integrations.md), application logs and Seq rows
- [00 §3](../requirements/00-start-here.md)
- [ADR-0002](0002-hosting-model.md) (hosting)

## History

- 2026-12-04: Accepted by the product owner (SSPL), option (b).

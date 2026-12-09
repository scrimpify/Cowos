# ADR-0026: A trial is the full product until a booking or day milestone, then a grace period

- **Status:** Accepted
- **Date:** 2026-12-08
- **Decided by:** product owner (SSPL)
- **Decision log:** D26 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Done
- **Amends / Amended by:** supersedes [ADR-0016](0016-trial-publish.md); amends [ADR-0020](0020-plan-catalogue-and-commercial-settings.md) (trial settings)

## Context

- D16 ([ADR-0016](0016-trial-publish.md)) and Pricing Rule #7: a 14-day trial, publish on the platform subdomain only, `noindex`, custom domains locked until Active, notifications need wallet balance from day one. TrialEnded runs to day 45, then Suspended.
- D20 ([ADR-0020](0020-plan-catalogue-and-commercial-settings.md), 00 §C23): the trial length and TrialEnded days are Super Admin settings (FR-SA-042).
- On 2026-12-08 the product owner reviewed OQ5 again and asked for a trial that is free until a milestone, with any domain and indexing from the start ([C32](../requirements/changes/C32-the-trial-ends-at-a-booking-or-day-milestone.md)).

## Options considered

1. **Keep D16:** 14 days, platform subdomain only, `noindex`. Predictable, low fraud exposure; the tenant gets a limited product and the trial ends on time, not on value.
2. **Pay before any publish** (the original brief). No free use; the owner rejected free-less onboarding in Pricing Rule #7.
3. **The full product free until a milestone:** a number of bookings or a number of days, whichever comes first; then a grace period of a number of days; values per tenant. The tenant pays once Cowos has brought it bookings; SSPL carries the cost and exposure of the trial.

## Decision

Option 3, chosen by the product owner on 2026-12-08.

- A trial works exactly like a subscribed tenant: any domain (Cowos address or own domain), indexed from the start, notifications with no wallet condition. The only difference is that the tenant has not paid SSPL yet.
- Trial ends at the first of: the trial booking count reached (every booking in the tenant's booking app counts, whatever its status), or the trial days passed.
- The grace period is TrialEnded and lasts a set number of days, never bookings, so the deadline is predictable. At its end without a plan and payment, the tenant is Suspended: website and booking app offline, data kept.
- SSPL sets trial bookings, trial days and grace days as global defaults (FR-SA-042) and can override them for one tenant; an override applies to that tenant's running trial. Defaults: trial bookings set by SSPL before launch, 14 trial days, 30 grace days.

## Consequences

- **Good:** tenants try the real product; payment follows value (bookings), not only time; per-tenant values let SSPL extend or shorten one trial without a code change.
- **Bad / accepted trade-offs:** SSPL pays the message and server cost of every trial. Pending review with the other open items: a fake site can be live and indexed on its own domain before any payment, with manual verification (D23) as the remaining guard (R40).
- **Follow-ups:** OQ67 (wallet rules for subscribed tenants), OQ68 (reminder days when a trial ends early on bookings), the default trial booking count (set by SSPL before launch), the data model for trial settings and the booking counter (09).

## References

- [00 Q15, §4 Rule #7, §2 C32](../requirements/00-start-here.md); [C32](../requirements/changes/C32-the-trial-ends-at-a-booking-or-day-milestone.md)
- [Pack 13](../requirements/13-risks-open-questions-decisions.md): D16, D20, D23, D26, OQ5, OQ67, OQ68, R40
- [F13](../requirements/features/F13-plans-billing-and-metering.md) FR-SA-042, FR-PL-042, FR-PL-062; [F03](../requirements/features/F03-website-themes-and-builder.md) FR-TW-008; [F04](../requirements/features/F04-publishing-and-domains.md) US-3.1; [F01](../requirements/features/F01-marketing-website.md) FR-MW-005
- [Design doc](../designs/cowos-platform-v1.md) Pricing and Billing Rule #7

## History

- 2026-12-08: accepted by the product owner; supersedes ADR-0016.
- 2026-12-08: CEO review 5 (R5-D1, owner answer Q9) refined the booking count in the Decision section: each customer booking counts once, at its first Confirmed; a booking cancelled or no-show later still counts; requested-not-accepted, held, awaiting payment, expired, declined and staff-entered bookings never count. Eng review 8 (D3, same day) added the override rule: lowering a trial limit below what the tenant has used ends the trial at once; raising it during TrialEnded returns the tenant to Trial; the edit shows a confirm screen and is audit-logged. Both are recorded in pack 13 (D26, OQ54) and 00; the decision itself (a milestone trial, then grace) stands.

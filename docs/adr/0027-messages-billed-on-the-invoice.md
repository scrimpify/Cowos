# ADR-0027: Messages are billed on the monthly invoice at launch; the prepaid wallet waits for OQ67

- **Status:** Accepted
- **Date:** 2026-12-08
- **Decided by:** product owner (SSPL), CEO review 5, question Q6 (R5-C2), recorded in the [design doc](../designs/cowos-platform-v1.md)
- **Decision log:** D27 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Done (before the notification and billing build, 14 weeks 8 to 9 and 13 to 15)
- **Amends / Amended by:** amends [ADR-0007](0007-messaging-pricing.md) (the wallet part of how messages are paid; the slab prices per channel stand)

## Context

- D7 ([ADR-0007](0007-messaging-pricing.md)) and Pricing Rule #6: messages are priced in slabs per channel and paid from a prepaid wallet with a conditional atomic debit, a floor of −₹500, a minimum top-up and a fall back to email at zero balance (eng R4, R25).
- D22 ([ADR-0022](0022-billing-operated-by-sspl-at-launch.md)): SSPL operates billing from Super Admin at launch, so SSPL tops the wallet up by hand until the Tenant Admin screens arrive in Phase 2.
- D26 ([ADR-0026](0026-trial-milestone-and-grace-period.md)): trial tenants send with no wallet condition. Whether subscribed tenants keep the wallet is already open (OQ67).
- Metering, the rate card, rating on the 1st, server invoices and dunning are all launch scope, so a monthly invoice already exists to carry message charges.

## Options considered

1. **Keep the prepaid wallet at launch** (Rule #6, ADR-0007 as written). SSPL is paid before a message is sent, so there is no message debt. It builds a money subsystem (atomic debit, floor, top-up link, zero-balance fallback, SSPL top-up) that OQ67 may change or remove.
2. **Bill messages on the monthly invoice** (chosen). Count and slab-price messages as now and charge them in arrears as invoice lines. It removes the wallet from launch, saves about 1.5 developer-weeks [estimated], and uses the invoice and dunning that already exist. SSPL fronts up to a month of message cost per tenant, a bad-debt risk.

## Decision

Option 2, chosen by the product owner on 2026-12-08.

- Messages keep their slab prices per channel (D7) and month-to-date counts. Each channel's messages above any allowance are an invoice line in arrears, rated in the monthly rating run.
- A Fixed plan's messages above its allowance are one line per channel on the monthly invoice, not a wallet debit.
- Credits apply on the invoice: an uncharged-message credit (R23) is a line on the next invoice; an offer code's monthly message credit is a discount on the message line.
- The prepaid wallet (atomic debit, floor, minimum top-up, paid top-up link, zero-balance email fallback, SSPL top-up in FR-SA-060) leaves launch and is decided with OQ67.
- One SSPL setting and alert for heavy senders: when a tenant's month-to-date messages pass a threshold, SSPL is alerted.
- Trial messages stay free (D26); a daily trial cap with email fallback bounds SSPL's cost (CEO review 5, R5-S1).

## Consequences

- **Good:** no atomic debit, floor, top-up or zero-balance fallback at launch; one bill a month that SSPL already sends and chases; the owner sees messages and server charges together.
- **Bad / accepted trade-offs:** SSPL carries up to a month of message cost per tenant before it is paid. The heavy-sender alert and dunning are the controls. A tenant can no longer be stopped by a zero balance, so only the dunning states limit sending.
- **Follow-ups:** OQ67 (the wallet for subscribed tenants, after launch); the alert threshold setting and its alarm (07); the pack text that still says "wallet debit" (F11, F13, 09, 12, 14 §4c); R19 and OQ23 now describe a deferred wallet; the invoice line for credits.

## References

- [Pack 13](../requirements/13-risks-open-questions-decisions.md): D1, D7, D22, D26, D27, R19, R23, OQ23, OQ67
- [00 Pricing Rule #6](../requirements/00-start-here.md); [F13](../requirements/features/F13-plans-billing-and-metering.md) FR-PL-042, FR-SA-060; [F11](../requirements/features/F11-notifications.md)
- [Design doc](../designs/cowos-platform-v1.md) "CEO Review 5", R5-C2 and R5-S1

## History

- 2026-12-08: accepted by the product owner (CEO review 5, Q6); amends ADR-0007.

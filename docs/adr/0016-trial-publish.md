# ADR-0016: Trial tenants may publish on their platform subdomain, marked noindex

- **Status:** Superseded by [ADR-0026](0026-trial-milestone-and-grace-period.md)
- **Date:** 2026-12-08 (proposed in pack v0.1 on 2026-10-30)
- **Decided by:** product owner (SSPL)
- **Decision log:** D16 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Done

## Context

- The brief says: "Before publishing, collect payment for the tenant's server hosting". Its key flow is "tenant registration → build → preview → pay → publish" ([brief §5 and its list of key user flows](../original-brief.md)).
- Every new tenant gets a 14-day free trial with no card needed (00 Q15, Pricing Rule #7).
- OQ5 asks whether a trial tenant may publish on its subdomain or must pay before any publish. It matters for conversion and fraud risk ([pack 13 §2](../requirements/13-risks-open-questions-decisions.md)).
- Pricing Rule #7, approved by the product owner on 2026-11-04, already says a trial tenant can "publish on a platform subdomain only". D16 was accepted on 2026-12-08, confirming that rule.

## Options considered

1. **Allowed on the platform subdomain, noindex.** The tenant can go live during the trial on its platform subdomain only (`<slug>.cowos.site` when written; `<slug>.cowos.in` under D4; `<slug>.sites.scrimpifysoftware.com` since D25, [ADR-0025](0025-urls-on-scrimpifysoftware-com.md)); search engines are told not to index it. Pros: the owner sees a live site before paying. Cons: a site goes live before any payment method is added.
2. **Pay first.** As in the brief: no publish until the tenant pays. The pack does not record its trade-offs.

## Decision

Option 1.

- A Trial tenant publishes to the platform subdomain only. The site is `noindex`, and custom domains stay locked until the tenant adds a payment method and chooses a plan (FR-TA-041, FR-TW-008, US-3.1).
- The booking app works fully during the trial. No plan fee is charged and server usage is not billed; notifications need wallet balance from day one (BRD §7.3, Rule #7).
- On activation, custom domain and indexing unlock without waiting for the first invoice ([06 Flow 1](../requirements/06-user-flows.md)).

## Consequences

- **Good:** an owner can share a live site and take bookings before choosing a plan. The noindex rule keeps trial subdomains out of search results, which also addresses duplicate platform subdomains (R8).
- **Bad / accepted trade-offs:** a fake site could go live on a subdomain during the trial. The first publish still goes through SSPL review and KYC (D12, [ADR-0012](0012-first-publish-approval.md); R14). When the trial ends without a plan, the site stays live and unbilled in TrialEnded until day 45, when the tenant is Suspended (BRD §7.3).
- **Follow-ups:** whether trial usage counts toward slab position or the storage average (OQ27).

## References

- [Pack 13](../requirements/13-risks-open-questions-decisions.md): D16, OQ5, OQ27, R8, R14
- [00 Q15, §4](../requirements/00-start-here.md); [design doc](../designs/cowos-platform-v1.md) Pricing and Billing Rule #7
- [BRD §7.1, §7.3](../requirements/03-business-requirements.md); [SRS](../requirements/04-software-requirements-specification.md) FR-TA-041, FR-TW-008, FR-PL-062, FR-TA-176
- [User stories](../requirements/05-user-stories.md) US-3.1; [user flows](../requirements/06-user-flows.md) Flow 1, Flow 1b
- [Original brief](../original-brief.md) §5 (preview and publish) and the key user flows list
- [ADR-0001](0001-commercial-model.md), [ADR-0012](0012-first-publish-approval.md)

## History

- 2026-10-30: recommended in pack v0.1 as the OQ5 default; D16 Proposed ([HANDOFF §3](../archive/HANDOFF-2026-10-30.md)).
- 2026-11-04: Pricing Rule #7, approved by the product owner, includes trial publish on a platform subdomain only. D16 stays Proposed in the decision log.
- 2026-12-08: accepted by the product owner.

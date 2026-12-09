# ADR-0021: Public sites describe the Usage plan in plain words, without units or slabs

- **Status:** Accepted
- **Date:** 2026-12-08
- **Decided by:** product owner (SSPL)
- **Decision log:** D21 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)

## Context

- Until v0.6 the Cowos pricing page showed the rate card in force: the Fixed plan fee and allowances, and one slab table per meter (server request units, server storage units, OTP SMS, other SMS, WhatsApp, email) ([SRS](../requirements/04-software-requirements-specification.md) FR-MW-013; Pricing Rule #4; design decision 28A).
- The product owner does not want the marketing site or other public sites to show how the usage price is worked out ([00 §C24](../requirements/00-start-here.md)).
- The brief asked for a transparent cost breakdown for the tenant, so a tenant must still be able to check its own bill ([original brief](../original-brief.md)).

## Options considered

1. **Show the rate card publicly, with slab tables.** The v0.6 position. Fully transparent, but exposes unit definitions and slab prices to everyone, including competitors, and is hard for a space owner to read.
2. **Plain words on public sites; units only on the tenant's own invoice and billing page, and in Super Admin.**
3. **No units anywhere a tenant looks.** Tenants would see only rupee amounts, which makes a bill hard to check.

## Decision

Option 2, chosen by the product owner on 2026-12-08.

- The pricing page, marketing pages, help centre and sign-up describe a Usage plan by its name and catalogue description, and optionally a typical monthly range SSPL enters [proposed] (OQ56). They never show request units, storage units, meter definitions or slab tables (FR-MW-013).
- Fixed fee plans show their fee and what is included in plain words.
- A tenant on a Usage plan sees units per meter and the slab breakdown on its server invoice and, from Phase 2, on its Billing page (FR-TA-175). Super Admin shows everything.
- The commission savings calculator stays.

## Consequences

- **Good:** a simpler pricing page for space owners; unit definitions and slab prices are not public. Tenants can still check their bills.
- **Bad / accepted trade-offs:** a prospect can't work out a Usage plan bill before signing up; the trial (and any typical range SSPL publishes) has to answer "what will I pay". The pricing page no longer proves the "transparent pricing" message by itself.
- **Follow-ups:** OQ56 (what the page says about a Usage plan, and whether message prices are public). Pricing Rule #4 and design decision 28A are amended.

## References

- [00 §C24](../requirements/00-start-here.md); [pack 13](../requirements/13-risks-open-questions-decisions.md) D21, OQ56
- [SRS](../requirements/04-software-requirements-specification.md) FR-MW-013, FR-TA-175
- [Design doc](../designs/cowos-platform-v1.md): Pricing and Billing Rule #4, 28A, "Revision 4"
- [ADR-0020](0020-plan-catalogue-and-commercial-settings.md)

## History

- 2026-12-08: decided by the product owner (pack v0.7). CEO-reviewed (CEO review 5) and eng-reviewed (eng review 8) on 2026-12-08; design review still open (OQ54).

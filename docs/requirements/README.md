# Cowos Requirements Pack

Branded website + booking app platform for coworking spaces, by SSPL. Draft v0.7 (2026-12-08; v0.6 was 2026-12-07, v0.5 2026-11-11, v0.4 2026-11-04): tenants pay SSPL on a plan from a plan catalogue that SSPL configures, Fixed fee or Usage, with Usage plans behind a feature flag (Pricing Rule #12, amended by 00 §C23); grid seat maps with seat picking ship at launch (Rule #13); and [14-build-plan.md](14-build-plan.md) sets the build order and sprints for a small team using Claude Code, with a launch target of week 27 [estimated] after the v0.7 re-estimate by eng review 8 (week 25 after v0.6, week 23 after v0.5, week 20 before it; 13 OQ59, owner to confirm). v0.7 makes plans, trial and billing values configuration, keeps units off public pages, adds customer-specific promo codes and a manual verification flag, and moves the Tenant Admin leads pipeline and self-serve billing to Phase 2, with SSPL operating billing from Super Admin at launch (00 §C23 to C30). v0.6 adds 5 structural website themes at launch, one booking app for every theme, rebranding at any time and seat photos (00 §C20 to C22). Before that, v0.3 (2026-11-04) was updated to the product owner's revision of the approved design doc `docs/designs/cowos-platform-v1.md`.

New to this work? Read the project status in the [README](../../README.md) and the [sprint calendar](../sprints/README.md) first for current status and next steps.

**Start with [00-start-here.md](00-start-here.md).** It lists the clarifying questions, the assumptions used, and the index of changes to the original brief that the rest of the pack depends on. Each change (C1 onwards) is its own document in [changes/](changes/README.md); a new requirement starts there as the next number.

| # | Document |
|---|----------|
| 00 | [Start Here: questions, assumptions, recommended changes](00-start-here.md) |
| C | [Requirements changes, one document each](changes/README.md) |
| 01 | [Product Vision & Scope](01-product-vision-and-scope.md) |
| 02 | [Personas, Roles & Permissions](02-personas-roles-permissions.md) |
| 03 | [Business Requirements (BRD)](03-business-requirements.md) |
| F | [Feature area documents](features/README.md): requirements, stories and flows, one document per feature area |
| 04 | [Software Requirements Specification (SRS)](04-software-requirements-specification.md): conventions, and where each requirement went |
| 05 | [User Stories](05-user-stories.md): epic index, and where each story went |
| 06 | [Key User Flows](06-user-flows.md): where each flow went |
| 07 | [Non-Functional Requirements](07-non-functional-requirements.md) |
| 08 | [High-Level Architecture](08-architecture.md) |
| 09 | [Data Model](09-data-model.md) |
| 10 | [API Modules](10-api-modules.md) |
| 11 | [Integrations](11-integrations.md) |
| 12 | [Release Plan](12-release-plan.md) |
| 13 | [Risks, Open Questions & Decisions](13-risks-open-questions-decisions.md) |
| 14 | [Build Plan: order, sprints and user stories](14-build-plan.md) |

Diagrams use Mermaid and render on GitHub.

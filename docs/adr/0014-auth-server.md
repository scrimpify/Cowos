# ADR-0014: ASP.NET Core Identity and OpenIddict for authentication

- **Status:** Proposed
- **Date:** 2026-10-30 (proposed in pack v0.1)
- **Decided by:** not yet
- **Decision log:** D14 in [pack 13 §3](../requirements/13-risks-open-questions-decisions.md)
- **Needed by:** Sprint 0

## Context

Cowos signs in three kinds of people ([08 §13](../requirements/08-architecture.md)):

- **Tenant users** (Owners and staff) in Tenant Admin. Owners register at self-serve sign-up; staff join through the staff invite.
- **Customers** in each tenant's booking app, with per-tenant accounts and phone or email OTP.
- **SSPL staff** in Super Admin.

The requirements that apply: passwords hashed with PBKDF2 or Argon2, mandatory TOTP MFA for Owners, lockout after 5 failed attempts, a breached-password check, and Super Admin through SSO and MFA only (NFR-SEC-02). Access tokens last 15 minutes, with rotating refresh tokens in httpOnly, Secure, SameSite=Lax, host-only cookies; the admin portals use the BFF pattern, so tokens are never in `localStorage` (NFR-SEC-04). Tenant context comes from the host or a signed token claim, never from the client (NFR-MT-03). The stack is fixed: ASP.NET Core on .NET 10.

## Options considered

The decision log lists four options. The pack does not record pros and cons for any of them.

1. **ASP.NET Core Identity with OpenIddict**: an OIDC server inside the Cowos API.
2. **Amazon Cognito**
3. **Keycloak**
4. **Duende**

## Decision

Recommended: ASP.NET Core Identity with OpenIddict as the OIDC server in the API ([08 §13](../requirements/08-architecture.md)). This is not yet approved. The product owner has to accept or change it; the build plan uses the recommended default unless the owner changes it by the end of build week 1 ([14 §1](../requirements/14-build-plan.md)). The pack does not record why it beat the other options.

How it is used ([08 §13](../requirements/08-architecture.md)):

- Tenant users: Identity and OpenIddict, the BFF pattern for the admin SPA (cookie session on `admin.cowos.scrimpifysoftware.com`, tokens held server-side; D25, [ADR-0025](0025-urls-on-scrimpifysoftware-com.md)); mobile apps and partners use bearer tokens on `api.cowos.scrimpifysoftware.com`, TOTP MFA.
- Customers: phone or email OTP, then a short-lived JWT and a rotating refresh cookie, host-only on the tenant host.
- SSPL staff: OIDC federation to Google Workspace or Entra ID, with MFA enforced by that identity provider; `ops.cowos.scrimpifysoftware.com` restricted by IP or Verified Access.
- Authorisation is policy-based with resource checks (tenant, location scope, refund limit). SSPL writes in a tenant need a tenant-approved support grant.

## Consequences

- **Good:** the OIDC server runs inside the Cowos API ([08 §13](../requirements/08-architecture.md)). The first engineering review lists Identity and OpenIddict among the managed services and libraries Cowos reuses rather than rebuilds (design doc, "What already exists"). The pack does not record further benefits.
- **Bad / accepted trade-offs:** the pack does not record the trade-offs.
- **Follow-ups:** the tenant auth endpoints in [10](../requirements/10-api-modules.md) (login, logout, refresh, MFA setup and verify, invitation accept). The cross-tenant test suite covers every endpoint (NFR-MT-06).

## References

- [Pack 13 §3](../requirements/13-risks-open-questions-decisions.md) D14
- [08 §1 and §13](../requirements/08-architecture.md)
- [07 NFR-SEC-02, NFR-SEC-04, NFR-MT-03, NFR-MT-06](../requirements/07-non-functional-requirements.md)
- [10-api-modules.md](../requirements/10-api-modules.md), auth endpoints
- [14 §1](../requirements/14-build-plan.md)
- [Design doc](../designs/cowos-platform-v1.md), Open Questions item 8 and "What already exists" (first engineering review)

## History

- 2026-10-30: proposed in the pack v0.1 decision log. By 2026-11-04 the design doc lists D3 to D16 as Proposed (Open Questions, item 8).

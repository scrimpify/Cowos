# C8. Publishing approvals: approve the tenant once, not every publish

> Cowos requirements change record · original recommendation, pack v0.1 · [All changes](README.md) · [Pack start](../00-start-here.md)

Manual review of every publish creates a queue that SSPL staff must clear 7 days a week, and tenants will hate waiting to fix a typo. Instead:
- **First publish:** KYC check (GSTIN or PAN validation, phone/email verified, payment gateway connected) plus a quick manual review by SSPL support (target under 4 working hours). This blocks fake "coworking" sites that collect payments.
- **Later publishes:** live immediately, with automated checks (badge present, no blocked words/links, images scanned) and a full audit trail. Super Admin can unpublish at any time.
- **Custom domain change:** re-verified automatically through DNS; no manual approval.

# C9. Mobile: PWA, not per-tenant native apps

> Cowos requirements change record · original recommendation, pack v0.1 · [All changes](README.md) · [Pack start](../00-start-here.md)

Per-tenant native apps mean one Apple Developer and one Google Play listing per tenant, store review for each release, and Apple's guideline 4.2.6 rejects apps generated from a template. Recommended path: responsive web (Phase 1), installable PWA with push notifications (Phase 2; iOS supports web push for home-screen apps since iOS 16.4). Revisit a single "Cowos Member" native app (one app, tenant chosen at login) only if PWA engagement data shows the need.

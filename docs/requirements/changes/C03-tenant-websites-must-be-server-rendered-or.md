# C3. Tenant websites must be server-rendered or pre-rendered, not a client-side SPA

> Cowos requirements change record · original recommendation, pack v0.1 · [All changes](README.md) · [Pack start](../00-start-here.md)

**Original:** React frontend (implied single-page app for everything).

**Problem:** Tenant websites live or die on Google ranking for "coworking space in Madhapur". A client-rendered React SPA ships an empty HTML shell, ranks poorly, and has slow first paint on mid-range Android phones.

**Better:** Keep React and TypeScript, but render the tenant **website** to static HTML at publish time (React server-side rendering in a Node build worker, output uploaded to S3). The **booking app** stays an SPA because it is behind interactions and doesn't need ranking (its landing page gets pre-rendered meta tags). The admin portals stay SPAs.

Note: this adds a small Node.js renderer service next to the .NET backend. That's unavoidable with React on the server and is a normal pattern.

Affects: 07 NFR (SEO), 08 Architecture.

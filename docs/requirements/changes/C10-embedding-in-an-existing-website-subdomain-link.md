# C10. Embedding in an existing website: subdomain link first, widget second, no raw iframes for checkout

> Cowos requirements change record · original recommendation, pack v0.1 · [All changes](README.md) · [Pack start](../00-start-here.md)

| Option | How | Pros | Cons | Verdict |
|--------|-----|------|------|---------|
| 1. Subdomain link | Tenant points `book.theirdomain.com` (CNAME) to Cowos; adds "Book now" buttons linking to it | Works with any site builder (Wix, WordPress, static), full-page UX, payments and login work, no cookie issues | Visitor leaves the main site (same domain, so it feels native) | **MVP, recommended default** |
| 2. Script snippet (floating button + modal) | `<script src="https://cdn.cowos.scrimpifysoftware.com/widget.js" data-tenant="acme">` adds a "Book a space" button and opens a modal | Feels integrated, quick install, good conversion | Third-party iframe: Safari and Chrome partitioning block login cookies; UPI intent links can fail inside iframes on mobile | **Phase 2**, with checkout and login opening in a full page or popup, not inside the iframe |
| 3. Raw iframe embed | Tenant pastes an `<iframe>` | Simple | Height/responsiveness issues, same cookie and payment problems, poor accessibility | Not offered (the snippet in option 2 handles resizing) |
| 4. Web component in host DOM | Render booking UI inside their page | Seamless look | CSS conflicts with host site, larger security surface, hard to support | Not recommended |
| 5. WordPress plugin | Shortcode/block that renders the widget | Large share of existing Indian SMB sites are WordPress | Plugin maintenance and review | Phase 3 |

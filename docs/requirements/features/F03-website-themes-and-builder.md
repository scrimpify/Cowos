# F03 · Website themes, branding and builder

> Cowos requirements pack · v0.7 draft · Feature area document · [All features](README.md) · [Pack start](../00-start-here.md)

The five website themes, branding, sections, pages, media and the public tenant website.

## Functional requirements

Priority (MoSCoW) and phase codes are defined in [04 §1](../04-software-requirements-specification.md).

### Tenant Admin: Site builder (themes, branding, content) (was 04 §3.2)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TA-020 | **Revised v0.6 (00 §C22).** The portal shall offer five structural themes at launch. Each is made for one kind of coworking business and differs in page structure (section order and defaults, hero layout (FR-TA-034), how spaces and prices are shown, primary action, density and type), not only in styling: Loft (creative and maker spaces), Metro (business-district and tech-park spaces selling desks and meeting rooms by the hour or day), Courtyard (boutique, neighbourhood and wellness-led spaces), Campus (startup and community hubs selling memberships and day passes) and Suite (managed offices, private cabins and virtual offices sold through tours). The theme picker shows each theme's business case ("Made for…"), a live thumbnail and a full preview using the tenant's own content. Cream-serif, black-neon and broadsheet-hairline looks are ruled out (24A). Each theme passes Lighthouse, axe and the screen-reader pass before it appears in the catalog. The booking app is the same for every theme (FR-BA-045). Replaces the v0.5 rule of 2 themes at launch and themes 3–4 about 6 weeks later (CEO-S3; 13 D18). | M | P1 |
| FR-TA-020a | **Added v0.6 (00 §C22).** Themes are plug-ins. Each theme is one self-contained package with a manifest (key, name, business case, version, supported sections with their order rules and defaults, hero kind, density, primary action, suggested font pairs), its section components and CSS that uses only the branding tokens (FR-TA-022). A theme registry lists the packages; the builder, preview and renderer find themes only through it. A shared contract test runs on every registered theme: the first-screen contract (FR-TA-033), hero rules (FR-TA-034), the badge (FR-TW-003), every section type either renders or is declared unsupported, no colour or font outside the tokens, and the page weight (NFR-PERF-03). Adding a theme needs no database migration and no change to the booking app, builder, renderer or API. A new theme stays Hidden until SSPL releases it in the catalog (FR-SA-040). | M | P1 |
| FR-TA-021 | Switching themes shall keep all content (sections and fields are theme-independent); only layout and styling change. | M | P1 |
| FR-TA-022 | Branding editor: logo upload (SVG/PNG/JPG ≤5 MB), optional dark-mode logo, favicon (auto-generated if not provided), primary/secondary/accent colours, page background colour for light mode and optionally for dark mode (added v0.6, 00 §C20), font pair, button shape (rounded/pill/square), theme mode (light/dark/auto). **Colour roles (23A):** from each owner colour the system derives roles in OKLCH for light and dark mode: primary, primary-hover, primary-pressed, tint (backgrounds), border, link, focus ring, text-on-primary; and from the background colour: background, surface, sunken surface, text, muted text and border (00 §C20). Every role is checked in both modes (4.5:1 for text, 3:1 for UI components); a failing role has its lightness adjusted automatically and the owner sees a before/after. Selection colour, caret, scrollbars and focus rings use the derived palette. **Fonts (25A, amended v0.6):** the owner picks a font pair from the shared catalogue in DESIGN.md, with the current theme's 2 suggested pairs listed first (no Inter, Roboto, Arial or system font as the display face). The pair applies to the website and the booking app (00 §C22, 13 D19). Every pair has a matching Noto or Anek family for Telugu and Devanagari, loaded only when the page contains that script. Fonts are self-hosted WOFF2, Latin subset by default, `font-display: swap`, and count against the 300 KB page budget. | M | P1 |
| FR-TA-022a | **Added v0.6 (00 §C20).** Rebrand at any time: after the first publish, the Owner (or a Manager granted "Website editor") can change the theme, logo, dark-mode logo, favicon, colours, background colour, font pair, button shape, mode, sections, pages and content at any time. Changes go to the draft and show in the preview of both the website and the booking app (FR-TA-027, FR-TA-028); the live website and booking app change only when the owner publishes. Branding is part of each site version, so one publish updates the website and the booking app together, and a rollback (FR-TA-044) restores both. A booking-only tenant (FR-TA-006) publishes its branding to the booking app the same way. Inventory, prices and seat maps stay live data with their own publish (FR-TA-068c). | M | P1 |
| FR-TA-022b | **Added v0.7 (00 §C36).** Booking app sign-in page: in the website builder the Owner (or a Manager granted it) designs the sign-in and create-account page: a layout (split, cover or banner); up to 5 photos, each with alt text, or taken from the site's gallery; a headline of up to 8 words, a welcome line of up to 25 words and up to 3 highlights; whether email is optional or required at sign-up; and whether to ask for the company. Colours and fonts come from the brand. Photos never change on their own. It goes live with the next publish (FR-TA-022a). | M | P1 |
| FR-TA-023 | Section editor: enable/disable, reorder within the theme's allowed order, and edit each section through a form: Header (logo, nav auto-generated, CTA label + target: Book / Tour / WhatsApp / Call), Hero (headline, sub-headline, background image or short video, primary and secondary CTA), About, Amenities (from amenity list), Spaces & Pricing (auto-built from inventory, choose which products to show and whether to show prices), Gallery (up to 40 images, captions, alt text required; the site shows the owner's first 6–9 photos in a grid in the owner's order, with "See all <n> photos" opening a keyboard- and swipe-friendly lightbox with alt text), Testimonials (name, role, company, quote, photo, rating; up to 3 shown as static quotes), FAQ (Q&A pairs; default coworking FAQ set offered), Location (map, address, directions, nearby transit), Contact form (fields configurable: name, phone, email, company, interest, message), CTA band, Footer (text, links, social links, contact). No theme uses autoplay carousels (20A). A section whose content is empty hides itself on the website (13A). Section rules: FR-TA-033 to FR-TA-035. Each section row also has Move up / Move down buttons and Alt+Arrow keyboard moves, announced in a live region (DR2-10A). | M | P1 |
| FR-TA-024 | Every image field shall require alt text (prefilled with a suggestion the tenant can edit) and run through the media pipeline (FR-PL-030). | M | P1 |
| FR-TA-025 | The tenant shall be able to create additional simple pages (title, slug, rich text, images) and add them to the nav. There is no plan limit (D1). | S | P1 |
| FR-TA-026 | SEO settings per page: title, meta description, social share image; site-level: Google Analytics 4 ID, Google Tag Manager ID, Meta Pixel ID, Google Search Console verification token. | M | P1 |
| FR-TA-027 | The builder shall show a live preview pane updated within 1 second of an edit, with device toggles (desktop 1440, tablet 768, mobile 390) and a "open preview in new tab" shareable link (token-protected, expires in 7 days). | M | P1 |
| FR-TA-028 | The preview shall include the booking app in the same branding with real inventory and pricing, and payment in test mode. | M | P1 |
| FR-TA-029 | AI copy assistant: generate hero, about, FAQ and meta descriptions from business details; tenant reviews before saving. | C | P2 |
| FR-TA-030 | Free HTML embed section, sandboxed and reviewed against a content security policy. Available to every tenant; there are no paid tiers (D1). | C | P3 |
| FR-TA-031 | Blog/news section with posts. | C | P2 |
| FR-TA-032 | Multi-language content (Telugu, Hindi). | W | P3 |
| FR-TA-033 | First-screen contract (all themes): the first viewport shows the logo, an H1 with brand and area ("Coworking in Madhapur"), one primary CTA (Book or Tour; required by the pre-publish checks, FR-TA-041) and one proof line (price from, or rating). On mobile, one floating Book bar with a WhatsApp icon, with no stacked floating buttons. The offer banner (FR-TA-156) appears only after the cookie choice (3A). | M | P1 |
| FR-TA-034 | Hero over owner photos: each theme declares its hero as either text over image with an enforced solid scrim (opacity computed so headline text reaches 4.5:1 on the image's sampled luminance; no gradients) or a split layout with text beside the photo. Owners set a focal point for cropping. Video heroes get a pause control and a poster image (18A). | M | P1 |
| FR-TA-035 | Section jobs and word limits: each section form shows its one job and a live word counter. Hero H1 ≤12 words (where + for whom), sub-line ≤20; About ≤60 words (what's different here); Amenities as short labels; CTA band ≤8 words with one action; FAQ answers ≤40 words. The AI copy assistant (FR-TA-029) follows the same limits and a banned-phrase list ("vibrant", "unlock", "all-in-one", "welcome to") (21A). | M | P1 |
| FR-TA-036 | Builder layout (desktop): left section list (show/hide, drag to reorder, locked positions shown with a lock icon), centre live preview with device toggles (FR-TA-027), right form for the selected section; clicking a section in the preview selects it. A persistent "Draft saved · Not live" chip sits beside Publish. On tablet the form becomes a slide-over (7A). | M | P1 |

### Tenant website (was 04 §4)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-TW-001 | The website shall be served as pre-rendered static HTML per published version, with the theme's CSS and minimal JavaScript (contact form, gallery lightbox, map lazy-load). | M | P1 |
| FR-TW-002 | The website shall resolve the tenant by hostname (custom domain or platform subdomain) at the CDN edge. | M | P1 |
| FR-TW-003 | The site shall render all enabled sections in the tenant's branding, and the "Powered by Cowos" badge as the last line of the footer on every page, linking to `https://cowos.scrimpifysoftware.com/?ref=<slug>` with `rel="noopener"`. The badge is a text link with a 12px mark in the theme's footer text colour at ≥4.5:1 (light and dark versions), with a minimum 44px tap height, rendered by the platform so themes and custom CSS can't hide it (30A). | M | P1 |
| FR-TW-004 | Spaces & pricing sections shall show current products and "from" prices; prices update without republishing (fetched at build and refreshed by a lightweight client call, or the site is rebuilt automatically when prices change). A small caption "Prices confirmed at checkout" sits under the "from" prices (DR2-14A). | M | P1 |
| FR-TW-005 | CTAs shall deep-link into the booking app on the tenant's booking host with product pre-selected (`/p/<product-slug>`) or into the tour flow. The theme's "Book now" buttons link to the booking host; `/book` and `/book/*` on the website host answer with a 301 to the same path on the booking host (00 §C31). | M | P1 |
| FR-TW-006 | The contact form shall submit to the API with spam protection (honeypot + rate limit + invisible challenge), create a lead, and notify the tenant. **Changed v0.7 (00 §C27):** at launch the submission is kept as an enquiry and sent to the Owner (FR-TA-184); it becomes a lead from Phase 2 (FR-TA-112). | M | P1 |
| FR-TW-007 | Each page shall output title, meta description, canonical URL, Open Graph/Twitter tags, and JSON-LD `LocalBusiness` (CoworkingSpace subtype where supported) with address, geo, opening hours, price range, images; FAQ section outputs `FAQPage`. | M | P1 |
| FR-TW-008 | The site shall generate `sitemap.xml` and `robots.txt`; **changed by D26 (00 §C32):** Trial tenants' sites are indexed from the start, on any domain, as for an Active tenant (Pricing Rule #7). | M | P1 |
| FR-TW-009 | Click-to-call and click-to-WhatsApp buttons (configurable). On mobile, one floating Book bar with a WhatsApp icon, with no stacked floating buttons (3A). | M | P1 |
| FR-TW-010 | The site shall load the map only on interaction or when scrolled into view (static map image first). | S | P1 |
| FR-TW-011 | Cookie/consent banner shown only when the tenant enables analytics/marketing pixels; scripts load after consent. | M | P1 |
| FR-TW-012 | Suspended tenant: the site is replaced by a page in the tenant's theme with name, address, phone, WhatsApp, "Online booking is temporarily unavailable" and the badge. Restricted tenant: every Book CTA switches to "Call / WhatsApp to book", with no billing mention to visitors. Both switches go through the data-refresh render in FR-PL-012 (10A, CEO-A1, R11). | M | P1 |
| FR-TW-013 | Custom 404 page in theme. | S | P1 |

### Super Admin (was 04 §7)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-SA-040 | Theme catalog: register theme versions, mark deprecated; preview with sample data. A new theme stays hidden until its Lighthouse, axe and screen-reader checks pass (CEO-S3). Every theme is available to every tenant (D1). The catalog shows each theme's business case. Releasing a new theme package (FR-TA-020a) is a catalog action: no migration and no platform change beyond deploying the package (00 §C22). | M | P1 |

### Platform services (was 04 §8)

| ID | Requirement | Pri | Phase |
|----|-------------|:---:|:---:|
| FR-PL-030 | Media pipeline: virus scan, strip EXIF location data, generate responsive variants (WebP/AVIF + JPEG fallback; widths 320/640/1024/1600/2400), store in S3, serve via CDN. Stored media and files count toward the tenant's server storage units (FR-PL-067, Pricing Rule #3). | M | P1 |

## User stories

Approval and build status are in [BACKLOG.md](../../BACKLOG.md). A story tagged **Draft, not approved** is not approved yet.

<!-- E2 · Site builder and preview -->
**US-2.1 Pick and switch themes** (FR-TA-020, FR-TA-021)
As a tenant owner, I want to try different themes with my own content so that I pick the one that suits my brand.
- **Given** I've entered hero text and uploaded 6 gallery images, **when** I switch from theme "Loft" to theme "Metro", **then** the preview shows the same content in the new layout within 2 seconds and nothing is lost.
- **Given** theme "Metro" doesn't support video hero, **when** I switch to it with a video hero set, **then** I'm told the video will show as its poster image, and switching back restores the video.
- **Given** my booking app is live, **when** I switch from "Loft" to "Metro" and publish, **then** the booking app keeps the same layout and screens and shows only my branding (FR-BA-045, added v0.6).

<!-- E2 · Site builder and preview -->
**US-2.2 Set brand colours safely** (FR-TA-022)
As a tenant owner, I want to use my brand colours so that the site looks like my business, without making text unreadable.
- **Given** I set primary colour `#FFE600` (yellow), **when** the system derives the colour roles, **then** any role that fails contrast (4.5:1 text, 3:1 UI components) in light or dark mode has its lightness adjusted automatically, and I see a before/after of the change (23A).
- **Given** I set valid colours, **when** I open the preview, **then** buttons, links and headers use those colours on both website and booking app.
- **Given** I set the background colour to `#1E2A38` (dark navy), **when** the system derives the roles, **then** text, links and buttons on it pass contrast (adjusted, with a before/after, if needed), and the preview of both the website and the booking app shows the navy background (added v0.6, 00 §C20).
- **Given** I choose the font pair "Courtyard A", **when** I open the booking app preview, **then** its headings and text use that pair, and prices stay in tabular figures (added v0.6, D19).

<!-- E2 · Site builder and preview -->
**US-2.3 Edit sections** (FR-TA-023, FR-TA-024)
As a tenant owner, I want to turn sections on and off and edit them through simple forms so that I don't need a designer.
- **Given** the Testimonials section is enabled with no testimonials, **when** I try to publish, **then** the pre-publish check suggests disabling it or adding at least one.
- **Given** I upload a gallery image without alt text, **when** I save, **then** I'm shown a suggested alt text that I must confirm or edit.
- **Given** I disable the FAQ section, **when** I preview, **then** FAQ is not in the page or the navigation.

<!-- E2 · Site builder and preview -->
**US-2.4 Preview on devices** (FR-TA-027, FR-TA-028)
As a tenant owner, I want to see my site on desktop and mobile before it goes live so that I'm confident it looks right.
- **Given** I'm in the builder, **when** I toggle "Mobile", **then** the preview renders at 390 px width with the mobile nav and one floating Book bar with a WhatsApp icon (3A).
- **Given** I click "Share preview", **when** my partner opens the link on their phone within 7 days, **then** they see the draft site and booking app, with a "Preview, not live" ribbon, and can't make real payments.

<!-- E2 · Site builder and preview -->
**US-2.9 Rebrand my site and booking app after going live** (FR-TA-022, FR-TA-022a, FR-TA-044) · Added v0.6 · **Draft, not approved**
As a tenant owner, I want to change my logo, colours and background at any time after my site is live so that my website and booking app always match my current brand.
- **Given** my site is live, **when** I upload a new logo and change the background colour, **then** the live website and booking app don't change until I publish, and the preview shows the change on both.
- **Given** I publish those changes, **when** the publish finishes, **then** the website and the booking app both show the new logo and background within about 2 minutes, with no SSPL review.
- **Given** I don't like the result, **when** I roll back to the previous version, **then** the website and the booking app both show the old logo and background again.
- **Given** I'm a Manager without "Website editor", **when** I open Branding, **then** I can see it but not change it.

<!-- E2 · Site builder and preview -->
**US-2.10 Choose a theme made for my kind of space** (FR-TA-020, FR-TA-020a, FR-SA-040) · Added v0.6 · **Draft, not approved**
As the owner of a managed-office business, I want a theme built around tours and private cabins so that my site sells the way my business does.
- **Given** I open the theme picker, **when** it loads, **then** I see Loft, Metro, Courtyard, Campus and Suite, each with the kind of space it's made for and a preview with my own content.
- **Given** I preview Suite, **when** the first screen shows, **then** "Book a tour" is the primary action and my cabins come first in Spaces & Pricing.
- **Given** I switch from Suite to Campus, **when** the preview loads, **then** the same content shows in Campus's section order, and content in sections that Campus hides by default is still saved.
- **Given** SSPL deploys a sixth theme package that hasn't passed its checks, **when** I open the picker, **then** it isn't listed; once SSPL releases it, it is listed and nothing on my site changes.

<!-- E2 · Site builder and preview -->
**US-2.5 Edit a draft in the builder** (FR-TA-035, FR-TA-036, FR-TA-040) · **Draft, not approved**
As an owner, I want to edit sections beside a live preview so that I can see changes before anyone else does.
- **Given** I'm in the builder on desktop, **when** I click a section in the preview, **then** its form opens on the right and the left list shows it selected.
- **Given** the hero heading allows 12 words, **when** I type a 13th, **then** the counter shows I'm over the limit.
- **Given** I edit my live site, **when** I haven't published, **then** visitors see no change and "Draft saved · Not live" shows beside Publish.

<!-- E2 · Site builder and preview -->
**US-2.6 Make a strong first screen** (FR-TA-033, FR-TA-034) · **Draft, not approved**
As a visitor, I want to know at once what this space is and how to book so that I don't leave.
- **Given** any theme, **when** the home page loads, **then** the first screen shows the logo, a heading with brand and area, one Book or Tour button and a price-from or rating line.
- **Given** an owner's photo is light behind the heading, **when** the theme puts text over it, **then** a solid scrim keeps the text at 4.5:1 or better.
- **Given** a video hero, **when** it plays, **then** there is a pause button and a poster image.

<!-- E2 · Site builder and preview -->
**US-2.7 Add pages, search settings and analytics** (FR-TA-025 S, FR-TA-026, FR-TW-011) · **Draft, not approved**
As an owner, I want my own pages and tracking so that I can market my space.
- **Given** I add a page "Events", **when** I publish, **then** it appears in the navigation with its title and share image.
- **Given** I add a Meta Pixel ID, **when** a visitor arrives, **then** a consent banner shows and the pixel loads only after consent.
- **Given** I add no tracking IDs, **when** a visitor arrives, **then** there is no consent banner.

<!-- E2 · Site builder and preview -->
**US-2.8 Upload photos that load fast** (FR-PL-030) · **Draft, not approved**
As an owner, I want to upload photos straight from my phone so that I don't have to resize them.
- **Given** I upload a large photo with location data, **when** it is processed, **then** visitors get resized copies with the location data removed.
- **Given** a file fails the virus scan, **when** processing ends, **then** it is rejected and never shown.
- **Given** my stored files grow, **when** storage is counted, **then** they count towards my storage units.

<!-- E3 · Publishing, versions and domains -->
**US-3.4 A fast website that search engines find** (FR-TW-001, 002, 003, 007, 008, 010 S, 013 S, FR-TA-050, FR-PL-011 S, FR-PL-090) · **Draft, not approved**
As an owner, I want my site to load quickly and rank so that customers find me.
- **Given** my site is published, **when** a visitor opens my subdomain or domain, **then** they get a ready-made page in my branding with "Powered by Cowos" last in the footer.
- **Given** a search engine reads a page, **when** it does, **then** it finds the title, description, canonical address, share tags, business data, sitemap and robots file. A Trial tenant's subdomain says `noindex`.
- **Given** I change a price, **when** a few minutes pass, **then** the site shows it without my publishing, with "Prices confirmed at checkout".
- **Given** a wrong address on my site, **when** a visitor opens it, **then** they see a not-found page in my theme.
- **Given** the settings page, **when** I look, **then** my Cowos website and booking addresses (`<slug>.sites.scrimpifysoftware.com` and `<slug>.booking.scrimpifysoftware.com`) are always shown.

<!-- E3 · Publishing, versions and domains -->
**US-3.5 Reach the space from the website** (FR-TW-004, FR-TW-005, FR-TW-006, FR-TW-009) · **Draft, not approved**
As a visitor, I want to book, call or write from any page so that I can act when I decide.
- **Given** I press Book on the meeting room, **when** the booking app opens, **then** that product is already selected.
- **Given** I send the contact form, **when** it is accepted, **then** it is saved in the space's Enquiries list and the space is told by email and WhatsApp (US-7.4; leads are Phase 2, C27). A bot filling the hidden field is rejected.
- **Given** I'm on a phone, **when** I scroll, **then** one floating Book bar with a WhatsApp button shows, and nothing else floats.
## Related

- Changes: [C20](../changes/C20-change-any-part-of-the-brand-at.md), [C22](../changes/C22-five-structural-website-themes-for-different-kinds.md), [C27](../changes/C27-leads-plans-and-billing-in-tenant-admin.md), [C31](../changes/C31-all-urls-on-scrimpifysoftware-com.md)
- Non-functional requirements (in [07](../07-non-functional-requirements.md)): NFR-PERF-03

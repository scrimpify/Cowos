---
# gstack: design-md-format=spec
name: Cowos
description: Each app has its own look (owner, 2026-12-17). Tenant Admin and the Cowos marketing site share "Ink and teal" - Plus Jakarta Sans, deep ink-green, a warm paper ground, white panels, one teal accent and an amber signal - so an owner moves from the marketing site into sign-up and Tenant Admin without a visual break. Super Admin is "Dense and professional" - compact Inter, a cool grey ground, a navy sidebar and one blue accent. The booking app and tenant websites wear the tenant's brand. Both stay quiet enough that each coworking space's own brand is the loudest thing on every tenant screen.
colors:
  # Super Admin ("Dense and professional"). Light / dark pairs.
  # Tenant Admin and the marketing site use the "ta-" set below (2026-12-17).
  ground: "#F7F8FA"
  ground-dark: "#0B1220"
  surface: "#FFFFFF"
  surface-dark: "#1A1D20"
  sunken: "#EEF0F4"
  sunken-dark: "#0D0F10"
  text: "#111827"
  text-dark: "#E7EAE8"
  text-muted: "#5B6473"
  text-muted-dark: "#A0A8A5"
  border: "#E1E4EA"
  border-dark: "#2D3236"
  border-strong: "#C9CED8"
  border-strong-dark: "#6A726E"
  primary: "#2457D6"
  primary-dark: "#8AA9F2"
  primary-tint: "#EAF0FD"
  nav: "#0B1B3A"
  on-primary: "#FFFFFF"
  on-primary-dark: "#0B1220"
  primary-hover: "#1C46B0"
  primary-hover-dark: "#B5C8F7"
  accent: "#F2B134"
  accent-dark: "#E5B520"
  on-accent: "#1A1D1F"
  on-accent-dark: "#121416"
  success: "#17703F"
  success-dark: "#5CC48A"
  success-tint: "#E3F2E8"
  success-tint-dark: "#16291E"
  warning: "#8F5600"
  warning-dark: "#E8A93A"
  warning-tint: "#FFF1D6"
  warning-tint-dark: "#2B2213"
  error: "#B3261E"
  error-dark: "#F2867D"
  error-tint: "#FBE6E4"
  error-tint-dark: "#2E1716"
  info: "#1F4CC0"
  info-dark: "#7FB0EA"
  info-tint: "#E4EEF9"
  info-tint-dark: "#15212F"
  # Text links in content (design review 5, DR5-3A)
  link: "#1F4CC0"
  link-dark: "#7FB0EA"
  link-visited: "#6A4C93"
  link-visited-dark: "#B9A3DC"
  # Seat map (fixed; never from the tenant palette; DR3-10A, DR4-1A)
  seat-bg: "#FFFFFF"
  seat-bg-dark: "#1A1D20"
  seat-free: "#4A545E"
  seat-free-dark: "#A9B3BC"
  seat-picked: "#2457D6"
  seat-picked-dark: "#8AA9F2"
  seat-on-picked: "#FFFFFF"
  seat-on-picked-dark: "#121416"
  seat-booked: "#858C93"
  seat-booked-dark: "#727A82"
  seat-on-booked: "#FFFFFF"
  seat-on-booked-dark: "#121416"
  seat-out-of-service: "#4A545E"
  seat-out-of-service-dark: "#A9B3BC"
  partition: "#111827"
  partition-dark: "#E7EAE8"
  # Check-in result (DR4-6A); same in both modes, white text
  checkin-ok: "#0E7A3E"
  checkin-no: "#B42318"
  on-checkin: "#FFFFFF"
  # Tenant Admin, "Ink and teal" (owner decision 2026-12-17). Light mode; dark pairs still to be designed.
  ta-ground: "#F6F4EF"
  ta-surface: "#FFFFFF"
  ta-soft: "#F4F2ED"
  ta-sunken: "#ECE9E2"
  ta-text: "#17201D"
  ta-ink: "#12302B"
  ta-text-muted: "#5E6A65"
  ta-text-faint: "#8D9792"
  ta-border: "#E7E3DA"
  ta-border-strong: "#D3CEC3"
  ta-input-border: "#8F897D"
  ta-primary: "#0F766E"
  ta-primary-hover: "#0B5F58"
  ta-primary-tint: "#E2F1EE"
  ta-primary-soft: "#F0F8F6"
  ta-on-primary: "#FFFFFF"
  ta-signal: "#E8A33D"
  ta-signal-tint: "#FCF1DE"
  ta-on-signal: "#12302B"
  ta-nav: "#12302B"
  ta-nav-text: "#B7C9C3"
  ta-nav-muted: "#7F9890"
  ta-success: "#137537"
  ta-success-tint: "#E5F4EA"
  ta-warning: "#9A5B00"
  ta-warning-tint: "#FDF1DC"
  ta-error: "#B42318"
  ta-error-tint: "#FCEBE9"
  ta-info: "#1D5FAF"
  ta-info-tint: "#E6EFFA"
typography:
  display:
    fontFamily: Inter
    fontWeight: 600
    fontSize: clamp(2rem, 5vw, 3.5rem)
    lineHeight: 1.05
    letterSpacing: -0.03em
  h1:
    fontFamily: Inter
    fontWeight: 600
    fontSize: 1.375rem
    lineHeight: 1.2
  h2:
    fontFamily: Inter
    fontWeight: 600
    fontSize: 1rem
    lineHeight: 1.3
  body:
    fontFamily: Inter
    fontWeight: 400
    fontSize: 0.875rem
    lineHeight: 1.45
  small:
    fontFamily: Inter
    fontWeight: 400
    fontSize: 0.8125rem
    lineHeight: 1.45
  label:
    fontFamily: Inter
    fontWeight: 600
    fontSize: 0.75rem
    letterSpacing: 0.01em
  money:
    fontFamily: Inter
    fontWeight: 600
    fontFeature: tnum
  mono:
    fontFamily: IBM Plex Mono
    fontWeight: 500
    letterSpacing: 0.08em
  # Tenant Admin (2026-12-17)
  ta-h1:
    fontFamily: Plus Jakarta Sans
    fontWeight: 700
    fontSize: 1.625rem
    lineHeight: 1.2
    letterSpacing: -0.02em
  ta-h2:
    fontFamily: Plus Jakarta Sans
    fontWeight: 700
    fontSize: 1.1875rem
    lineHeight: 1.3
    letterSpacing: -0.015em
  ta-h3:
    fontFamily: Plus Jakarta Sans
    fontWeight: 700
    fontSize: 1rem
    lineHeight: 1.35
  ta-body:
    fontFamily: Plus Jakarta Sans
    fontWeight: 400
    fontSize: 0.90625rem
    lineHeight: 1.55
  ta-small:
    fontFamily: Plus Jakarta Sans
    fontWeight: 400
    fontSize: 0.8125rem
    lineHeight: 1.45
  ta-label:
    fontFamily: Plus Jakarta Sans
    fontWeight: 600
    fontSize: 0.8125rem
  ta-money:
    fontFamily: Plus Jakarta Sans
    fontWeight: 700
    fontFeature: tnum
rounded:
  sm: 6px
  md: 8px
  lg: 10px
  xl: 14px
  full: 9999px
  # Tenant Admin (2026-12-17)
  ta-sm: 8px
  ta-md: 10px
  ta-lg: 14px
  ta-xl: 18px
spacing:
  xs: 4px
  sm: 8px
  smd: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  target: 44px
  row: 56px
  row-dense: 36px
components:
  ta-button-primary:
    backgroundColor: "{colors.ta-primary}"
    textColor: "{colors.ta-on-primary}"
    rounded: "{rounded.ta-md}"
    height: 40px
  ta-button-secondary:
    backgroundColor: "{colors.ta-surface}"
    textColor: "{colors.ta-text}"
    borderColor: "{colors.ta-border-strong}"
    rounded: "{rounded.ta-md}"
    height: 40px
  ta-input:
    backgroundColor: "{colors.ta-surface}"
    borderColor: "{colors.ta-input-border}"
    rounded: "{rounded.ta-md}"
    height: 40px
  ta-panel:
    backgroundColor: "{colors.ta-surface}"
    borderColor: "{colors.ta-border}"
    rounded: "{rounded.ta-lg}"
  ta-list-row:
    backgroundColor: "{colors.ta-surface}"
    borderColor: "{colors.ta-border}"
    height: 60px
  ta-dialog:
    backgroundColor: "{colors.ta-surface}"
    rounded: "{rounded.ta-xl}"
    shadow: 0 1px 2px rgba(18,48,43,.05), 0 10px 30px rgba(18,48,43,.10)
  ta-sidebar:
    backgroundColor: "{colors.ta-nav}"
    textColor: "{colors.ta-nav-text}"
    width: 248px
  ta-topbar:
    height: 64px
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 34px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    borderColor: "{colors.border-strong}"
    rounded: "{rounded.md}"
  button-danger:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.error}"
    borderColor: "{colors.error}"
    rounded: "{rounded.md}"
  input:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border-strong}"
    rounded: "{rounded.md}"
    height: "{spacing.target}"
  link:
    textColor: "{colors.link}"
    textDecoration: underline 1px
    textUnderlineOffset: 3px
  link-visited:
    textColor: "{colors.link-visited}"
  list-row:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    height: "{spacing.row}"
  sheet:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    shadow: 0 8px 24px rgba(16,18,20,.16)
  seat-cell:
    backgroundColor: "{colors.seat-bg}"
    borderColor: "{colors.seat-free}"
    rounded: "{rounded.sm}"
    borderWidth: 2px
  seat-partition-edge:
    borderColor: "{colors.partition}"
    borderWidth: 4px
  type-chip:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border-strong}"
    rounded: "{rounded.sm}"
    height: 40px
  floor-tab-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
  checkin-result-ok:
    backgroundColor: "{colors.checkin-ok}"
    textColor: "{colors.on-checkin}"
  checkin-result-no:
    backgroundColor: "{colors.checkin-no}"
    textColor: "{colors.on-checkin}"
---

# Cowos

## Overview

**Tenant Admin, "Ink and teal" (owner decision 2026-12-17):** calm and warm. A deep ink-green sidebar, a warm paper ground, white panels with a 1px border, one teal accent and an amber signal for counts and attention, in Plus Jakarta Sans. Rounded but square-ish controls (10px), underlined tabs, tinted selections. The owner chose it after using the prototype redesign of 2026-12-16 (commit 889a19c); it replaces "Dense and professional" in Tenant Admin only. Its values are the `ta-` tokens above and the **Tenant Admin** notes in each section below; where a section says nothing about Tenant Admin, its rule applies to Tenant Admin too.

**Booking app structure, "Soft app" (owner decision 2026-12-17):** a friendly phone app that wears the tenant's brand (D19). Colours, fonts, the button corner and light or dark all come from the tenant's published brand; the structure below is the same for every tenant. Rounded white cards with a soft shadow on the tenant's background, a 720px column, 16px body text, 46px buttons and 48px inputs, rounded chips and tags, a translucent top bar and a four-tab bottom bar. Seat, check-in and status colours stay fixed. It replaces the flat "plain rows" booking app of Design Reviews 1 to 4 (see the Decisions Log).

**Cowos marketing site, "Ink and teal" (owner decision 2026-12-17):** the marketing site uses the Tenant Admin `ta-` tokens and Plus Jakarta Sans, so the owner's first look at Cowos is the same product they will work in. It is a Persuade surface, so it is roomier than Tenant Admin: 16px body, large tight display headings, ink-green bands for the header, dark sections and the footer, real photos of coworking spaces, teal for every action, amber only as a fill. Every page is written for a coworking owner who is not technical: one idea per section, plain words, prices with "+ GST", and one clear next step.

**Creative North Star (Super Admin):** Dense and professional: a compact, data-first workspace in the manner of a modern SaaS dashboard. Flat white panels on a cool grey ground, small Inter type, a navy sidebar and one blue accent, with no colour personality beyond that so the tenant's brand owns every screen it appears on. (Revised 2026-12-09 after the Plaster and Ink, terracotta, signage and light-and-airy looks were tried in the prototypes and the owner chose this direction.)

**The one thing to remember:** "It looks like my own brand." Every decision below is tested against it (owner answer, design consultation 2026-11-30).

**Product context:** SSPL's white-label website + booking app platform for independent coworking spaces in India (₹ with GST, UPI via Razorpay, WhatsApp/SMS/email). Peers: Nexudus, OfficeRnD, Cobot. Requirements: `docs/requirements/`, design decisions: `docs/designs/cowos-platform-v1.md` (Design Reviews 1 to 4).

**Mode per surface:**
- Tenant Admin: Operate. Owners, managers, front desk; phones first for front-desk screens (26A), tablet/desktop for builders.
- Booking app: Operate, one structure for every tenant, wearing the tenant's branding: logo, colours, background colour and font pair (D19, replaces the 16A theme shell). Customer-facing, speaks as the tenant (29A).
- Tenant websites: Persuade, from 5 structural themes, each made for one kind of coworking business: Loft, Metro, Courtyard, Campus and Suite, all at launch (D18). More are added as theme packages (design doc "Revision 3").
- Super Admin: Operate, internal.
- Cowos marketing site: Persuade. The only surface with Cowos's own voice.

**Reference sites:** none; competitive research was skipped by the owner.

**Key characteristics:**
- Super Admin: cool grey ground, white panels with a 1px border and no shadow, a navy sidebar. Tenant Admin and marketing: warm paper ground, white 14px panels with a 1px border, an ink-green sidebar. The only strong colour on a tenant surface is the tenant's.
- Super Admin and Tenant Admin: plain rows and columns inside flat panels, never stacked card grids (32A). Booking app (2026-12-17): rounded cards are allowed; Home shows product photo cards (16:10) in a one- to three-column grid, and My bookings shows one card per booking.
- Super Admin: compact, 14px body, 34px controls, 52px top bar. Tenant Admin: 14.5px body, 40px controls (44px tap targets on phones), 64px top bar, 248px sidebar. Booking app: 16px body, 46px buttons, 48px inputs, 40px chips.
- Money is always tabular and always says whether GST is included.
- Codes and seat labels are set in IBM Plex Mono so 0/O and 1/I/l never get confused.
- One warm fill marks Cowos itself: marigold on Super Admin, the amber `ta-signal` in Tenant Admin and on the marketing site (count badges, the trial meter, the active builder tool).

## Colors

**Strategy:** Restrained. Cool neutrals, a navy sidebar, one blue primary, one marigold fill accent, standard semantic colours.

**Light or dark:** Light is the default on every surface: owners and staff work in daylit lobbies and customers book on phones outdoors. Dark mode follows the device setting on Tenant Admin, Super Admin and the booking app (23A requires both). Dark surfaces step up in lightness for each layer (ground #121416, surface #1A1D20) rather than inverting; the primary lightens to #8AA9F2.

**Platform primary is blue (#2457D6).** Buttons, the selected floor tab and focus outlines on Cowos's own surfaces use `primary`; the Tenant Admin sidebar and phone bottom navigation use `nav` navy (#0B1B3A). Focus rings are a 2px outline with 2px offset.

**Tenant Admin colours (2026-12-17).** Primary is teal `ta-primary` #0F766E (5.47:1 with white, both as button fill and as text on white). The sidebar is ink-green `ta-nav` #12302B with `ta-nav-text` (8.2:1) and `ta-nav-muted` (4.6:1). Counts, the trial meter and the brand tile use the amber `ta-signal` #E8A33D behind ink (6.6:1); amber is a fill, never text and never a warning. Selected rows, chips and hover states use `ta-primary-tint` and `ta-primary-soft`; primary text on the tint is 4.7:1. Focus is a 3px ring of the primary at 35% with 2px offset. Inputs use `ta-input-border` #8F897D (3.5:1 on white, 3.2:1 on the ground) so their edges meet the 3:1 rule; `ta-border-strong` is for button outlines and dividers only. `ta-text-faint` (3.0:1) is for icons and placeholders, never for text that must be read. Semantic text on its tint: success 5.1:1, warning 4.9:1, error 5.7:1, info 5.5:1. The owner's colour, when set, replaces the teal as below; the teal is the default.

**Tenant Admin wears the owner's colour (risk R1, approved 2026-11-30).** In Tenant Admin, primary buttons, the selected navigation item, switches and focus rings use the owner's derived `primary` role from 23A (OKLCH derivation, 4.5:1 text and 3:1 UI checked in both modes, lightness auto-adjusted). Exception: when the owner's colour is saturated (chroma high enough to read as a signal) and its hue is within 20° of error red or success green, Tenant Admin falls back to ink and the owner's website and booking app still use their colour. Super Admin and the marketing site always use the platform blue.

**Booking app colour.** All colour roles come from the tenant's branding tokens (23A), the owner's background colour included (pack 00 §C20), except the fixed seat-state, check-in and semantic tokens. On the seat picker the tenant colour appears only on the sticky bar's button (DR3-10A): picked seats, cabins and rooms, their hover and the legend use the fixed `seat-*` tokens. Offer cards may use a tint of the tenant colour; no gradients on buttons.

**Marigold (`accent`) is a fill, never text.** It sits behind ink text (10.1:1) for the Cowos mark, the active builder tool and marketing emphasis. It never signals a warning; warnings use `warning`.

**Seat states are fixed (DR3-10A, DR4-1A).** Free: 2px `seat-free` outline. Picked: `seat-picked` fill with a check. Booked: `seat-booked` fill with a person icon (3.4:1 light, 3.9:1 dark against the seat background). Out of service: 45° hatch in `seat-out-of-service`. A seat's colour shows only its state; seat type shows as 4px `partition` edges (none, 1, 2 or 3 sides) plus the label. Type colours are used only inside Tenant Admin.

**Links (DR5-3A).** Text links in content (help lines, messages, marketing, Super Admin) are `link`, always underlined (1px, 3px offset), and `link-visited` once visited (6.1:1 or more on light surfaces, 7.5:1 or more on dark). Rows, tabs, navigation and buttons keep their own styles and are not styled as links. Tenant surfaces use the 23A link role.

**Browser-drawn parts (DR5-4A).** On every platform surface, text selection is a tint of the primary role, the caret and native checkboxes, radios and range inputs use `accent-color` set to the primary role (the owner's colour in Tenant Admin, ink elsewhere), and scrollbars are thin in `border-strong`. Tenant surfaces already follow 23A.

**Check-in result (DR4-6A)** fills the screen with `checkin-ok` (5.4:1 with white) or `checkin-no` (6.6:1), with an icon and words, in both modes.

**Verified contrast (2026-11-30):** text on surface 16.9:1 light / 14.0:1 dark; muted text 6.4:1 / 7.0:1; every semantic text colour is at least 6.0:1 on its surface; `border-strong` reaches 3.0:1 light and 3.2:1 dark for input boundaries.

## Typography

**Tenant Admin face (2026-12-17):** **Plus Jakarta Sans** (weight 400 to 800) for every Tenant Admin heading, label and body line. It has ₹ and tabular figures; the ₹ subset rule below applies to it. Scale: h1 26px (24px on phones), h2 19px, h3 16px, all 700 with slightly tight tracking; body 14.5px with 1.55 line height; small and labels 13px; money 700 with tabular figures. Codes, references and seat labels stay in IBM Plex Mono.

**Platform faces (Super Admin; the marketing site uses Plus Jakarta Sans as Tenant Admin does; verified on Google Fonts 2026-11-30, ₹ glyph checked in each):**
- **Inter** (weight 400 to 700): every platform face, display, titles, UI and body. Chosen for density and legibility at small sizes under any tenant colour. It has tabular figures (`tnum`) and ₹. Display and titles are 600 with tight tracking (-0.02em to -0.03em). Archivo and Public Sans are retired from the platform (2026-12-09).
- **IBM Plex Mono** (weight 400/500): check-in codes, OTP displays, booking references and seat labels in admin lists. It has no ₹ glyph, so it never sets money.
- The booking app's default brand font pair is `pro-a` (Inter), added to the catalogue below; tenants may pick any pair.

**Scale (16px root):** display clamp(32px, 5vw, 56px); h1 22px (booking app 26px); h2 16px; body 14px (booking app 15px); small 13px; label 12px at 600. Headings differ from body by size and tracking, not only weight.

**Money:** always Inter 600 with `font-variant-numeric: tabular-nums`, Indian digit grouping (₹3,18,400), and an explicit GST note ("+ GST", "incl. GST ₹216 ▸").

**Loading:** self-hosted WOFF2, `font-display: swap`, counted against the 300 KB page budget (25A). Google Fonts puts ₹ (U+20B9) in its latin-ext file, not latin, so every face is subset to basic Latin **plus U+20B9** (and the en dash, middle dot and arrows the copy uses). A Latin-only subset would draw ₹ from a fallback font. This refines the "Latin subset by default" wording in 25A.

**Indic scripts (25A):** loaded only when a page contains that script. Platform UI (Phase 3 languages): Noto Sans Telugu and Noto Sans Devanagari.

**Font pair catalogue (25A, amended 2026-12-07, D19).** One shared catalogue: each theme suggests 2 pairs, and the owner may pick any pair. The chosen pair applies to the website and the booking app. Loft and Metro pairs are verified on Google Fonts with ₹; the others are proposed (pack 13 OQ52).

| Theme | Pair | Display | Body | Telugu / Devanagari |
|---|---|---|---|---|
| Loft | A | Big Shoulders 800 (opsz 72), uppercase | Barlow 400/600 | Anek Telugu / Anek Devanagari |
| Loft | B | Anek Latin 800 at width 75 | Anek Latin 400 at width 100 | Anek Telugu / Anek Devanagari (width matched) |
| Metro | A | Schibsted Grotesk 700 | Hind 400/600 | Hind Guntur / Hind |
| Pro | A | Inter 600 | Inter 400/500 | Noto Sans Telugu / Noto Sans Devanagari |
| Metro | B | Red Hat Display 700 | Red Hat Text 400/500 | Noto Sans Telugu / Noto Sans Devanagari |
| Courtyard | A | Alegreya Sans 800 | Alegreya Sans 400/500 | Noto Sans Telugu / Noto Sans Devanagari (proposed) |
| Courtyard | B | Mukta 700 | Mukta 400/500 | Noto Sans Telugu / Mukta (proposed) |
| Campus | A | Bricolage Grotesque 800 | Karla 400/600 | Noto Sans Telugu / Noto Sans Devanagari (proposed) |
| Campus | B | Sora 700 | Hind 400/600 | Hind Guntur / Hind (proposed) |
| Suite | A | Libre Franklin 700 | Libre Franklin 400 | Noto Sans Telugu / Noto Sans Devanagari (proposed) |
| Suite | B | Instrument Sans 700 | Instrument Sans 400 | Noto Sans Telugu / Noto Sans Devanagari (proposed) |

The proposed pairs must be checked on Google Fonts for the ₹ glyph and their Indic companions, and approved in the v0.6 design review before week 16. In the booking app the owner's display face sets headings and the body face sets text; money stays in Inter with tabular figures.

## Layout

- **Breakpoints:** 390 / 768 / 1280 (26A). Phone screens are designed at 390px first.
- **Booking app (2026-12-17):** one centred column up to 720px with 18px side padding; a sticky translucent top bar (back, title, help); a sticky four-tab bottom bar (Home, Book, Bookings, Profile) with the active tab in the tenant colour on a tint; on booking steps a sticky bottom bar with the summary and one full-width button; sheets rise from the bottom (24px top corners). Home: a greeting, offers, then product photo cards, one column on phones and up to three on wide screens.
- **Tenant Admin (2026-12-17):** a 248px ink-green left sidebar (brand tile, branch switcher, navigation, trial meter and the signed-in person at the foot), a 64px top bar on the paper ground with search and notifications, content up to 1280px with 32px side padding (16px on phones). List rows are at least 60px; buttons and inputs 40px (34px small, 46px large). Below 900px the sidebar becomes a white bottom navigation with five items, the active one in teal, and every tap target is at least 44px. Tabs are underlined text tabs.
- **Apps:** strict columns, plain rows. Super Admin rows and controls are compact (34px controls, 36px section rows) on desktop; on phones every tap target is at least 44px and list rows wrap so names never squeeze. Desktop admin: 216px navy left navigation, content up to 1200px. Phone admin: navy bottom navigation. The website builder is three columns (230 / flexible / 320px) above 960px and stacks below it.
- **Spacing rhythm:** 4px base; 16px gutters on phones, 24px on tablet, 32px on desktop; 24 to 48px between groups, 8 to 12px inside a group.
- **Marketing:** editorial; asymmetric first screen with the "0% commission" headline, one supporting line and "Start free trial" on the left, and one sample monthly figure on the right, then one comparison table (DR3-1A as amended by DR5-1A). The figure is the comparison table's middle row from the same SlabCalculator, labelled "Sample" in words ("Sample: a 60-seat space on the Usage plan, about ₹X a month + GST"); it never claims a real tenant paid it. No feature-icon grid.
- **Tenant themes** follow their own density (24A) but must meet the theme contract below.

## Elevation & Depth

**Tenant Admin (2026-12-17):** flat panels with 1px borders; dialogs, popovers, menus and the toast use the soft ink shadow `0 1px 2px rgba(18,48,43,.05), 0 10px 30px rgba(18,48,43,.10)`; the primary button has a 1px shadow and a faint inner highlight; the selected item of a segmented control has a 1px shadow. Nothing else has a shadow.

**Booking app (2026-12-17):** cards, lists and the floor and segment tracks use a soft shadow `0 1px 2px rgba(16,24,32,.04), 0 10px 30px -16px rgba(16,24,32,.18)`; a product card lifts 2px and its photo zooms 3% on hover (pointer devices only, never on touch, 250ms at most, instant with reduced motion); sheets use `0 -12px 40px rgba(0,0,0,.2)`; the top and bottom bars are translucent with a blur.

**Super Admin and marketing:** flat (marketing follows the Tenant Admin rule above for dialogs). Depth comes from 1px borders and tint steps (ground, surface, sunken). The only shadow is on sheets, dialogs, popovers and menus: `0 8px 24px rgba(16,18,20,.16)` light, `rgba(0,0,0,.5)` dark. No glow, no frosted glass, no shadow on panels, rows or buttons.

## Shapes

**Tenant Admin (2026-12-17):** 6px for status tags; 8px for small buttons, chips and menu items; 10px for buttons, inputs, alerts, navigation items and segmented controls; 14px for panels and cards; 18px for dialogs. Count badges and avatars are round.

**Booking app (2026-12-17):** the tenant's button corner (`--radius`, 12px by default) for buttons and inputs; 16px for banners, notes, offers and segmented tracks; 20px for cards and lists; 24px for sheet tops and the confirmation image; chips, tags, toggles and the active bottom-tab marker are fully rounded. Seat cells stay 8px.

**Marketing:** the Tenant Admin radii (10px buttons and inputs, 14px panels and photos). **Super Admin:** radius hierarchy 6px for seat cells, chips, segmented-control items and status tags; 8px for buttons, inputs and tabs; 10px for panels and photo cards; 14px for sheets and dialogs. No pill buttons; `full` is for avatars, switch thumbs and radio dots only. Nested radius = outer radius minus the gap.

## Components

Base: shadcn/ui on Radix, React + TypeScript, CSS-variable tokens (08 §3, §9). Every component ships loading, empty, error, success and partial states where they apply (13A, DR4-3A), with Playwright empty and error cases.

- **Button:** primary (teal or the owner's colour in Tenant Admin, platform blue in Super Admin), secondary (outlined), ghost, danger (outlined red), and in Tenant Admin a dark ink button. 40px high in Tenant Admin (34px small, 46px large) and the booking app, 34px in Super Admin, at least 44px on phones. Hover darkens 15%; focus-visible 2px outline with 2px offset; pressed uses the 23A pressed role; disabled at 45% opacity with the reason in text where a limit applies (DR3-6A).
- **Input:** 40px in Tenant Admin with 1px `ta-input-border`, 48px in the booking app, 34px in Super Admin with 1px `border-strong` (44px on phones everywhere); focus outline in the primary role, error border plus a linked message (`aria-describedby`). OTP: in the booking app six digit boxes, the first with `autocomplete="one-time-code"` so a pasted or auto-filled code fills all six (2026-12-17, replaces the single input of 27A); one input elsewhere. The check-in code is six large digit boxes on a number keypad that submits on the sixth digit (DR4-6A).
- **Icons (DR5-2A):** Lucide (ISC licence, the shadcn/ui default), 2px stroke, 20px in rows and buttons, 24px in navigation. Amenities and navigation always pair the icon with a text label. Seat-state icons (check, person) are filled shapes drawn at 16px or more. A missing amenity icon is drawn in the same grid and stroke, never taken from another set.
- **List row:** title 14px/600, secondary line 13px muted, trailing action or status tag. Status tags are text on a tint, never colour alone.
- **Alert / inline message:** tint background, icon, bold first clause, one next action (29A).
- **Switch, radio group, tabs, sheet, dialog, menu, toast:** shadcn/Radix defaults with these tokens. Prefer a sheet or inline panel to a modal (DR3-14A).
- **SeatGrid** (builder and picker modes): seat cell at least 32px in the builder (DR3-11A), picked only at a 44px target in the picker (DR3-12A); states and partition edges as in Colors; motion only as in Motion.
- **Segmented control:** a `sunken` track with 3px padding; the selected item is white with a 1px `border-strong` ring (Super Admin) or a 1px shadow (Tenant Admin).
- **ToolPalette:** bottom bar on phones (Desk, Cabin, Room, Aisle, Wall, Entrance, Label, Select), 44px buttons; the active tool is an `accent` fill with ink icon.
- **FloorTabs:** equal-width tabs with free counts ("1st · 9 free"); selected is ink fill. Keyboard and screen reader (DR5-5A): `role="tablist"`, arrow keys move between floors, Enter or Space selects, each tab reads "1st floor, 9 seats free".
- **TypeChip:** partition shape, name, price; acts as legend, highlighter and chooser (DR4-2A); selected has a 2px ink border. Keyboard and screen reader (DR5-5A): toggle buttons with `aria-pressed`, at most one pressed and all may be off, each reading "Cubicle, ₹650 a day, partition on 3 sides"; the sticky bar's text is announced through a polite live region when it changes.
- **StickyBar:** summary line plus one full-width button in the tenant colour, stating what is booked and the price ("Continue with B4 · ₹650").
- **PublishCheckSheet** (DR3-5A), **PlanRow** (DR3-2A), **ComparisonTable** (DR3-1A, cheaper cell tagged "Lower"), **CheckinResult** (full-screen fill, icon, name, seat, time, "Next customer"), **DeskPass** (17A: large QR, name with last initial, date and time, seat, tenant logo).
- **Badge (30A):** "Powered by Cowos" text link with a 12px mark, theme footer text colour at 4.5:1, 44px tap height, rendered by the platform so themes and custom CSS cannot hide it.
- **SeatSheet** (pack 00 §C21, FR-BA-013b): bottom sheet on phones, side panel from 768px. Photo strip at 4:3 with swipe and a count ("1 / 3"); tap for full screen with alt text. Then the label in IBM Plex Mono ("E3"), floor and type, tags as text, the price in Inter tabular, and one full-width "Pick this seat" button in the tenant colour. A booked seat shows its state tag and no button. With no photo: details only, no placeholder art. Photos load when the sheet opens.
- **PhotoField** (builder, FR-TA-068m): up to 5 thumbnails in order, with Move up / Move down buttons and drag; alt text under each; "Add photos to <n> seats" when several seats are selected; the limit message at 5.

**Theme contract (every tenant theme must meet):** the 23A colour roles in light and dark; the 3A first screen (logo, H1 with brand and area, one primary CTA, one proof line, one floating Book bar on mobile); a manifest with its business case, all 12 section types in order, its hero, primary action, spaces layout, density and 2 suggested font pairs (FR-TA-020a); CSS that reads only the branding tokens, the owner's background colour included, with no colour or font of its own; nothing exported for the booking app (D19); 18A hero rules (solid scrim or split, no gradients); fonts from the shared catalogue with Indic companions; a pass of the shared theme contract test; no hiding of the badge.

## Do's and Don'ts

- Do set every amount with tabular figures and a GST note.
- Do show availability and state as text plus icon, never colour alone ("2 left", "Sold out").
- Do write every customer-facing line as the tenant, with the tenant's WhatsApp as the help route (29A); utility language, no blame, one next action per error.
- Do keep section copy inside the 21A word limits and the banned-phrase list ("vibrant", "unlock", "all-in-one", "welcome to").
- Do test every screen in light and dark at 390px before it is accepted.
- Don't build Tenant Admin or Super Admin screens from stacked cards or card grids (32A); use rows. The booking app may use cards (2026-12-17).
- Don't use the tenant's colour on seats, or a seat colour for seat type.
- Don't use marigold as text or as a warning colour.
- Don't use a monospace for money.
- Don't add autoplay carousels, gradient buttons, decorative blobs, icon-in-circle feature grids or a kicker above headings.

## Motion

- **Approach:** minimal-functional.
- **Easing:** enter ease-out, exit ease-in, move ease-in-out.
- **Duration:** state changes 150ms (hover, switch, tab); sheets 200ms; nothing longer than 250ms in the apps.
- **The authored moments (DR3-16A):** a picked seat fills in 120ms ease-out; a seat lost during OTP pulses its outline twice and scrolls into view; a successful publish shows "Map is live" in the save-status area. Nothing else animates.
- **Reduced motion:** every change is instant; the lost seat gets a static outline.

## Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-11-30 | Initial design system created | /design-consultation from the product brief, Design Reviews 1 to 4 and design knowledge (research skipped); independent Claude subagent proposal compared |
| 2026-11-30 | "It looks like my own brand" is the test for every choice | Owner answer; the platform stays neutral so the tenant brand leads |
| 2026-11-30 | Tenant Admin uses the owner's derived colour, falling back to ink near error red or success green (R1) | Owner chose risk R1; owners see their brand in their own tools |
| 2026-11-30 | Public Sans (UI) + Archivo (display) + JetBrains Mono (codes); superseded 2026-12-09 | Owner did not choose the hyperlegible-face risk (R2); Public Sans is neutral, has ₹ and tabular figures |
| 2026-11-30 | No seat-grid marketing hero (R3) and soft shadows on sheets only (R4 declined) | Owner chose R1 only |
| 2026-11-30 | Font subsets include U+20B9 (₹) | Google Fonts serves ₹ in latin-ext; a Latin-only subset would fall back for ₹ |
| 2026-11-30 | Marketing first screen keeps one sample monthly figure, labelled "Sample", from the comparison table's middle row (DR5-1A) | Design review 5; amends DR3-1A; no claim that a real tenant paid it |
| 2026-11-30 | Lucide icons, 2px stroke, 20/24px, always labelled in amenities and navigation (DR5-2A) | Design review 5; one icon set across the 5 apps |
| 2026-11-30 | Text links: `link` #1F5A99 / visited #6A4C93, underlined (DR5-3A) | Design review 5; links clickable without hover, visited distinct |
| 2026-11-30 | Selection, caret, native controls and scrollbars themed from the primary role (DR5-4A) | Design review 5; no default browser blue next to the owner's colour |
| 2026-11-30 | Floor tabs as an ARIA tab list; type chips as aria-pressed toggles with a live bar (DR5-5A) | Design review 5; closes Design Review 4's Pass 6 gap |
| 2026-11-30 | Theme pairs: Loft A Big Shoulders + Barlow, Loft B Anek Latin, Metro A Schibsted Grotesk + Hind, Metro B Red Hat Display + Text | 25A requires 2 named pairs per theme with Telugu/Devanagari companions; all verified with ₹ |
| 2026-12-07 | 5 structural themes at launch, one per coworking business case: Loft, Metro, Courtyard, Campus, Suite (D18) | Owner decision, pack v0.6 00 §C22; themes are packages in one registry so more can be added |
| 2026-12-07 | One booking app for every tenant; it wears the tenant's logo, colours, background colour and font pair (D19) | Owner decision; replaces the 16A per-theme booking shell |
| 2026-12-07 | Font pairs become one shared catalogue; Courtyard, Campus and Suite pairs proposed, ₹ check pending | Owners pick any pair; pack 13 OQ52 |
| 2026-12-07 | Owner background colour with derived surface, text and border roles; SeatSheet and PhotoField components | Pack v0.6 00 §C20, §C21 |
| 2026-12-17 | Booking app structure is "Soft app": rounded 20px cards with a soft shadow, 16px body, 46px buttons, 48px inputs, rounded chips and tags, photo cards on Home, a card per booking, six OTP boxes | Owner kept the booking app redesign of 2026-12-16 and asked the docs to follow the prototypes. Supersedes for the booking app only: 32A (no cards), 19A's plain-list Home, 27A's single OTP input and the 40px booking app controls above. Colours and fonts still come from the tenant (D19). Fixed in the prototype at the same time: seat colours no longer use the tenant colour, the booked seat is #858C93 (it was #CDD2D8, 1.9:1), the sign-in photos no longer change on their own (20A), floor tabs are an ARIA tab list (DR5-5A), and "Welcome to" is gone (21A) |
| 2026-12-17 | Tenant Admin look is "Ink and teal": Plus Jakarta Sans, ink-green #12302B sidebar 248px, warm #F6F4EF ground, teal #0F766E primary, amber #E8A33D signal, 40px controls, 64px top bar, radii 6/8/10/14/18 | Owner kept the prototype redesign of 2026-12-16 (commit 889a19c) over the 2026-12-09 look. Tenant Admin only; Super Admin and marketing keep "Dense and professional". Two values changed for contrast: input border #8F897D (was #D3CEC3, 1.6:1) and success #137537 (was #15803D, 4.4:1 on its tint). Still to do in the prototype: the owner's colour (R1), dark mode, 44px phone targets, sheets on phones (DR3-14A), the fixed seat colours and the amber active builder tool |
| 2026-12-17 | Each Sprint 2 app has its own look. The marketing site moves to Tenant Admin's "Ink and teal"; Super Admin keeps "Dense and professional"; tenant websites render through the same component as the website builder's preview, so the live site is exactly the builder's sample | Owner asked (2026-12-17) for Tenant Admin and the marketing site to match, everything clear for tenants, the tenant websites to match the builder's samples, and each Sprint 2 app to look different. Supersedes, for the marketing site only, the 2026-12-09 "Dense and professional" look |
| 2026-12-09 | Look revised to "Dense and professional": Inter and IBM Plex Mono, blue #2457D6 primary, navy #0B1B3A sidebar, flat 10px panels, compact controls, radii 6/8/10/14 | Owner rejected four prototype looks (terracotta, signage, light and airy) and chose this direction; prototypes in `prototypes/` implement it. Supersedes the Plaster and Ink palette, the Archivo, Public Sans and JetBrains Mono faces and the 3/6/10 radii above |

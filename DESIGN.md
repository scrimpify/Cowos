---
# gstack: design-md-format=spec
name: Cowos
description: Dense and professional. Compact Inter type, flat white panels on a cool grey ground, a navy sidebar and one blue accent, quiet enough that each coworking space's own brand is the loudest thing on every tenant screen.
colors:
  # Platform (Tenant Admin chrome, Super Admin, marketing). Light / dark pairs.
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
rounded:
  sm: 6px
  md: 8px
  lg: 10px
  xl: 14px
  full: 9999px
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

**Creative North Star:** Dense and professional: a compact, data-first workspace in the manner of a modern SaaS dashboard. Flat white panels on a cool grey ground, small Inter type, a navy sidebar and one blue accent, with no colour personality beyond that so the tenant's brand owns every screen it appears on. (Revised 2026-12-09 after the Plaster and Ink, terracotta, signage and light-and-airy looks were tried in the prototypes and the owner chose this direction.)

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
- Cool grey ground, white panels with a 1px border and no shadow, a navy sidebar in Tenant Admin; the only strong colour on a tenant surface is the tenant's.
- Plain rows and columns inside flat 10px panels, never stacked card grids (32A). Booking app photo cards are 16:9 with a 1px border.
- Compact: 14px body, 34px controls in Tenant Admin and 40px in the booking app, 52px top bar.
- Money is always tabular and always says whether GST is included.
- Codes and seat labels are set in IBM Plex Mono so 0/O and 1/I/l never get confused.
- One marigold fill marks Cowos itself (count badges, active builder tool, marketing emphasis).

## Colors

**Strategy:** Restrained. Cool neutrals, a navy sidebar, one blue primary, one marigold fill accent, standard semantic colours.

**Light or dark:** Light is the default on every surface: owners and staff work in daylit lobbies and customers book on phones outdoors. Dark mode follows the device setting on Tenant Admin, Super Admin and the booking app (23A requires both). Dark surfaces step up in lightness for each layer (ground #121416, surface #1A1D20) rather than inverting; the primary lightens to #8AA9F2.

**Platform primary is blue (#2457D6).** Buttons, the selected floor tab and focus outlines on Cowos's own surfaces use `primary`; the Tenant Admin sidebar and phone bottom navigation use `nav` navy (#0B1B3A). Focus rings are a 2px outline with 2px offset.

**Tenant Admin wears the owner's colour (risk R1, approved 2026-11-30).** In Tenant Admin, primary buttons, the selected navigation item, switches and focus rings use the owner's derived `primary` role from 23A (OKLCH derivation, 4.5:1 text and 3:1 UI checked in both modes, lightness auto-adjusted). Exception: when the owner's colour is saturated (chroma high enough to read as a signal) and its hue is within 20° of error red or success green, Tenant Admin falls back to ink and the owner's website and booking app still use their colour. Super Admin and the marketing site always use the platform blue.

**Booking app colour.** All colour roles come from the tenant's branding tokens (23A), the owner's background colour included (pack 00 §C20), except the fixed seat-state, check-in and semantic tokens. On the seat picker the tenant colour appears only on the sticky bar's button (DR3-10A).

**Marigold (`accent`) is a fill, never text.** It sits behind ink text (10.1:1) for the Cowos mark, the active builder tool and marketing emphasis. It never signals a warning; warnings use `warning`.

**Seat states are fixed (DR3-10A, DR4-1A).** Free: 2px `seat-free` outline. Picked: `seat-picked` fill with a check. Booked: `seat-booked` fill with a person icon (3.4:1 light, 3.9:1 dark against the seat background). Out of service: 45° hatch in `seat-out-of-service`. A seat's colour shows only its state; seat type shows as 4px `partition` edges (none, 1, 2 or 3 sides) plus the label. Type colours are used only inside Tenant Admin.

**Links (DR5-3A).** Text links in content (help lines, messages, marketing, Super Admin) are `link`, always underlined (1px, 3px offset), and `link-visited` once visited (6.1:1 or more on light surfaces, 7.5:1 or more on dark). Rows, tabs, navigation and buttons keep their own styles and are not styled as links. Tenant surfaces use the 23A link role.

**Browser-drawn parts (DR5-4A).** On every platform surface, text selection is a tint of the primary role, the caret and native checkboxes, radios and range inputs use `accent-color` set to the primary role (the owner's colour in Tenant Admin, ink elsewhere), and scrollbars are thin in `border-strong`. Tenant surfaces already follow 23A.

**Check-in result (DR4-6A)** fills the screen with `checkin-ok` (5.4:1 with white) or `checkin-no` (6.6:1), with an icon and words, in both modes.

**Verified contrast (2026-11-30):** text on surface 16.9:1 light / 14.0:1 dark; muted text 6.4:1 / 7.0:1; every semantic text colour is at least 6.0:1 on its surface; `border-strong` reaches 3.0:1 light and 3.2:1 dark for input boundaries.

## Typography

**Platform faces (verified on Google Fonts 2026-11-30, ₹ glyph checked in each):**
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
- **Apps:** strict columns, plain rows. Tenant Admin rows and controls are compact (34px controls, 36px section rows) on desktop; on phones every tap target is at least 44px and list rows wrap so names never squeeze. Desktop admin: 216px navy left navigation, content up to 1200px. Phone admin: navy bottom navigation. The website builder is three columns (230 / flexible / 320px) above 960px and stacks below it.
- **Spacing rhythm:** 4px base; 16px gutters on phones, 24px on tablet, 32px on desktop; 24 to 48px between groups, 8 to 12px inside a group.
- **Marketing:** editorial; asymmetric first screen with the "0% commission" headline, one supporting line and "Start free trial" on the left, and one sample monthly figure on the right, then one comparison table (DR3-1A as amended by DR5-1A). The figure is the comparison table's middle row from the same SlabCalculator, labelled "Sample" in words ("Sample: a 60-seat space on the Usage plan, about ₹X a month + GST"); it never claims a real tenant paid it. No feature-icon grid.
- **Tenant themes** follow their own density (24A) but must meet the theme contract below.

## Elevation & Depth

Flat. Depth comes from 1px borders and tint steps (ground, surface, sunken). The only shadow is on sheets, dialogs, popovers and menus: `0 8px 24px rgba(16,18,20,.16)` light, `rgba(0,0,0,.5)` dark. No glow, no frosted glass, no shadow on panels, rows or buttons.

## Shapes

Radius hierarchy: 6px for seat cells, chips, segmented-control items and status tags; 8px for buttons, inputs and tabs; 10px for panels and photo cards; 14px for sheets and dialogs. No pill buttons; `full` is for avatars, switch thumbs and radio dots only. Nested radius = outer radius minus the gap.

## Components

Base: shadcn/ui on Radix, React + TypeScript, CSS-variable tokens (08 §3, §9). Every component ships loading, empty, error, success and partial states where they apply (13A, DR4-3A), with Playwright empty and error cases.

- **Button:** primary (platform blue, or the owner's colour in Tenant Admin), secondary (outlined), ghost, danger (outlined red). 34px high in Tenant Admin on desktop, 40px in the booking app, 44px on phones in Tenant Admin. Hover darkens 15%; focus-visible 2px outline with 2px offset; pressed uses the 23A pressed role; disabled at 45% opacity with the reason in text where a limit applies (DR3-6A).
- **Input:** 34px (44px on phones), 1px `border-strong`, focus outline in the primary role, error border plus a linked message (`aria-describedby`). OTP is one input with `autocomplete="one-time-code"` (27A). The check-in code is six large digit boxes on a number keypad that submits on the sixth digit (DR4-6A).
- **Icons (DR5-2A):** Lucide (ISC licence, the shadcn/ui default), 2px stroke, 20px in rows and buttons, 24px in navigation. Amenities and navigation always pair the icon with a text label. Seat-state icons (check, person) are filled shapes drawn at 16px or more. A missing amenity icon is drawn in the same grid and stroke, never taken from another set.
- **List row:** title 14px/600, secondary line 13px muted, trailing action or status tag. Status tags are text on a tint, never colour alone.
- **Alert / inline message:** tint background, icon, bold first clause, one next action (29A).
- **Switch, radio group, tabs, sheet, dialog, menu, toast:** shadcn/Radix defaults with these tokens. Prefer a sheet or inline panel to a modal (DR3-14A).
- **SeatGrid** (builder and picker modes): seat cell at least 32px in the builder (DR3-11A), picked only at a 44px target in the picker (DR3-12A); states and partition edges as in Colors; motion only as in Motion.
- **Segmented control:** a `sunken` track with 3px padding and 6px items; the selected item is white with a 1px `border-strong` ring.
- **Segmented control:** a `sunken` track with 3px padding and 6px items; the selected item is white with a 1px `border-strong` ring.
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
- Don't build app screens from stacked cards or card grids (32A); use rows.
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
| 2026-12-09 | Look revised to "Dense and professional": Inter and IBM Plex Mono, blue #2457D6 primary, navy #0B1B3A sidebar, flat 10px panels, compact controls, radii 6/8/10/14 | Owner rejected four prototype looks (terracotta, signage, light and airy) and chose this direction; prototypes in `prototypes/` implement it. Supersedes the Plaster and Ink palette, the Archivo, Public Sans and JetBrains Mono faces and the 3/6/10 radii above |

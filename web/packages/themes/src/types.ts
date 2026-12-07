// The theme package contract (pack 04 FR-TA-020a, design doc "Revision 3" RV3-2).
// A theme is a page structure for one kind of coworking business. Colours, background,
// logo and fonts always come from the tenant's branding, never from the theme.

/** Section types every theme must place (pack 04 FR-TA-023). Content is keyed by these, so it survives a theme switch. */
export const sectionTypes = [
  "header",
  "hero",
  "about",
  "amenities",
  "spaces",
  "gallery",
  "testimonials",
  "faq",
  "location",
  "contact",
  "cta-band",
  "footer",
] as const;

export type SectionType = (typeof sectionTypes)[number];

export type ThemeStructure = {
  /** Every section type exactly once; header first, footer last. */
  sectionOrder: readonly SectionType[];
  /** Sections off until the owner turns them on. Their content is kept. */
  hiddenByDefault: readonly SectionType[];
  /** Hero layout (18A): text over a photo with a solid scrim, or text beside the photo. */
  hero: "scrim" | "split";
  /** The one primary action on the first screen (3A). */
  primaryAction: "book" | "tour";
  /** How Spaces & Pricing shows products. */
  spaces: "rows" | "table" | "enquiry-first";
  density: "compact" | "regular" | "spacious";
};

export type ThemeManifest = {
  /** Lowercase letters and hyphens; used in URLs and stored on the site. Never renamed. */
  key: string;
  name: string;
  /** Semver; a tenant moves to a new version only on its next publish (08 §13). */
  version: string;
  /** One line for the theme picker: "Made for …". */
  businessCase: string;
  /** Kinds of space the picker can filter by. */
  madeFor: readonly string[];
  structure: ThemeStructure;
  /** Two keys from the shared font pair catalogue, listed first in the branding editor. */
  suggestedFontPairs: readonly [string, string];
};

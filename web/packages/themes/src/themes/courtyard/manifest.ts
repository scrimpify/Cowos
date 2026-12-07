import type { ThemeManifest } from "../../types";

export const courtyard = {
  key: "courtyard",
  name: "Courtyard",
  version: "1.0.0",
  businessCase: "Boutique, neighbourhood and wellness-led spaces for small teams",
  madeFor: ["boutique", "neighbourhood", "wellness", "women-first"],
  structure: {
    sectionOrder: ["header", "hero", "about", "amenities", "gallery", "testimonials", "spaces", "faq", "location", "contact", "cta-band", "footer"],
    hiddenByDefault: [],
    hero: "split",
    primaryAction: "book",
    spaces: "rows",
    density: "spacious",
  },
  suggestedFontPairs: ["courtyard-a", "courtyard-b"],
} as const satisfies ThemeManifest;

import type { ThemeManifest } from "../../types";

export const metro = {
  key: "metro",
  name: "Metro",
  version: "1.0.0",
  businessCase: "Business-district and tech-park spaces selling desks and meeting rooms by the hour or day",
  madeFor: ["business district", "tech park", "meeting rooms", "hot desks"],
  structure: {
    sectionOrder: ["header", "hero", "spaces", "location", "amenities", "about", "testimonials", "faq", "gallery", "cta-band", "contact", "footer"],
    hiddenByDefault: ["testimonials"],
    hero: "split",
    primaryAction: "book",
    spaces: "table",
    density: "compact",
  },
  suggestedFontPairs: ["metro-a", "metro-b"],
} as const satisfies ThemeManifest;

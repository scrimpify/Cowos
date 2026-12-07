import type { ThemeManifest } from "../../types";

export const loft = {
  key: "loft",
  name: "Loft",
  version: "1.0.0",
  businessCase: "Creative and maker spaces in converted buildings, and studios",
  madeFor: ["creative studio", "maker space", "converted warehouse"],
  structure: {
    sectionOrder: ["header", "hero", "gallery", "about", "testimonials", "spaces", "amenities", "location", "faq", "cta-band", "contact", "footer"],
    hiddenByDefault: ["faq"],
    hero: "scrim",
    primaryAction: "book",
    spaces: "rows",
    density: "regular",
  },
  suggestedFontPairs: ["loft-a", "loft-b"],
} as const satisfies ThemeManifest;

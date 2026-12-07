import type { ThemeManifest } from "../../types";

export const suite = {
  key: "suite",
  name: "Suite",
  version: "1.0.0",
  businessCase: "Managed offices, private cabins and virtual offices sold through tours and quotes",
  madeFor: ["managed office", "private cabins", "virtual office", "enterprise teams"],
  structure: {
    sectionOrder: ["header", "hero", "spaces", "about", "contact", "location", "amenities", "testimonials", "faq", "gallery", "cta-band", "footer"],
    hiddenByDefault: [],
    hero: "split",
    primaryAction: "tour",
    spaces: "enquiry-first",
    density: "regular",
  },
  suggestedFontPairs: ["suite-a", "suite-b"],
} as const satisfies ThemeManifest;

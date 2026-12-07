import type { ThemeManifest } from "../../types";

export const campus = {
  key: "campus",
  name: "Campus",
  version: "1.0.0",
  businessCase: "Startup hubs, incubators and community spaces selling memberships and day passes",
  madeFor: ["startup hub", "incubator", "community", "memberships"],
  structure: {
    sectionOrder: ["header", "hero", "gallery", "testimonials", "spaces", "faq", "about", "amenities", "location", "cta-band", "contact", "footer"],
    hiddenByDefault: ["contact"],
    hero: "scrim",
    primaryAction: "book",
    spaces: "rows",
    density: "regular",
  },
  suggestedFontPairs: ["campus-a", "campus-b"],
} as const satisfies ThemeManifest;

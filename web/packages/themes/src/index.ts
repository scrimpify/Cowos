// Tenant website themes (08 §8, 24A). Each theme becomes its own package folder with
// section components, a content JSON Schema and a booking shell when Sprint 6 builds it.
// Launch ships Loft and Metro; font pairs come from DESIGN.md "Theme font pairs".

export type FontPair = {
  display: string;
  body: string;
  indic: { telugu: string; devanagari: string };
};

export type ThemeDefinition = {
  key: "loft" | "metro";
  name: string;
  fontPairs: { a: FontPair; b: FontPair };
};

export const themes = {
  loft: {
    key: "loft",
    name: "Loft",
    fontPairs: {
      a: { display: "Big Shoulders", body: "Barlow", indic: { telugu: "Anek Telugu", devanagari: "Anek Devanagari" } },
      b: { display: "Anek Latin", body: "Anek Latin", indic: { telugu: "Anek Telugu", devanagari: "Anek Devanagari" } },
    },
  },
  metro: {
    key: "metro",
    name: "Metro",
    fontPairs: {
      a: { display: "Schibsted Grotesk", body: "Hind", indic: { telugu: "Hind Guntur", devanagari: "Hind" } },
      b: { display: "Red Hat Display", body: "Red Hat Text", indic: { telugu: "Noto Sans Telugu", devanagari: "Noto Sans Devanagari" } },
    },
  },
} as const satisfies Record<string, ThemeDefinition>;

export type ThemeKey = keyof typeof themes;

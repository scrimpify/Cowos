// Shared font pair catalogue (DESIGN.md "Font pair catalogue", 25A as amended by D19).
// The owner picks any pair; it applies to the website and the booking app.
// "proposed" pairs still need the ₹ glyph and Indic companions checked (pack 13 OQ52).

export type FontPair = {
  key: string;
  display: string;
  body: string;
  indic: { telugu: string; devanagari: string };
  status: "verified" | "proposed";
};

const noto = { telugu: "Noto Sans Telugu", devanagari: "Noto Sans Devanagari" };

export const fontPairs = [
  { key: "loft-a", display: "Big Shoulders", body: "Barlow", indic: { telugu: "Anek Telugu", devanagari: "Anek Devanagari" }, status: "verified" },
  { key: "loft-b", display: "Anek Latin", body: "Anek Latin", indic: { telugu: "Anek Telugu", devanagari: "Anek Devanagari" }, status: "verified" },
  { key: "metro-a", display: "Schibsted Grotesk", body: "Hind", indic: { telugu: "Hind Guntur", devanagari: "Hind" }, status: "verified" },
  { key: "metro-b", display: "Red Hat Display", body: "Red Hat Text", indic: noto, status: "verified" },
  { key: "courtyard-a", display: "Alegreya Sans", body: "Alegreya Sans", indic: noto, status: "proposed" },
  { key: "courtyard-b", display: "Mukta", body: "Mukta", indic: { telugu: "Noto Sans Telugu", devanagari: "Mukta" }, status: "proposed" },
  { key: "campus-a", display: "Bricolage Grotesque", body: "Karla", indic: noto, status: "proposed" },
  { key: "campus-b", display: "Sora", body: "Hind", indic: { telugu: "Hind Guntur", devanagari: "Hind" }, status: "proposed" },
  { key: "suite-a", display: "Libre Franklin", body: "Libre Franklin", indic: noto, status: "proposed" },
  { key: "suite-b", display: "Instrument Sans", body: "Instrument Sans", indic: noto, status: "proposed" },
] as const satisfies readonly FontPair[];

export type FontPairKey = (typeof fontPairs)[number]["key"];

export function getFontPair(key: string): FontPair | undefined {
  return fontPairs.find((pair) => pair.key === key);
}

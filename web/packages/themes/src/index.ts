// Tenant website themes (pack 04 FR-TA-020, FR-TA-020a; design doc "Revision 3").
// Five structural themes, one per kind of coworking business, all at launch (D18).
// Each theme lives in src/themes/<key>/ and is listed in src/registry.ts; at Sprint 6 each
// folder also gets its section components and a stylesheet that reads only branding tokens.
// The booking app takes nothing from a theme: one structure for every tenant (D19, FR-BA-045).

export { fontPairs, getFontPair, type FontPair, type FontPairKey } from "./fonts";
export { checkThemeManifest, getTheme, themeRegistry, type ThemeKey } from "./registry";
export { sectionTypes, type SectionType, type ThemeManifest, type ThemeStructure } from "./types";

// The theme registry: the only list of tenant website themes (pack 04 FR-TA-020a).
// The builder, preview, renderer and Super Admin catalog find themes here and nowhere else.
//
// To add a theme: create src/themes/<key>/manifest.ts, add it to themeRegistry below, and run
// `pnpm --filter @cowos/themes test`. The contract test checks every registered theme.
// No migration, and no change to the booking app, builder, renderer or API.
// A new theme stays Hidden in the Super Admin catalog until SSPL releases it (FR-SA-040).

import { getFontPair } from "./fonts";
import { campus } from "./themes/campus/manifest";
import { courtyard } from "./themes/courtyard/manifest";
import { loft } from "./themes/loft/manifest";
import { metro } from "./themes/metro/manifest";
import { suite } from "./themes/suite/manifest";
import { sectionTypes, type ThemeManifest } from "./types";

export const themeRegistry = [loft, metro, courtyard, campus, suite] as const satisfies readonly ThemeManifest[];

export type ThemeKey = (typeof themeRegistry)[number]["key"];

/** The registered theme with this key. Unknown keys, including Object.prototype names, give undefined. */
export function getTheme(key: string): ThemeManifest | undefined {
  return themeRegistry.find((theme) => theme.key === key);
}

const keyPattern = /^[a-z][a-z-]{1,30}$/;
const semverPattern = /^\d+\.\d+\.\d+$/;

/** Contract problems in one manifest; an empty list means it passes. */
export function checkThemeManifest(theme: ThemeManifest): string[] {
  const problems: string[] = [];
  const { sectionOrder, hiddenByDefault } = theme.structure;

  if (!keyPattern.test(theme.key)) problems.push(`key "${theme.key}" must be lowercase letters and hyphens`);
  if (!semverPattern.test(theme.version)) problems.push(`version "${theme.version}" must be semver`);
  if (theme.name.trim() === "") problems.push("name is empty");
  if (theme.businessCase.trim() === "") problems.push("businessCase is empty");

  for (const section of sectionTypes) {
    const count = sectionOrder.filter((s) => s === section).length;
    if (count !== 1) problems.push(`section "${section}" appears ${count} times in sectionOrder; it must appear once`);
  }
  if (sectionOrder.length !== sectionTypes.length) problems.push("sectionOrder must list exactly the shared section types");
  if (sectionOrder[0] !== "header") problems.push("sectionOrder must start with header");
  if (sectionOrder[sectionOrder.length - 1] !== "footer") problems.push("sectionOrder must end with footer");

  for (const section of hiddenByDefault) {
    if (section === "header" || section === "hero" || section === "footer") problems.push(`"${section}" can't be hidden: the first screen and the badge need it`);
  }

  const [first, second] = theme.suggestedFontPairs;
  if (first === second) problems.push("suggestedFontPairs must be two different pairs");
  for (const pair of theme.suggestedFontPairs) {
    if (!getFontPair(pair)) problems.push(`font pair "${pair}" is not in the catalogue`);
  }
  return problems;
}

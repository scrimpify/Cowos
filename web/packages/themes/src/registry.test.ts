import { describe, expect, it } from "vitest";
import { fontPairs } from "./fonts";
import { checkThemeManifest, getTheme, themeRegistry } from "./registry";
import type { ThemeManifest } from "./types";

// The shared contract test (FR-TA-020a): every registered theme runs through it,
// so a theme added later is checked as soon as it is registered.
describe.each(themeRegistry.map((theme) => [theme.key, theme] as const))("theme %s", (_key, theme) => {
  it("meets the theme contract", () => {
    expect(checkThemeManifest(theme)).toEqual([]);
  });
});

describe("theme registry", () => {
  it("ships the five launch themes (D18)", () => {
    expect(themeRegistry.map((t) => t.key)).toEqual(["loft", "metro", "courtyard", "campus", "suite"]);
  });

  it("has unique keys", () => {
    const keys = themeRegistry.map((t) => t.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("finds a theme by key and nothing else", () => {
    expect(getTheme("suite")?.name).toBe("Suite");
    for (const key of ["nothing", "constructor", "toString", "__proto__", ""]) expect(getTheme(key)).toBeUndefined();
  });

  it("gives managed offices a tour-first structure", () => {
    expect(getTheme("suite")?.structure.primaryAction).toBe("tour");
  });

  it("has unique font pair keys", () => {
    const keys = fontPairs.map((p) => p.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("theme contract check", () => {
  const valid = themeRegistry[0] as ThemeManifest;
  const broken = (change: (t: ThemeManifest) => ThemeManifest) => checkThemeManifest(change(structuredClone(valid)));

  it("refuses a theme that drops a section, so switching never loses content", () => {
    const problems = broken((t) => ({ ...t, structure: { ...t.structure, sectionOrder: t.structure.sectionOrder.filter((s) => s !== "faq") } }));
    expect(problems.join()).toContain('section "faq" appears 0 times');
  });

  it("refuses a theme that doesn't start with the header and end with the footer", () => {
    const order = [...valid.structure.sectionOrder].reverse();
    const problems = broken((t) => ({ ...t, structure: { ...t.structure, sectionOrder: order } }));
    expect(problems).toContain("sectionOrder must start with header");
    expect(problems).toContain("sectionOrder must end with footer");
  });

  it("refuses hiding the hero", () => {
    const problems = broken((t) => ({ ...t, structure: { ...t.structure, hiddenByDefault: ["hero"] } }));
    expect(problems.join()).toContain('"hero" can\'t be hidden');
  });

  it("refuses a font pair outside the catalogue", () => {
    const problems = broken((t) => ({ ...t, suggestedFontPairs: ["loft-a", "comic-sans"] }));
    expect(problems).toContain('font pair "comic-sans" is not in the catalogue');
  });

  it("refuses a bad key or version", () => {
    const problems = broken((t) => ({ ...t, key: "Loft Theme", version: "1" }));
    expect(problems).toHaveLength(2);
  });
});

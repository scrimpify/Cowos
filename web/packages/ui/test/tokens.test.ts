import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  buildThemeCss,
  buildTokensCss,
  colourModes,
  readFrontMatter,
} from "../scripts/tokens-core.mjs";

const designMd = readFileSync(new URL("../../../../DESIGN.md", import.meta.url), "utf8");
const fm = readFrontMatter(designMd);
const styles = (file: string) => readFileSync(new URL(`../src/styles/${file}`, import.meta.url), "utf8");

describe("design tokens", () => {
  it("the committed CSS matches DESIGN.md (run `pnpm --filter @cowos/ui tokens` after editing it)", () => {
    expect(styles("tokens.css")).toBe(buildTokensCss(fm));
    expect(styles("theme.css")).toBe(buildThemeCss(fm));
  });

  it("every DESIGN.md colour is a CSS variable in light mode, and its -dark pair in dark mode", () => {
    const css = styles("tokens.css");
    const [lightBlock, darkBlock] = [
      css.slice(css.indexOf(":root {"), css.indexOf("@media")),
      css.slice(css.indexOf(':root[data-theme="dark"]')),
    ];
    const { light, dark } = colourModes(fm.colors);
    expect(Object.keys(light).length).toBeGreaterThan(0);
    expect(Object.keys(dark).length).toBeGreaterThan(0);
    for (const [name, value] of Object.entries(light)) {
      expect(lightBlock).toContain(`--${name}: ${value};`);
    }
    for (const [name, value] of Object.entries(dark)) {
      expect(darkBlock).toContain(`--${name}: ${value};`);
    }
  });
});

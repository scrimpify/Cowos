// Turns the DESIGN.md front matter into CSS. DESIGN.md is the only source of
// the tokens: edit it, then run `pnpm --filter @cowos/ui tokens`.
import { parse } from "yaml";

const HEADER = "/* Generated from DESIGN.md by packages/ui/scripts/generate-tokens.mjs. Do not edit by hand. */\n";

// DESIGN.md "Elevation & Depth": the sheet shadow uses rgba(0,0,0,.5) in dark mode.
const SHEET_SHADOW_DARK = "0 8px 24px rgba(0,0,0,.5)";

const FONT_STACKS = {
  Archivo: '"Archivo Variable", "Archivo", system-ui, sans-serif',
  "Public Sans": '"Public Sans Variable", "Public Sans", system-ui, sans-serif',
  "JetBrains Mono": '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
};

export function readFrontMatter(designMd) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(designMd);
  if (!match) throw new Error("DESIGN.md has no front matter");
  return parse(match[1]);
}

/** Splits the colour map into light values and their dark overrides. */
export function colourModes(colours) {
  const light = {};
  const dark = {};
  for (const [name, value] of Object.entries(colours)) {
    if (name.endsWith("-dark")) continue;
    light[name] = value;
    const darkValue = colours[`${name}-dark`];
    if (darkValue !== undefined) dark[name] = darkValue;
  }
  return { light, dark };
}

function block(selector, lines) {
  return `${selector} {\n${lines.map((l) => `  ${l}`).join("\n")}\n}\n`;
}

export function buildTokensCss(fm) {
  const { light, dark } = colourModes(fm.colors);
  const families = [...new Set(Object.values(fm.typography).map((t) => t.fontFamily))];
  const familyVar = (f) => `--typeface-${f.toLowerCase().replace(/\s+/g, "-")}`;

  const base = [
    "color-scheme: light;",
    ...Object.entries(light).map(([n, v]) => `--${n}: ${v};`),
    ...Object.entries(fm.rounded).map(([n, v]) => `--rounded-${n}: ${v};`),
    ...Object.entries(fm.spacing).map(([n, v]) => `--space-${n}: ${v};`),
    ...families.map((f) => `${familyVar(f)}: ${FONT_STACKS[f] ?? `"${f}", system-ui, sans-serif`};`),
    ...Object.entries(fm.typography).flatMap(([n, t]) =>
      [
        `--type-${n}-family: var(${familyVar(t.fontFamily)});`,
        `--type-${n}-weight: ${t.fontWeight};`,
        t.fontSize && `--type-${n}-size: ${t.fontSize};`,
        t.lineHeight && `--type-${n}-line-height: ${t.lineHeight};`,
        t.letterSpacing && `--type-${n}-tracking: ${t.letterSpacing};`,
      ].filter(Boolean),
    ),
    `--shadow-sheet: ${fm.components.sheet.shadow};`,
  ];
  const darkLines = [
    "color-scheme: dark;",
    ...Object.entries(dark).map(([n, v]) => `--${n}: ${v};`),
    `--shadow-sheet: ${SHEET_SHADOW_DARK};`,
  ];

  return (
    HEADER +
    "\n/* Light is the default on every surface (DESIGN.md Colors). */\n" +
    block(":root", base) +
    "\n/* Dark follows the device unless the page pins light with data-theme=\"light\". */\n" +
    `@media (prefers-color-scheme: dark) {\n${block(':root:not([data-theme="light"])', darkLines).replace(/^/gm, "  ").trimEnd()}\n}\n` +
    "\n" +
    block(':root[data-theme="dark"]', darkLines)
  );
}

/** Tailwind v4 theme: utilities such as bg-surface, text-muted, rounded-md read the raw tokens. */
export function buildThemeCss(fm) {
  const { light } = colourModes(fm.colors);
  const families = [...new Set(Object.values(fm.typography).map((t) => t.fontFamily))];
  const lines = [
    "--color-*: initial;",
    "--color-transparent: transparent;",
    "--color-current: currentColor;",
    ...Object.keys(light).map((n) => `--color-${n}: var(--${n});`),
    ...Object.keys(fm.rounded).map((n) => `--radius-${n}: var(--rounded-${n});`),
    ...Object.keys(fm.spacing).map((n) => `--spacing-${n}: var(--space-${n});`),
    `--font-display: var(--typeface-${families[0].toLowerCase().replace(/\s+/g, "-")});`,
    "--font-sans: var(--typeface-public-sans);",
    "--font-mono: var(--typeface-jetbrains-mono);",
    "--shadow-sheet: var(--shadow-sheet);",
  ];
  return HEADER + "\n" + block("@theme inline", lines);
}

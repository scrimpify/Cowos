export function readFrontMatter(designMd: string): {
  colors: Record<string, string>;
  [key: string]: unknown;
};
export function colourModes(colours: Record<string, string>): {
  light: Record<string, string>;
  dark: Record<string, string>;
};
export function buildTokensCss(fm: ReturnType<typeof readFrontMatter>): string;
export function buildThemeCss(fm: ReturnType<typeof readFrontMatter>): string;

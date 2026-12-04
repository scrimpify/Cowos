import { themes, type ThemeKey } from "@cowos/themes";
import { renderToString } from "react-dom/server";

function PlaceholderPage({ themeName }: { themeName: string }) {
  return (
    <main>
      <h1>{`${themeName} theme`}</h1>
      <p>The renderer is running. Tenant pages are rendered here from Sprint 6.</p>
    </main>
  );
}

/** Renders a theme's placeholder page to a full HTML document, or null for an unknown theme. */
export function renderPreview(theme: string): string | null {
  // Own keys only: "constructor" is "in" every object.
  if (!Object.hasOwn(themes, theme)) return null;
  const { name } = themes[theme as ThemeKey];
  const body = renderToString(<PlaceholderPage themeName={name} />);
  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name} preview · Cowos renderer</title></head><body>${body}</body></html>`;
}

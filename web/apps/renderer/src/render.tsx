import { getTheme, type ThemeManifest } from "@cowos/themes";
import { renderToString } from "react-dom/server";

function PlaceholderPage({ theme }: { theme: ThemeManifest }) {
  return (
    <main>
      <h1>{`${theme.name} theme`}</h1>
      <p>{`Made for: ${theme.businessCase}.`}</p>
      <p>The renderer is running. Tenant pages are rendered here from Sprint 6.</p>
    </main>
  );
}

/** Renders a theme's placeholder page to a full HTML document, or null for an unknown theme. */
export function renderPreview(key: string): string | null {
  // Themes come only from the registry, which never matches "constructor" and other prototype names.
  const theme = getTheme(key);
  if (!theme) return null;
  const { name } = theme;
  const body = renderToString(<PlaceholderPage theme={theme} />);
  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${name} preview · Cowos renderer</title></head><body>${body}</body></html>`;
}

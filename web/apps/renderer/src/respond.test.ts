import { describe, expect, it } from "vitest";
import { respond } from "./respond";

describe("renderer requests", () => {
  it("answers the health check", () => {
    expect(respond("GET", "/healthz").status).toBe(200);
  });

  it("renders a known theme", () => {
    const preview = respond("GET", "/preview/loft");
    expect(preview.status).toBe(200);
    expect(preview.body).toContain("theme</h1>");
  });

  it.each(["loft", "metro", "courtyard", "campus", "suite"])("renders the %s launch theme from the registry", (key) => {
    const preview = respond("GET", `/preview/${key}`);
    expect(preview.status).toBe(200);
    expect(preview.body).toContain("Made for:");
  });

  it.each(["/preview/nothing", "/preview/constructor", "/preview/valueof"])("has no page for %s", (url) => {
    expect(respond("GET", url).status).toBe(404);
  });

  // A request line the URL parser rejects must not take the process down.
  it.each(["//", "http://[", "*"])("answers 404 to %s", (url) => {
    expect(respond("GET", url).status).toBe(404);
  });
});

import { expect, test } from "@playwright/test";

test("renderer reports healthy and renders a launch theme", async ({ page, request }) => {
  const health = await request.get("/healthz");
  expect(health.ok()).toBe(true);
  expect(await health.json()).toEqual({ status: "ok" });

  await page.goto("/preview/loft");
  await expect(page.getByRole("heading", { level: 1, name: "Loft theme" })).toBeVisible();

  expect((await request.get("/preview/unknown")).status()).toBe(404);
});

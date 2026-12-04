import { expect, test } from "@playwright/test";

test("super-admin loads with the Cowos design tokens", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("./");

  await expect(page.getByRole("heading", { level: 1, name: "Super Admin" })).toBeVisible();
  // DESIGN.md: light is the default and the page ground is plaster (#F1F3F1).
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(241, 243, 241)");
  expect(errors).toEqual([]);
});

import { defineConfig, devices } from "@playwright/test";

// Smoke tests run against the production builds (`pnpm build` first): each app is served
// by `vite preview` under its own base path, and the renderer runs from its bundle.
const apps = [
  { name: "tenant-admin", port: 5173, path: "/admin/" },
  { name: "booking-app", port: 5174, path: "/book/" },
  { name: "super-admin", port: 5175, path: "/ops/" },
  { name: "marketing", port: 5176, path: "/" },
] as const;
const renderer = { name: "renderer", port: 5180 } as const;

export default defineConfig({
  testDir: "tests",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { ...devices["Desktop Chrome"], trace: "retain-on-failure" },
  projects: [
    ...apps.map((app) => ({
      name: app.name,
      testMatch: `${app.name}.spec.ts`,
      use: { baseURL: `http://localhost:${app.port}${app.path}` },
    })),
    {
      name: renderer.name,
      testMatch: `${renderer.name}.spec.ts`,
      use: { baseURL: `http://localhost:${renderer.port}` },
    },
  ],
  webServer: [
    ...apps.map((app) => ({
      command: `pnpm --filter @cowos/${app.name} preview`,
      url: `http://localhost:${app.port}${app.path}`,
      reuseExistingServer: !process.env.CI,
    })),
    {
      command: "pnpm --filter @cowos/renderer start",
      url: `http://localhost:${renderer.port}/healthz`,
      env: { PORT: String(renderer.port) },
      reuseExistingServer: !process.env.CI,
    },
  ],
});

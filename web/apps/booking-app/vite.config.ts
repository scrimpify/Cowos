import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Served under /book/ on the staging CloudFront distribution (infra/modules/edge).
// COWOS_BASE_PATH overrides it, for example "/" when the app gets its own host.
export default defineConfig({
  base: process.env.COWOS_BASE_PATH ?? "/book/",
  plugins: [react(), tailwindcss()],
  server: { port: 5174, strictPort: true, proxy: { "/api": "http://localhost:5080" } },
  preview: { port: 5174, strictPort: true },
});

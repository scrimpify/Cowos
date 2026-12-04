import { defineConfig } from "vite";

// The Site Renderer is the only Node service (08 §3): one self-contained file that the
// app server runs as a container, so every dependency is bundled in.
export default defineConfig({
  build: {
    ssr: "src/server.tsx",
    outDir: "dist",
    target: "node22",
    rollupOptions: { output: { entryFileNames: "server.js" } },
  },
  ssr: { noExternal: true },
});

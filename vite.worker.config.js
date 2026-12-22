// Bundles the Cloudflare Worker into one file that can be pasted into the
// Cloudflare editor: worker/stitchbook-ai-worker.js
import { defineConfig } from "vite";
export default defineConfig({
  publicDir: false,
  build: {
    outDir: "worker",
    emptyOutDir: false,
    minify: false,
    target: "es2022",
    lib: {
      entry: "worker/index.js",
      formats: ["es"],
      fileName: () => "stitchbook-ai-worker.js",
    },
  },
});

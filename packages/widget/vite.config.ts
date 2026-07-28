import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, "src/widget.ts"),
      name: "GroundFAQWidget",
      formats: ["iife"],
      fileName: () => "widget.js",
    },
    outDir: resolve(__dirname, "../../apps/web/public"),
    emptyOutDir: false,
    minify: true,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});

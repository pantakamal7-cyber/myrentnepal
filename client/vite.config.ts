import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
// @ts-ignore - plain JS icon generator shared with build.sh
import { iconPng } from "../scripts/generate-icons.mjs";

const pwaIcons = {
  name: "myrent-pwa-icons",
  generateBundle() {
    for (const [name, size, maskable] of [
      ["icon-192.png", 192, false],
      ["icon-512.png", 512, false],
      ["icon-maskable-512.png", 512, true],
      ["apple-touch-icon.png", 180, false],
      ["favicon-32.png", 32, false],
    ] as const) {
      // @ts-ignore - rollup emitFile on plugin context
      this.emitFile({ type: "asset", fileName: `icons/${name}`, source: iconPng(size, maskable) });
    }
  },
};

export default defineConfig({
  base: "/",
  
  plugins: [
    pwaIcons,
    react(), 
    tailwindcss()
  ],
  
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@shared": path.resolve(import.meta.dirname, "../shared"),
      "@assets": path.resolve(import.meta.dirname, "../attached_assets"),
    },
  },
  
  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: false,
  }
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/icon.svg", "worklets/pitch-processor.js"],
      manifest: {
        name: "C · Chino Mandarín Basado en Evidencia",
        short_name: "C Mandarín",
        description:
          "Aprendizaje de chino mandarín para hispanohablantes desde nivel 0: HVPT, 20 pares tonales, descomposición VWFA, FSRS-6 y consolidación nocturna.",
        theme_color: "#0a0a0c",
        background_color: "#0a0a0c",
        display: "standalone",
        lang: "es",
        icons: [
          {
            src: "/icons/icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,json,mp3,ogg}"],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
  ],
  build: {
    target: "es2022",
    cssMinify: false,
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor-react",
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: "vendor-storage",
              test: /node_modules[\\/](dexie|zod)[\\/]/,
              priority: 20,
            },
            {
              name: "vendor-srs",
              test: /node_modules[\\/](ts-fsrs)[\\/]/,
              priority: 20,
            },
            {
              name: "vendor-ui",
              test: /node_modules[\\/](devand-ui)[\\/]/,
              priority: 15,
            },
          ],
        },
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
  },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/rulle-r/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/apple-touch-icon.png"],
      manifest: {
        name: "Rulle-R",
        short_name: "Rulle-R",
        description: "100 dager med rulle-R-trening",
        lang: "nb",
        start_url: "/rulle-r/",
        scope: "/rulle-r/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#FFF7E6",
        theme_color: "#65B64A",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
          { src: "icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,webp,m4a,woff2}"],
        navigateFallback: "/rulle-r/index.html",
      },
    }),
  ],
});

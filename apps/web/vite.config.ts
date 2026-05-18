import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      // SPA: direct visits to /draw, /display, etc. must serve the shell so Workbox can match.
      workbox: {
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/api\//, /^\/socket\.io/, /^\/health$/]
      },
      manifest: {
        name: "Shutter Studio — Collaborative Art Wall",
        short_name: "Shutter Studio",
        description: "Live event art wall: draw on mobile, push to a realtime neon display.",
        theme_color: "#07020f",
        background_color: "#07020f",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "/favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable"
          }
        ]
      }
    })
  ]
});

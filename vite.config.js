import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",

      includeAssets: [
        "favicon.ico",
        "apple-touch-icon.png"
      ],

      manifest: {
        name: "GameView Football",
        short_name: "GameView Football",

        description:
          "Aplicación para análisis táctico y creación de ejercicios de entrenamiento.",

        theme_color: "#0b6b3a",
        background_color: "#ffffff",

        display: "standalone",

        orientation: "portrait",

        scope: "/",

        start_url: "/",

        icons: [
          {
            src: "icon-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],

  server: {
    host: true,

    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },

      "/outputs": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },

      "/uploads": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    allowedHosts: [".trycloudflare.com"],
    // El frontend llama a /api relativo; Vite redirige al mock local.
    // Así un solo host (local o Cloudflare Tunnel) sirve frontend + API.
    proxy: {
      "/api": {
        target: "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
});
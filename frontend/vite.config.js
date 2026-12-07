import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Em desenvolvimento, /api e /uploads são encaminhados para o backend.
const backend = process.env.VITE_DEV_BACKEND || "http://localhost:4000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": backend,
      "/uploads": backend,
      "/sitemap.xml": backend,
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Bibliotecas pesadas em chunks próprios (cache melhor entre deploys).
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          firebase: ["firebase/app", "firebase/auth"],
          charts: ["recharts"],
        },
      },
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.js"],
  },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  server: {
    proxy: {
      // Dev: proxy API + auth to the Express server (keeps it same-origin → cookies work)
      "/api": { target: "http://localhost:3001", changeOrigin: true },
    },
  },
});

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  server: { host: "0.0.0.0" },
  // Deux pages : la borne (index.html) et l'appli smartphone fidélité (app.html).
  build: {
    rollupOptions: {
      input: {
        borne: resolve(__dirname, "index.html"),
        appli: resolve(__dirname, "app.html")
      }
    }
  }
});

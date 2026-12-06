import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  server: { host: "0.0.0.0" },
  build: {
    rollupOptions: {
      input: {
        borne: resolve(import.meta.dirname, "index.html"),
        carteFamille: resolve(import.meta.dirname, "carte-famille.html"),
        telephone: resolve(import.meta.dirname, "telephone.html")
      }
    }
  }
});

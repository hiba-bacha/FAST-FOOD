import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { networkInterfaces } from "node:os";

// Adresse de l'ordinateur sur le Wi-Fi : le QR d'inscription de la borne doit être ouvrable par un téléphone.
const ip = Object.values(networkInterfaces()).flat()
  .find(i => i && i.family === "IPv4" && !i.internal)?.address;

export default defineConfig({
  plugins: [react()],
  define: { __ADRESSE_RESEAU__: JSON.stringify(ip ? `http://${ip}:5173` : "") },
  server: { host: "0.0.0.0" },
  build: {
    rollupOptions: {
      input: {
        borne: resolve(import.meta.dirname, "index.html"),
        carteFamille: resolve(import.meta.dirname, "carte-famille.html"),
        appli: resolve(import.meta.dirname, "app.html")
      }
    }
  }
});

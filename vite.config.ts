import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Despliegue en Vercel en la raíz del dominio: base por defecto ("/").
// (La base /presentacion-AIYM/ solo aplicaba para GitHub Pages.)
export default defineConfig({ plugins: [react()] });

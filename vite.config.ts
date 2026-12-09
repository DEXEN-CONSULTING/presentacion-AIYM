import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages sirve el sitio en /presentacion-AIYM/: sin base, los assets
// apuntan a la raíz del dominio y dan 404 (página en blanco).
export default defineConfig({ base: "/presentacion-AIYM/", plugins: [react()] });

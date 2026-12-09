# Atleta Multideporte · Propuesta para All In Your Mind

Presentación interactiva de la propuesta de Atleta Multideporte para All In Your Mind (AIYM), 9 de diciembre de 2026.

- Carrusel vertical infinito de temas; cada tarjeta se expande en su vista.
- Modo orador: `?orador=<clave>` sincroniza a los invitados (Supabase Realtime, solo broadcast y presence).
- Teclado: ↑↓ explorar · Enter abrir · ←→ vistas · Esc volver · 1–9 saltar a un tema · C contexto.
- Contenido basado en `docs/multideporte/aiym.md` y `docs/funcionalidades.md` del repo Atleta-progress-manager (rama multideporte). Lo marcado "por confirmar" no tiene medición documentada: hay que validarlo con el cliente.

```bash
npm install
npm run dev
```

Variables (ver `.env.example`), configuradas en Vercel: `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`, `VITE_HOST_KEY`.

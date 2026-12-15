# crea-agente-web

Agente de chat con IA para sitios web: un Cloudflare Worker (`src/index.js`, con el guardado opcional de conversaciones y su panel en `src/conversaciones.js`) que llama a Anthropic, un globo de chat (`public/agente-web/widget.js`) y la skill de Claude Code (`skills/crea-agente-web/`) que lo instala en el sitio de cada negocio.

## Reglas para contribuir

- Nunca leas, copies ni subas `.dev.vars`: tiene la llave de Anthropic. `.claude/settings.json` lo bloquea; no quites ese bloqueo.
- Escribe en español de México. Lo que ve el visitante del sitio va de usted.
- `contexto/negocio.md` es un negocio ficticio de ejemplo (correos `.example`, teléfonos con 000). No pongas datos de negocios reales.
- Un cambio en `src/` o en el widget no está listo hasta que pasan las pruebas con `npx wrangler dev` corriendo:
  - `node pruebas/seguridad.mjs`
  - `node pruebas/ejecutar.mjs`
  - `node pruebas/conversaciones.mjs` (panel y Cloudflare Access; no gasta en Anthropic)
  - `node pruebas/secretos.mjs` (escáner de secretos; córrelo antes de cada commit)
- Si cambias el comportamiento del Worker o del widget, actualiza también la skill y `docs/arquitectura.md`.

## Agente de chat
Agregado con la skill `crea-agente-web`, que copia el código de la base `alejandrohernandezvasquez/crea-agente-web` desde GitHub (`agente/VERSION` indica de qué commit). La copia es de este proyecto: no depende de la base para funcionar ni para publicarse. Para crear, actualizar, afinar o publicar el agente, usa esa skill.
- Archivos de la base (la skill los reemplaza al actualizar; para adaptar uno solo en este cliente, la skill lo anota en `agente/PROPIOS` y deja de reemplazarlo): `agente/worker.js` (Worker: sirve el sitio y atiende `POST /api/chat`), `agente/conversaciones.js` (guardado opcional de 30 días y panel `/admin/conversaciones`), `public/agente-web/widget.js` (globo del chat), `pruebas/ejecutar.mjs`, `pruebas/seguridad.mjs`, `pruebas/secretos.mjs`, `pruebas/conversaciones.mjs`.
- Archivos de este cliente (se afinan aquí): `contexto/negocio.md` (datos y reglas del negocio), `pruebas/config.json`, `pruebas/preguntas.md`, `wrangler.jsonc` y los atributos del `<script>` del widget.
- La llave `ANTHROPIC_API_KEY` vive solo en `.dev.vars` (local) y como secreto del Worker en Cloudflare. Nunca en código, nunca impresa, nunca en GitHub. Nunca leer, mostrar ni modificar `.dev.vars`.
- El navegador nunca llama a Anthropic; solo el Worker.
- Local: configuración `agente` de `.claude/launch.json` (`wrangler dev`). Pruebas con el Worker corriendo: `node pruebas/seguridad.mjs URL` y `node pruebas/ejecutar.mjs URL` (unos 3 minutos cada una); correr `ejecutar.mjs` tras cada cambio en `contexto/negocio.md` y revisar las respuestas a mano.
- Antes de cada commit y de cada push: `node pruebas/secretos.mjs` sin hallazgos.
- Publicar = push a `main` (Workers Builds despliega solo). Nunca sin aprobación explícita del usuario.
- Conversaciones: `GUARDAR_CONVERSACIONES` en `wrangler.jsonc` ("no" no guarda nada; "si" guarda 30 días y el panel `/admin/conversaciones` se protege con Cloudflare Access: `ACCESS_EQUIPO` y `ACCESS_AUD`).
- Interruptor de emergencia: `AGENTE_ACTIVO: "no"` en `wrangler.jsonc` apaga el chat sin tirar el sitio.
- Textos visibles al visitante en español formal (usted).

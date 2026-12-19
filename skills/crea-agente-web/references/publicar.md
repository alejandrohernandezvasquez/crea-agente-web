# Publicar el demo (Workers Builds)

Publicar = push a `main`: Cloudflare construye y despliega solo en la dirección `workers.dev` del Worker. Cada push necesita un OK explícito del usuario.

## 1. Primera vez

Si el Worker todavía no tiene Turnstile ni secretos, o el repo no está conectado a Workers Builds, sigue `cuentas.md` parte B: Turnstile (§4) antes del push; la conexión (§5) y los secretos (§6) después del push si el repo es nuevo en Cloudflare, o antes si ya estaba conectado. Si la llave estuvo expuesta, primero cámbiala (`llave.md` §3).

### Revisión antes del primer push

- Cada `<script>` del widget tiene `data-turnstile` con la clave real (no `PENDIENTE`) y `data-privacidad` con una dirección que existe.
- `wrangler.jsonc` tiene `CONTADOR` (Durable Object) con su `migrations`, `AGENTE_ACTIVO: "si"`, los topes diarios y `MODELO`.
- Interruptor de emergencia: para apagar el chat sin tocar el sitio, cambiar `AGENTE_ACTIVO` a `"no"` en `wrangler.jsonc` y publicar (o en el panel del Worker, sabiendo que el siguiente push lo regresa al valor del archivo).

## 2. Push (con OK)

1. Repite la revisión de alcance: `git remote -v` es el repositorio del cliente confirmado al inicio y `wrangler.jsonc` tiene su Worker. Si el sitio ya tiene dominio propio con visitantes, dilo en el mensaje de OK.
2. `node pruebas/secretos.mjs` sin hallazgos. Muestra qué se va a publicar: `git log --oneline origin/main..HEAD` y `git status --short`. Confirma que `.dev.vars` no está versionado: `git ls-files | grep -E '\.dev\.vars|\.env'` debe salir vacío.
3. Pide el OK: "¿Publico estos cambios en el demo?"
4. `git push`.

## 3. Seguir el build

Consulta los checks del commit hasta que terminen, con pausas razonables y sin sondeos rápidos:

```bash
gh api repos/DUEÑO/REPO/commits/SHA/check-runs --jq '.check_runs[] | "\(.name) \(.status) \(.conclusion)"'
```

Si `gh` no está instalado o no tiene sesión, pide al usuario que mire el avance en dash.cloudflare.com → Workers y Pages → el Worker → Implementaciones, y que te diga si terminó bien o qué error muestra.

Si falla, muestra el motivo (enlace del check) y no reintentes a ciegas. Causas comunes:
- El nombre de `wrangler.jsonc` no coincide con el Worker del panel.
- El comando de despliegue configurado en el panel no es `npx wrangler deploy`.
- Falta `package.json` con `wrangler`.

## 4. Verificar en `workers.dev`

Pide al usuario la dirección, que aparece en la página del Worker (`NOMBRE.SUBDOMINIO.workers.dev`), y comprueba:
- La página carga igual que en local y aparece el globo.
- `/contexto/negocio.md`, `/agente/worker.js`, `/wrangler.jsonc` y `/.dev.vars` dan 404.
- `/admin/conversaciones` da 403, 404 o 503, nunca la lista (en `workers.dev` el panel no abre; ver `panel.md`).
- `/_headers` da 404 y la página principal trae las cabeceras: `curl -sI https://DIRECCION/` muestra `x-frame-options`, `content-security-policy: frame-ancestors 'self'` y `strict-transport-security`.
- Sin token, el chat rechaza: `curl -s -o /dev/null -w "%{http_code}" -X POST https://DIRECCION/api/chat -H "content-type: application/json" -d '{"messages":[{"role":"user","content":"hola"}]}'` da 403 (si da 503, falta `TURNSTILE_SECRETO` o es el de prueba).
- Una pregunta real desde el navegador (abre el globo y escribe): responde con datos del negocio. Ya no se prueba con `curl` porque cada mensaje necesita un token de Turnstile.

Si la pregunta real responde "no disponible", pide al usuario las líneas que empiezan con `[chat]` en dash.cloudflare.com → Workers y Pages → el Worker → Observabilidad (o Registros). No traen ninguna llave, así que las puede copiar al chat:
- `ANTHROPIC_API_KEY no está configurada` o `Falta el secreto TURNSTILE_SECRETO`: falta ese secreto o su nombre está mal escrito (`cuentas.md` §6).
- `Anthropic respondió 401`: la llave está mal copiada, venció o se revocó. Crea otra (`llave.md` §3).
- `Anthropic respondió 400`: revisa, en este orden y antes de pagar nada: (1) el alcance de la llave: si dice *Organization*, crea otra para el espacio de trabajo del sitio (`llave.md` §1); (2) el límite de gasto del espacio de trabajo; (3) el saldo.
- `Anthropic respondió 402`: problema con el pago o el saldo de la cuenta.
- `Anthropic respondió 403`: la persona ligada a la llave no tiene permiso en ese espacio de trabajo.
- `Anthropic respondió 429`: demasiadas solicitudes juntas o tope de la cuenta. Si se quita en un minuto, no hay que hacer nada; si sigue, revisa los límites en la consola.
- `Anthropic respondió 500` o `529`: falla o saturación de Anthropic. Espera unos minutos.

Deja la dirección para que el usuario pruebe el demo en su celular.

En la ruta C, con todo lo anterior en orden, sigue `sitio-externo.md` §4 y §5 para pegar el chat en el sitio.

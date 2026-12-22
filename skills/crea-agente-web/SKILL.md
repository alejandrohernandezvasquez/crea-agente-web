---
name: crea-agente-web
description: 'Agrega, actualiza o afina un agente de chat con IA (globo de chat + Worker de Cloudflare que llama a Anthropic) en cualquier sitio web: uno nuevo que la skill construye, uno existente en HTML, Astro o Vite, o uno en WordPress, Wix, Shopify, Netlify, PHP u otra plataforma, donde se pega una línea de código. Usa el código probado de la base pública "crea-agente-web". Guía por fases desde cero, cuentas incluidas, y publica con el flujo Claude Code → GitHub → Cloudflare Workers Builds. Úsala siempre que el usuario pida poner, crear, montar, actualizar, afinar o publicar el agente, asistente o chatbot de un sitio ("ponle un agente a mi sitio", "quiero un sitio nuevo con chat", "un chatbot para mi WordPress", "agrega el chat", "actualiza el agente con lo nuevo de la base", "afina las respuestas del asistente", "publica el agente"), aunque no nombre la skill. No sirve para mejorar el código del agente para todos los sitios: eso se hace en el repo de la base.'
---

# Agente de chat en un sitio web

Se trabaja **siempre desde el proyecto del sitio** (la carpeta de esta sesión, en adelante PROYECTO; puede ser el sitio del usuario o el de un cliente suyo). El código del agente vive en el repo **base** (GitHub `alejandrohernandezvasquez/crea-agente-web`): esta skill no lleva copia del código; lo descarga a una carpeta temporal, lo copia a PROYECTO y borra la temporal. Desde ese momento la copia es del sitio: funciona y se publica sola, sin depender de la base.

## Cómo se trabaja

- El usuario puede ser principiante, en Windows o en Mac. Ejecuta tú cada comando (en Windows, con Git Bash) y pídele solo lo que se hace en un navegador o en una ventana suya. Explica cada paso en una línea, sin tecnicismos.
- Español de México, de tú. Lo que ve el visitante del sitio va siempre de usted.
- **Por fases.** Al terminar cada fase, resume en 2 o 3 líneas qué se logró y espera a que escriba "listo". Máximo 3 preguntas a la vez; si dice "tú decide", decide y sigue.
- Si algo falla, di en una frase qué pasó y cuál es el siguiente paso.
- Las fases de esta skill van del 0 al 7. Di siempre el número y el nombre ("Fase 3 · Entrevista") y no lo mezcles con pasos de otro prompt.
- Al empezar, revisa qué ya existe (cuentas, `agente/`, `.dev.vars`, remoto, Worker) y retoma en la fase que toca.

## Reglas que no se rompen

- **Alcance: solo PROYECTO.** Se lee y escribe únicamente dentro de la carpeta de esta sesión, más la copia temporal de la base (§0), que solo se lee. Ninguna otra carpeta, repositorio, Worker, zona DNS ni dominio de la cuenta del usuario se lista, se revisa ni se modifica, aunque parezca relacionado. Si una pista lleva fuera de PROYECTO, se menciona al usuario y no se sigue.
- **Nada se publica, se compra ni gasta dinero sin el "sí" del usuario en ese momento.** Push a `main` = publicar (Workers Builds despliega solo): OK explícito cada vez.
- **Nunca pidas la llave de Anthropic en el chat.** Si el usuario la pega, no la repitas, pídele que la borre del chat, que la revoque y que genere otra.
- **`.dev.vars` se crea solo con la terminal** (`printf`), nunca con la herramienta de escritura o edición de archivos: esa herramienta vigila el archivo y, cuando el usuario pega la llave, su contenido regresa a la conversación. Después de crearlo no lo leas, no lo muestres y no lo modifiques; el usuario lo edita en su editor (`references/llave.md`).
- **La base solo se lee.** Una mejora que sirva a todos los sitios se propone al usuario para la base; después cada sitio la trae con el modo **actualizar**.
- **Archivos de la base**: `agente/worker.js`, `agente/conversaciones.js`, `public/agente-web/widget.js`, `pruebas/ejecutar.mjs`, `pruebas/seguridad.mjs`, `pruebas/secretos.mjs`, `pruebas/conversaciones.mjs`. Se copian tal cual y el modo actualizar los reemplaza. **Archivos del sitio** (se afinan aquí): `contexto/negocio.md`, `pruebas/config.json`, `pruebas/preguntas.md`, `wrangler.jsonc`, los atributos del `<script>` del widget, `public/_headers` y los íconos del globo y del encabezado (`references/logo.md`).
- **Copia propia.** Si este sitio necesita algo que no se logra con sus archivos ni con los atributos del widget, se puede editar aquí un archivo de la base, con OK, siguiendo `references/copia-propia.md`.
- Del sitio solo se toca la etiqueta `<script>` del widget y, en sitios estáticos de la ruta A, su traslado a `public/`. No cambies diseño, textos ni comportamiento. La excepción es la ruta B, donde el sitio lo construyes tú.
- **No tumbes un sitio que ya funciona.** Antes de mover archivos, hacer push o tocar un dominio, la ruta (`references/rutas.md`) debe estar decidida y aprobada. En la duda, ruta C: no toca el sitio actual.
- No inventes datos del negocio. En un demo, propón datos ficticios verosímiles, márcalos como tales (teléfonos con 000, correos `.example`) y espera aprobación.

## 0. Descargar la base a una carpeta temporal

1. `<BASE>` = `${TMPDIR:-/tmp}/crea-agente-base`, fuera de PROYECTO. Las variables no pasan de una llamada de shell a otra: escribe la ruta completa cada vez.
2. Descarga limpia, con el historial pero sin el contenido de los commits viejos:
   ```bash
   rm -rf "${TMPDIR:-/tmp}/crea-agente-base"
   git clone --quiet --filter=blob:none --branch main https://github.com/alejandrohernandezvasquez/crea-agente-web.git "${TMPDIR:-/tmp}/crea-agente-base"
   ```
   Si falla, revisa la conexión y que `git --version` responda (si falta Git, `references/taller.md`).
3. `BASE_COMMIT` = `git -C "<BASE>" rev-parse --short HEAD`. El porqué de cada decisión está en `<BASE>/docs/arquitectura.md`.
4. Para copiar un archivo de la base: `git -C "<BASE>" show HEAD:<ruta> > <destino>`. Las plantillas están en `<BASE>/skills/crea-agente-web/plantillas/`.
5. Al terminar, o si se interrumpe el trabajo, borra la carpeta temporal: `rm -rf "${TMPDIR:-/tmp}/crea-agente-base"`.

## 1. Elegir el modo

| Lo que encuentras en PROYECTO | Modo |
|---|---|
| No hay `agente/worker.js` | **crear** → §2 |
| Hay `agente/` y el usuario quiere lo nuevo de la base | **actualizar** → §3 |
| Hay `agente/` y quiere ajustar respuestas, probar o publicar | **afinar** → §4 |

Antes de cualquier cambio, aplica la **revisión de alcance** de `references/detectar.md` y muéstrala; si algo no cuadra, detente. Si hay cambios sin commit que no son del agente, pregunta antes de seguir. En cualquier modo, completa lo que le falte al proyecto según `references/copiar-y-conectar.md` (`agente/VERSION`, `.claude/launch.json`, bloque de `CLAUDE.md`, líneas del `.gitignore` de §5).

## 2. Modo crear (fases)

| Ruta | Para quién | Qué cambia |
|---|---|---|
| **A · Integrado** | Sitio en archivos (HTML, Astro o Vite estáticos) que no está publicado o ya está en Cloudflare Workers | Un solo Worker sirve el sitio y el chat |
| **B · Sitio nuevo** | No tiene sitio | La skill construye una página y sigue como la A |
| **C · Aparte** | WordPress, Wix, Shopify, PHP, Netlify, Vercel u otra plataforma | El sitio se queda donde está; el asistente vive en su carpeta y su Worker, y se pega una etiqueta |

| Fase | Qué se hace | Guía |
|---|---|---|
| 0 · Taller | Git, Node 22.19 o más y GitHub CLI instalados | `references/taller.md` §1 a §4 |
| 1 · Ruta y revisión | Elegir la ruta A, B o C **antes de que el usuario cree cuentas o pague**; después, tipo de sitio, Worker, colores del globo y botones flotantes; tabla y confirmación | `references/rutas.md`, `references/detectar.md` |
| 2 · Cuentas | Anthropic con saldo y límite de gasto, Cloudflare y GitHub; la carpeta en un repo de GitHub, sin archivos privados | `references/cuentas.md` parte A, `references/taller.md` §5 y §6 |
| 3 · Entrevista | Datos del negocio, presentación del chat, logo para los íconos y si se guardan las conversaciones; un bloque por mensaje y resumen final. En la ruta B, además se construye el sitio | `references/entrevista.md`, `references/logo.md`, `references/sitio-nuevo.md` |
| 4 · Copiar y conectar | En la ruta C, primero la página de prueba. Archivos de la base, `wrangler.jsonc`, `.dev.vars` con la terminal, `negocio.md`, `<script>` del widget, aviso de privacidad | `references/copiar-y-conectar.md`, `references/privacidad.md`, `references/sitio-externo.md` (ruta C) |
| 5 · Llave y prueba local | El usuario pega la llave en su editor; pruebas de seguridad y de respuestas | `references/llave.md`, `references/pruebas.md` |
| 6 · Guardar | `node pruebas/secretos.mjs` sin hallazgos, `.dev.vars` fuera de `git status --short` y commit local. Sin push | — |
| 7 · Publicar | Checklist de seguridad, Turnstile, conectar Workers Builds, secretos, push con OK y verificación. En la ruta C, al final se pega la etiqueta en el sitio. El panel de conversaciones se activa con el dominio propio | `references/operacion.md` §1, `references/cuentas.md` parte B, `references/publicar.md`, `references/sitio-externo.md` §4 y §5 |

## 3. Modo actualizar

1. Lee `agente/VERSION`. Si su commit existe en la base (`git -C "<BASE>" cat-file -e <VERSION>^{commit}`), muestra qué cambió desde ahí: `git -C "<BASE>" log --oneline <VERSION>..HEAD -- src/ public/agente-web/widget.js pruebas/ skills/crea-agente-web/`. Si no existe (o falta `agente/VERSION`), el agente es **anterior a v1.0** de esta base: díselo al usuario y compara por contenido cada archivo de la base contra `HEAD` (`copia-propia.md` §3). Señala los cambios de seguridad.
2. Revisa las copias propias antes de copiar nada (`references/copia-propia.md` §3).
3. Copia de nuevo los demás archivos de la base y actualiza `agente/VERSION`. Para cada archivo propio, con OK, pasa a mano lo que convenga (sobre todo lo de seguridad) sin perder lo del sitio.
4. Compara `wrangler.jsonc` de PROYECTO con la plantilla de la base y los grupos de `<BASE>/pruebas/preguntas.md` con los del sitio. Aplica campos, bindings o grupos nuevos solo con OK, conservando los valores del sitio (nombre del Worker, `namespace_id`, directorio, `MODELO`). Si falta `MODELO`, el Worker nuevo usa `claude-haiku-5-5`: avísalo antes, porque cambia el modelo en producción. Si `ORIGENES_PERMITIDOS` ya tenía dominios, revísalos con el usuario: desde esta versión esos dominios sí pueden usar el chat.
5. **Wrangler**: si la versión de `package.json` es menor que la de `<BASE>/package.json`, súbela a esa misma (`npm install --save-dev --save-exact wrangler@VERSION`). Necesita Node 22.19 o más (`references/taller.md`).
6. Si viene de una versión sin Turnstile ni topes diarios, completa lo que falte: `public/_headers`, `data-turnstile`, las líneas locales de `.dev.vars` (las agrega el usuario en su editor, `llave.md`) y, antes de publicar, Turnstile y su secreto (`cuentas.md` parte B). Sin el secreto, el chat de producción queda "no disponible": avísalo antes del push.
7. Si el `<script>` no tiene `data-estilo="orbe"`, ofrece pasar al estilo orbe (`detectar.md` y `entrevista.md` §11). Solo con OK: cambia el aspecto del sitio publicado. Si falta `data-icono` o `data-avatar`, ofrece también los íconos del negocio (`references/logo.md`). Antes del commit, revisa el correo (`references/taller.md` §6).
8. Prueba en local, commit y, con OK, publica (`references/publicar.md`).

## 4. Modo afinar

1. Pregunta qué quiere ajustar (una respuesta, un precio, un horario, el tono, un tema prohibido) o qué falló en el sitio. Si quiere cambiar el logo o los íconos del chat, sigue `references/logo.md`. Si quiere empezar a guardar conversaciones o activar el panel, sigue `references/panel.md`.
2. Cambia solo `contexto/negocio.md` (y `pruebas/config.json` o `pruebas/preguntas.md` si cambian precios o contacto). Las reglas 1 a 9 conservan la redacción de la plantilla.
3. Corre `pruebas/ejecutar.mjs` y revisa a mano (`references/pruebas.md`). Si hace falta tocar el código: para todos los sitios, propónlo para la base; solo para este, `references/copia-propia.md`.
4. Commit y, con OK, publica (`references/publicar.md`).

## Cierre

Borra la carpeta temporal (§0.5). Resume en pocas líneas: modo, qué cambió, archivos propios, resultado de pruebas, direcciones (local y `workers.dev`) y pendientes del usuario (incluidos los puntos sin confirmar de `references/operacion.md` §1). Propón la revisión mensual (`operacion.md` §3). Ante un incidente, `operacion.md` §4. Para pasar a dominio propio, `references/dominio.md`.

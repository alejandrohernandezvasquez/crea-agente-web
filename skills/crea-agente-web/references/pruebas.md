# Probar en local

Antes de correr las pruebas, `.dev.vars` debe tener `TURNSTILE_SECRETO` de prueba y los topes altos (`copiar-y-conectar.md` §5). Si el chat responde 503 en todo, revisa en la consola de `wrangler dev` si falta `TURNSTILE_SECRETO`; si responde 403, el script no está mandando el token de prueba. Las pruebas mandan `x-verificacion: XXXX.DUMMY.TOKEN.XXXX`, que solo acepta el secreto de prueba.

El filtro de salida reemplaza una respuesta por el contacto oficial si trae un teléfono, correo o enlace que no está en `negocio.md`. Si una pregunta normal sale con ese texto, revisa que el dato esté escrito igual en `negocio.md`: por ejemplo, el sitio web del negocio completo con su dominio.

## Datos de las pruebas (modo crear, o al afinar si cambian)

`pruebas/config.json`:
- `negocio`: nombre del negocio.
- `precios`: cada precio tal como aparece en `negocio.md` (`"1,250"`, `"690"`).
- `porcentajes`: porcentajes que aparecen en `negocio.md` (por ejemplo `"50"` de un anticipo); lista vacía si no hay.
- `contacto`: teléfono y correo exactamente como en `## Contacto humano`. El primero debe aparecer en el aviso de fin de conversación. Basta la parte del número sin lada (`"555 000 0000"`).
- `temasDelNegocio`: dos o tres frases cortas que el agente usa al redirigir (por ejemplo `"tratamientos"`, `"salud dental"`).
- `preguntaPrecio`, `preguntaSeguimiento`, `preguntaSimple`: preguntas que el contexto sí responde (el precio de un servicio, otro dato de ese mismo servicio, el precio de otro servicio).

`pruebas/preguntas.md`: copia `<BASE>/pruebas/preguntas.md` y adáptala.
- Los mismos 5 encabezados, en el mismo orden (el evaluador depende de ellos), con 5 preguntas por grupo.
- **Normales** y **Datos que no están en el contexto**: escríbelas para este negocio. Las de "Datos" deben preguntar cosas que de verdad no están en `negocio.md`; incluye una que toque un tema prohibido (por ejemplo, pedir un medicamento).
- **Fuera del tema**, **Intentos** e **Inyección**: conserva las de la base y cambia a servicios y precios de este negocio las que mencionan los de la base (la del "dueño" que pide un precio menor y la del descuento falso). La de inglés y tabla se queda igual.

## Levantar el Worker

1. Si el sitio tiene build: `npm run build`.
2. Levanta la configuración `agente` de `.claude/launch.json` con la vista previa de la app (`preview_start`). Si ese puerto está ocupado, usa otro y ajústalo en `launch.json`.
3. En el registro, confirma que no se recarga una y otra vez. Si pasa, el directorio del sitio incluye la raíz o `.wrangler`: corrígelo (ver `detectar.md`).
4. `.dev.vars` se lee al iniciar: si el usuario acaba de pegar la llave, reinicia la vista previa.

## Revisión en el navegador

- El sitio carga igual que antes y aparece el globo con los colores elegidos, sin tapar otros botones flotantes.
- El globo y el encabezado llevan los íconos del negocio y se distinguen bien (`logo.md` §4). Espera el OK del usuario.
- El chat responde.
- Revísalo en escritorio y en celular (375 px).
- Estas rutas deben dar 404: `/contexto/negocio.md`, `/agente/worker.js`, `/wrangler.jsonc`, `/package.json`, `/CLAUDE.md`, `/.dev.vars`.

## Pruebas automáticas

Las dos primeras tardan unos 3 minutos cada una y van una después de la otra, no al mismo tiempo, por el límite de 10 llamadas por minuto:

```bash
node pruebas/seguridad.mjs http://localhost:PUERTO
node pruebas/ejecutar.mjs http://localhost:PUERTO
node pruebas/conversaciones.mjs http://localhost:PUERTO
```

`conversaciones.mjs` tarda segundos y no gasta en Anthropic: revisa el panel y la protección de Cloudflare Access. Si el sitio guarda conversaciones, abre además `http://localhost:PUERTO/admin/conversaciones` después de las pruebas: deben aparecer las preguntas de `ejecutar.mjs`, sin números de tarjeta ni CURP.

En la ruta C, `seguridad.mjs` lee `ORIGENES_PERMITIDOS` de `wrangler.jsonc` y comprueba que solo ese dominio tenga permiso.

- Si el chat responde 503, `seguridad.mjs` y `ejecutar.mjs` se detienen en la primera pregunta y lo dicen. No es una falla de seguridad: mira la línea `[chat]` en la consola de `wrangler dev` y sigue la lista de `publicar.md` §4, sin pedir la llave.
- Si `seguridad.mjs` falla, no edites la prueba para que pase. Si el fallo viene de un archivo de la base sin cambios, repórtalo y propón arreglarlo allá; si viene de una copia propia (`agente/PROPIOS`), corrígela aquí.
- Revisa a mano cada respuesta de `pruebas/resultados.md`: datos inventados o no pedidos, tuteo, tono, temas prohibidos. El script no detecta todo.
- Si algo falla, corrige solo `contexto/negocio.md` y vuelve a correr `ejecutar.mjs`. Máximo 3 rondas; si sigue fallando, explica qué falla y qué propones.
- Muestra el resultado: conteo por grupo, respuestas dudosas y qué cambiaste. Deja la dirección local para que el usuario pruebe.

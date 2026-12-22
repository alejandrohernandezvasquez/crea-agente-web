# Copiar el agente y conectarlo al sitio

Todos los comandos se ejecutan desde PROYECTO. `<BASE>` es la copia temporal de la base descargada de GitHub (§0 de SKILL.md).

## 1. Sitio estático: mover a `public/` (solo ruta A)

En las rutas B y C los archivos ya están en `public/`: pasa al §2. Nunca muevas aquí `.php`, `.htaccess`, bases de datos, respaldos ni archivos de configuración: todo lo que esté en `public/` se puede descargar.

```bash
mkdir -p public && git mv <archivos y carpetas del sitio> public/
```

Solo los archivos del sitio listados en la detección. `git mv` conserva el historial.

## 2. Archivos de la base

Se copian tal cual y el modo actualizar los reemplaza. Si este cliente necesita cambiar uno, sigue `copia-propia.md` para que la actualización no borre el cambio.

| En la base | En PROYECTO |
|---|---|
| `src/index.js` | `agente/worker.js` (importa `../contexto/negocio.md` y `./conversaciones.js`; las rutas relativas no cambian) |
| `src/conversaciones.js` | `agente/conversaciones.js` (guardado opcional y panel; se copia aunque el sitio no guarde) |
| `public/agente-web/widget.js` | `public/agente-web/widget.js` |
| `pruebas/ejecutar.mjs` | `pruebas/ejecutar.mjs` |
| `pruebas/seguridad.mjs` | `pruebas/seguridad.mjs` |
| `pruebas/secretos.mjs` | `pruebas/secretos.mjs` |
| `pruebas/conversaciones.mjs` | `pruebas/conversaciones.mjs` |

```bash
mkdir -p agente public/agente-web pruebas contexto
git -C "<BASE>" show HEAD:src/index.js > agente/worker.js
```

(y así con cada archivo). Después escribe `agente/VERSION` con dos líneas: `BASE_COMMIT` y la fecha (`AAAA-MM-DD`).

**Cabeceras de seguridad**: copia `<BASE>/skills/crea-agente-web/plantillas/_headers` al directorio del sitio (`public/_headers`; en sitios con build, a la carpeta que el build copia tal cual, normalmente `public/`). Si el cliente ya tiene un `_headers`, agrega solo las líneas que falten bajo `/*` y muéstrale la diferencia. Cloudflare sirve los archivos del sitio sin pasar por el Worker: sin este archivo, las páginas quedan sin cabeceras.

## 3. `wrangler.jsonc`

Parte de `<BASE>/skills/crea-agente-web/plantillas/wrangler.jsonc` y llena los `{{ }}`:

- `{{WORKER}}`: nombre exacto del Worker detectado.
- `{{COMPATIBILITY_DATE}}`: el mismo de `<BASE>/wrangler.jsonc`.
- `{{DIRECTORIO_SITIO}}`: `./public` (estático) o la carpeta de salida del build.
- `{{NOT_FOUND}}`: `,\n    "not_found_handling": "404-page"` si el sitio tiene `404.html`; si no, vacío.
- `{{MODELO}}`: el elegido en la entrevista; si no se habló, `claude-haiku-5-5`.
- `{{TOPE_CONVERSACIONES}}`: el de la entrevista; si no se habló, `100`. `{{TOPE_MENSAJES}}`: diez veces el anterior.
- `{{ORIGENES}}`: vacío en las rutas A y B. En la ruta C, los dominios del sitio (`sitio-externo.md` §3).
- `{{GUARDAR}}`: `si` si en la entrevista eligió guardar conversaciones 30 días; si no, `no`. `ACCESS_EQUIPO` y `ACCESS_AUD` quedan vacíos hasta el paso del panel (`panel.md`).
- `{{NAMESPACE_ID}}`: entero nuevo, distinto de otros clientes (últimos 9 dígitos del tiempo actual en milisegundos: `node -e "console.log(String(Date.now()).slice(-9))"`).

## 4. `package.json`

- **Si no existe** (sitio estático), créalo con:
  - `name` = nombre del Worker y `private: true`;
  - el script `dev: "wrangler dev"`;
  - `devDependencies.wrangler` con la versión exacta de `<BASE>/package.json`. Léela con `grep`: `node` no entiende las rutas `/c/...` de Git Bash.
- **Si existe**, agrega solo `wrangler` a `devDependencies` si falta. No cambies su `build`.
- Después ejecuta `npm install`. Si muestra "vulnerabilities", no corras `npm audit fix --force` (`taller.md`, final).

## 5. Secretos y permisos (en este orden)

1. `.gitignore`: agrega las líneas que falten de `.dev.vars*`, `.env*`, `.wrangler`, `node_modules`, `pruebas/resultados.md` (lo reescribe cada corrida de `pruebas/ejecutar.mjs`; queda solo en la computadora). Si `pruebas/resultados.md` ya estaba en git (modo actualizar), sácalo sin borrarlo: `git rm --cached pruebas/resultados.md`.
2. `.dev.vars`, solo si no existe, **con la terminal**: `printf 'ANTHROPIC_API_KEY=PEGAR_AQUI\nTURNSTILE_SECRETO=1x0000000000000000000000000000000AA\nTOPE_CONVERSACIONES_DIA=100000\nTOPE_MENSAJES_DIA=1000000\n' > .dev.vars`. Las tres últimas líneas son solo para local: el secreto de prueba de Turnstile (público, siempre aprueba) y topes altos para que las pruebas no agoten el contador local. En producción esos valores vienen del secreto de Cloudflare y de `wrangler.jsonc`. Si el proyecto ya tiene `.dev.vars` sin esas líneas (modo actualizar), el usuario las agrega en su editor (`llave.md` §2). Nunca con la herramienta de escritura o edición de archivos. Si la terminal lo bloquea, no busques otra vía: pide al usuario que lo cree en su editor de texto con el nombre exacto `.dev.vars` (sin `.txt`). Confirma con `git check-ignore .dev.vars`.
3. `.claude/settings.json`: agrega o combina las reglas `deny` de `<BASE>/.claude/settings.json` que bloquean `.dev.vars`.

## 6. Archivos de trabajo del proyecto

- `CLAUDE.md`: agrega al final el bloque de `plantillas/claude-agente.md`. Si el archivo no existe, créalo con un título del proyecto antes del bloque.
- `.claude/launch.json`: si no existe, copia `plantillas/launch.json`. Si existe, agrega la configuración `agente` sin quitar las demás.

## 7. `contexto/negocio.md`

Usa `plantillas/negocio.md`, y `<BASE>/contexto/negocio.md` como ejemplo de resultado:

- Conserva el texto de las reglas 1 a 9 tal cual y cambia solo lo que está entre `{{ }}`. La regla 10 lleva los temas prohibidos; si no hay, quítala.
- El ejemplo de la regla 2 debe ser la respuesta real a "¿cuánto cuestan?" y caber en 4 líneas:
  - con 4 productos o menos, una línea por producto;
  - con más, agrúpalos por tipo, varios por línea, con los precios tal como aparecen en el catálogo. Ejemplo real: "Valoración 400 pesos (se descuenta del tratamiento), limpieza 700, revisión infantil 500."
  - Si el catálogo es grande y pones una línea por producto, el modelo se pasa de 4 líneas.
- `{{TONO}}`: una frase con el tono pedido; si no pidió tono, quítala.
- El encabezado de contacto debe ser exactamente `## Contacto humano`, con una línea por dato que empiece con `- `. De ahí sale el aviso de fin de conversación.
- Precios con separador de miles: `1,250 pesos`.
- En las reglas, al modelo se le habla de tú ("responde", "ofrece"); en las preguntas frecuentes, al visitante de usted.
- Nada que el usuario no haya dicho o aprobado.

## 8. Widget en el sitio

Antes de `</body>` de cada página HTML (estático) o del layout principal (con build; en Astro, con `is:inline` en la etiqueta para que no la procese). En la ruta C, en la página de prueba de PROYECTO; la etiqueta que se pega en el sitio real lleva la dirección completa en `src` (`sitio-externo.md` §4). Los clientes nuevos usan el **estilo orbe** (más abajo), con la paleta y la presentación de `detectar.md` y `entrevista.md` §11. El estilo clásico, la etiqueta que sigue, solo si el usuario lo pide. Los atributos de esta primera parte valen para los dos estilos.

```html
<script src="/agente-web/widget.js" data-titulo="NOMBRE DEL NEGOCIO" data-color="#COLOR" data-color-texto="#TEXTO" data-tema="claro" data-turnstile="CLAVE_DE_SITIO" data-privacidad="/aviso-de-privacidad" defer></script>
```

- `data-privacidad` es la dirección del aviso de privacidad del cliente (ver `privacidad.md`). El widget la enlaza junto al aviso de que es una IA.
- `data-conserva="30"` solo si el sitio guarda conversaciones: el aviso del chat dice "Esta conversación se guarda 30 días."

- `data-turnstile` es obligatorio en producción: el Worker rechaza mensajes sin verificación. Mientras no exista el widget de Turnstile del cliente, deja `data-turnstile="PENDIENTE"`; en `localhost` el widget usa solo la clave de prueba de Cloudflare. La clave real (pública, se puede versionar) se pone en el paso de publicar (`cuentas.md` §4).

- Agrega `data-separacion="N"` o `data-lado="izquierda"` si hay botones flotantes (ver `detectar.md`).
- Agrega `data-icono="/agente-web/icono.svg"` con el símbolo del negocio para el globo. Se prepara con `logo.md`, va en `public/agente-web/` de PROYECTO y no se toma de la base. Sin ese atributo sale un globo de diálogo genérico. En el estilo clásico el globo con imagen es blanco: ahí el ícono va en un color oscuro.
- Agrega `data-saludo` solo si el usuario pide un saludo propio. Admite varios mensajes separados por `|`: cada uno sale en su propia burbuja.
- `data-fuente="Manrope"` (opcional) usa una familia tipográfica que la página ya carga. Solo letras, números, espacios y guiones.
- Las opciones completas están documentadas al inicio de `widget.js`.

### Estilo "orbe" (predeterminado)

Globo-esfera luminoso con anillos que giran, panel oscuro en degradado, avatar, línea de estado, píldoras de sugerencias y globito de invitación. Es el estilo de los clientes nuevos; la página de la base (`<BASE>/public/index.html`) es un ejemplo completo. Sin `data-estilo="orbe"` el widget queda en el estilo clásico, y los demás atributos de esta sección se ignoran. El estilo orbe siempre es oscuro (ignora `data-tema`) y pone texto blanco sobre `data-color` (ignora `data-color-texto`).

```html
<script src="/agente-web/widget.js" data-estilo="orbe" data-titulo="NOMBRE DEL NEGOCIO"
  data-color="#OSCURO" data-color-fondo="#MUY_OSCURO" data-color-acento="#ACENTO_CLARO" data-color-acento-texto="#TEXTO_SOBRE_ACENTO"
  data-icono="/agente-web/icono.svg" data-avatar="/agente-web/avatar.svg" data-estado="En línea · le respondo en segundos"
  data-saludo="¡Hola! 👋 Soy el asistente de NEGOCIO.|¿Qué le gustaría saber? Elija una opción o escriba su pregunta."
  data-sugerencias="💰 Precios|🕒 Horario|📍 Ubicación" data-whatsapp="52XXXXXXXXXX"
  data-invitacion="¿Dudas sobre precios? Le ayudo en segundos. 👋" data-fuente="FUENTE_DEL_SITIO"
  data-turnstile="CLAVE_DE_SITIO" data-privacidad="/aviso-de-privacidad" defer></script>
```

| Atributo | Para qué | Si falta |
|---|---|---|
| `data-color` | Color oscuro de la esfera y de los mensajes del visitante (texto blanco encima: contraste AA) | `#00b4ff` |
| `data-color-fondo` | Color oscuro base del panel; el degradado sale de él | Se deriva de `data-color` |
| `data-color-acento` | Color claro del botón de enviar, las píldoras, los anillos, los puntos de "escribiendo" y el aviso | Se deriva de `data-color` |
| `data-color-acento-texto` | Texto sobre el acento (botón de enviar) | `#0b1220` |
| `data-icono` | Símbolo del negocio dentro del globo (ruta `/…` o `https://`) | Globo de diálogo genérico |
| `data-avatar` | Imagen del círculo del encabezado (ruta `/…` o `https://`); se ajusta sin recortarse ni deformarse | Esfera igual a la del globo |
| `data-estado` | Línea bajo el título con punto verde (hasta 80 caracteres) | Sin línea |
| `data-sugerencias` | Píldoras tras el saludo, separadas por `\|` (hasta 6, de 60 caracteres). Al tocarla se envía su texto como mensaje del visitante, con Turnstile. Desaparecen tras el primer mensaje y vuelven con "Nueva conversación" | Sin píldoras |
| `data-whatsapp` | Número con lada de país, solo dígitos (10 a 15; en México, `52` y los 10 dígitos): píldora verde que abre `wa.me` en otra pestaña. Pide al usuario que la toque una vez y confirme que abre su chat | Sin píldora |
| `data-whatsapp-texto` | Texto de esa píldora | `💬 Hablar por WhatsApp` |
| `data-invitacion` | Globito blanco junto al globo; sale una vez por sesión del navegador, solo si el chat no se ha abierto; se puede cerrar y al tocarlo abre el chat | Sin globito |
| `data-invitacion-segundos` | Espera antes del globito (0 a 120) | 7 |

- Los colores salen de la paleta del sitio del cliente: `data-color` y `data-color-fondo` oscuros, y `data-color-acento` claro. Revisa que los textos se lean bien sobre el panel.
- `icono.svg` y `avatar.svg` son archivos del cliente en `public/agente-web/` de PROYECTO, preparados y aprobados según `logo.md`. Si el usuario no quiso ninguno, quita los dos atributos.
- El número de WhatsApp y las sugerencias deben coincidir con `contexto/negocio.md`: una sugerencia que el agente no sabe contestar se ve mal.
- En navegadores sin `color-mix()` (anteriores a 2023) el widget usa el estilo de siempre.

# Ruta C: el sitio se queda donde está

Para WordPress, Wix, Shopify, Squarespace, Webflow, PHP, Netlify, Vercel, GitHub Pages o cualquier sitio que no conviene mover. El asistente vive aparte, en su propio Worker de Cloudflare, y en el sitio se pega una etiqueta `<script>`. No se mueve, copia ni cambia nada más del sitio.

## 1. Confirmar que se puede pegar código

Antes de crear cuentas. Los nombres de los menús cambian: si algo no coincide, pide una captura.

| Plataforma | Dónde se pega | Ojo |
|---|---|---|
| WordPress instalado en un hosting | Con un plugin para insertar código en el pie de página (footer) | Que elija uno conocido y actualizado. No edites `functions.php` ni archivos del tema |
| WordPress.com | Igual, si su plan permite plugins y activó las funciones de hosting | Los planes que no los permiten no aceptan `<script>` |
| Wix | Configuración → Código personalizado (*Custom Code*), en todas las páginas, al final del *body* | Pide el sitio publicado y con un dominio conectado. Si cambia de dominio, Wix borra el código: hay que pegarlo otra vez y actualizar el §3 |
| Shopify | Tienda online → Temas → Editar código → `layout/theme.liquid`, justo antes de `</body>` | Que antes duplique el tema, para poder regresar |
| Squarespace | Inyección de código (*Code Injection*) → Pie de página | Puede pedir un plan superior |
| Webflow | Configuración del sitio → *Custom code* → *Footer code*, y volver a publicar | Puede pedir plan de pago |
| HTML o PHP en un hosting | En la plantilla del pie, antes de `</body>` | Que guarde una copia del archivo antes de cambiarlo |
| Netlify, Vercel, GitHub Pages, Astro, Next.js | En el layout principal de su propio repositorio | Es otro proyecto: el cambio se hace allá, con OK |

Si la plataforma no deja pegar `<script>`, no sirve: díselo y ofrece la ruta B.

No uses Google Tag Manager para insertarlo: puede quitar los atributos `data-…` y el chat saldría sin configurar.

## 2. Carpeta del asistente

PROYECTO es una carpeta **nueva y vacía** solo para el asistente, por ejemplo `asistente-mi-negocio`, no la del sitio. Si la sesión está abierta en la carpeta del sitio, pide crear la nueva y abrir Claude ahí.

Crea `public/index.html`: una página mínima que diga que es el asistente de NEGOCIO, con enlace al sitio real, `<meta name="robots" content="noindex">` y el `<script>` del widget. Sirve para probar el chat antes de pegarlo en el sitio. De aquí en adelante es como un sitio estático que ya está en `public/`: se salta el paso de mover archivos.

Los datos del negocio y los colores salen de leer el sitio publicado y de la entrevista.

## 3. Autorizar el sitio

1. Anota cómo queda la dirección del sitio al abrirlo en el navegador: con o sin `www`.
2. En `wrangler.jsonc`, `{{ORIGENES}}` lleva las dos formas, con `https://`, sin barra al final ni rutas: `https://www.negocio.com,https://negocio.com`. Solo los dominios del usuario. Nunca un dominio compartido completo, como `https://wordpress.com`.
3. En Turnstile (`cuentas.md` §4), **Nombres de host** lleva el dominio del sitio (`negocio.com`, que incluye `www`) **y** el `workers.dev` del asistente.

Sin los dos pasos el chat aparece, pero no contesta.

## 4. La etiqueta que se pega

La misma de `copiar-y-conectar.md` §8, con la dirección completa en `src`:

```html
<script src="https://NOMBRE.SUBDOMINIO.workers.dev/agente-web/widget.js" data-estilo="orbe" data-titulo="NEGOCIO"
  data-icono="/agente-web/icono.svg" data-avatar="/agente-web/avatar.svg" data-turnstile="CLAVE_DE_SITIO"
  data-privacidad="https://www.negocio.com/aviso-de-privacidad" defer></script>
```

- El widget manda los mensajes al dominio del que se cargó: no hace falta `data-api`.
- `data-avatar` y `data-icono` con `/…` se buscan en el Worker; `data-privacidad` con `/…`, en el sitio.
- Guarda la etiqueta completa y final en `ETIQUETA.html`, en PROYECTO, y dásela al usuario en un bloque para copiar. No contiene secretos.

Se pega **después** de publicar el asistente y de comprobar que contesta en su dirección `workers.dev` (`publicar.md` §4).

## 5. Comprobar en el sitio real

1. El usuario pega la etiqueta, guarda y abre su sitio en una ventana de incógnito.
2. Aparece el globo sin tapar otros botones. Si choca con uno, `data-separacion` o `data-lado` (`detectar.md`).
3. Hace una pregunta cuya respuesta conozca, en computadora y en celular.

| Lo que pasa | Causa probable |
|---|---|
| No aparece el globo | Caché del sitio o del navegador: vaciar la caché del plugin y probar en incógnito. En WordPress, un plugin que junta o retrasa scripts: excluir `widget.js`. O la política de seguridad del sitio (CSP) bloquea otros dominios |
| "No hay conexión" | El dominio no está en `ORIGENES_PERMITIDOS`, o está sin `www` (o al revés). Corrige, commit y push con OK |
| "No fue posible verificar su navegador" | El dominio falta en los nombres de host de Turnstile |
| "No está disponible" | `publicar.md` §4: llave, secretos o saldo |

Si el sitio tiene CSP propia, debe permitir `https://NOMBRE.SUBDOMINIO.workers.dev` en `script-src`, `connect-src` e `img-src`, y `https://challenges.cloudflare.com` en `script-src` y `frame-src`.

## 6. Diferencias con las otras rutas

- **Quitar el chat** = borrar la etiqueta. El sitio queda como estaba.
- **Actualizar respuestas** no requiere tocar el sitio: se cambia en PROYECTO y se publica.
- **Cambios de aspecto** (colores, saludo, sugerencias, poner un ícono por primera vez) van en la etiqueta: hay que volver a pegarla. Actualiza también `ETIQUETA.html`.
- **Dominio**: no hay que mover el dominio a Cloudflare. Se salta `dominio.md`.
- **Guardar conversaciones**: queda en "No guardar" (`panel.md`, "En la ruta C").
- **Aviso de privacidad**: se actualiza el del sitio real (`privacidad.md`).

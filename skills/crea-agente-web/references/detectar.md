# Detectar el proyecto

Primero se elige la ruta con `rutas.md`. Este archivo aplica completo a la ruta A. En la B, la revisión de alcance y el Worker. En la C, la revisión de alcance, el Worker, los colores y los botones flotantes, que se leen del sitio publicado.

## Revisión de alcance (todos los modos, antes de cualquier cambio)

Confirma que la sesión trabaja sobre el negocio correcto y sobre nada más:

1. **Carpeta**: `pwd` es PROYECTO y no es la base ni una carpeta que contenga varios proyectos (si hay varios `.git` o `package.json` en subcarpetas, detente y pregunta cuál es).
2. **Remoto**: `git remote -v` apunta a un solo repositorio de GitHub, distinto del de la base. Muéstralo y pide confirmación de que es el del cliente.
3. **Worker**: el nombre sale solo de este repositorio (checks de sus commits o `wrangler.jsonc` existente). Nunca uses `wrangler` ni el panel para listar Workers, rutas, zonas o dominios de la cuenta.
4. **Dónde está publicado hoy**: lo confirmado en `rutas.md`. Si el repo ya publica en otro servicio (Netlify, Vercel, GitHub Pages), detente: mover archivos y hacer push puede tumbar el sitio actual. Va la ruta C o, si el usuario quiere mudarse a Cloudflare, trabaja en una **copia de la carpeta con un repo nuevo**, sin tocar el original hasta que el dominio apunte al sitio nuevo.
5. **Dominio en producción**: busca en PROYECTO `routes`, `custom_domain` o `zone_name` en la configuración de wrangler, un archivo `CNAME` o un dominio propio en `sitemap.xml`, `robots.txt` o las etiquetas `canonical`. Si hay un dominio propio que ya atiende visitantes reales, avisa: cualquier push lo cambia en producción. Sigue solo con OK explícito y trabaja en local hasta el paso de publicar.
6. **Mismo negocio**: el nombre del negocio en el sitio coincide con el que dice el usuario. Si el repositorio parece de otro cliente, detente.

Muestra el resultado en una tabla corta (Ruta, Carpeta, Remoto, Worker, Publicado en, Dominio, Negocio) antes de seguir.

## Modo crear

## Tipo de sitio

- **Estático**: `index.html` en la raíz y sin script `build` en `package.json`.
  - Sus archivos (HTML, CSS, JS, imágenes, fuentes, favicon, `robots.txt`, `sitemap.xml`, etc.) se moverán a `public/` con `git mv`. `public/` será lo único que se publique.
  - Nunca se publica la raíz del proyecto: `wrangler dev` recarga sin fin por su carpeta `.wrangler`, y cualquier archivo nuevo (notas, borradores, `CLAUDE.md`) quedaría público.
  - Si ya existe `public/` con otro uso, detente y pregunta.
  - Revisa las rutas del HTML: las relativas (`styles.css`, `img/foto.jpg`) siguen funcionando al mover todo junto; avisa si hay rutas que apunten fuera de lo que se mueve.
- **Con build** (Astro, Vite u otro que genere archivos estáticos): `package.json` con script `build`. Si usa un servidor (`rutas.md` §2), no es de esta ruta.
  - Directorio del sitio = carpeta de salida (Astro: `./dist`; Vite: `./dist`; confirma en su configuración).
  - El widget va en `public/agente-web/widget.js` para que el build lo copie.
  - El `<script>` va en el layout principal.
- Otro caso: explica lo que ves y pregunta.

## Worker de Cloudflare

Lee el nombre en los checks del último commit publicado:

```bash
gh api repos/DUEÑO/REPO/commits/SHA/check-runs --jq '.check_runs[] | .name'
```

- `Workers Builds: NOMBRE` → ese es el Worker. Si no hay `gh` con sesión, salta este comando y pregunta.
- Si no aparece, pregunta si el sitio ya está en Cloudflare. Si sí, pide el nombre del Worker en el panel. Si no (sitio nuevo en Cloudflare), propón un nombre corto en minúsculas y con guiones (por ejemplo `estudio-faro`): será el `name` de `wrangler.jsonc` y el nombre del proyecto al conectar Workers Builds (`cuentas.md` §5).
- Si el sitio está en Cloudflare **Pages** (no Workers), va la ruta C (`rutas.md`): Pages sigue sirviendo el sitio y el asistente es un Worker aparte.
- Si ya existe `wrangler.jsonc`, `wrangler.toml` o `wrangler.json`, detente y muéstralo: hay que combinarlo a mano con OK.
- Si ya existen `contexto/` o `pruebas/` sin `agente/`, detente y pregunta.

## Colores, fuente y estilo

El estilo predeterminado es **orbe** (`copiar-y-conectar.md` §8). Saca su paleta de la del sitio: variables CSS (`--accent`, `--primary`, `--brand`), botones, encabezado y pie oscuros.

| Atributo | Qué buscar | Contraste mínimo |
|---|---|---|
| `data-color` | Color oscuro de la marca (esfera y mensajes del visitante) | Texto blanco encima: 4.5:1 |
| `data-color-fondo` | Muy oscuro de la misma familia (pie o encabezado oscuro, o la marca oscurecida) | Texto blanco encima: 4.5:1 |
| `data-color-acento` | Claro o vivo de la marca (botón de enviar, píldoras, anillos) | Sobre el fondo: 3:1 |
| `data-color-acento-texto` | Casi negro de la misma familia | Sobre el acento: 4.5:1 |

- Si la marca solo tiene un color claro (amarillo, verde limón), úsalo como acento y oscurécelo para `data-color` y `data-color-fondo`.
- Revisa cada par con este cálculo antes de proponerlo y ajusta el tono si no llega al mínimo:
  ```bash
  node -e 'const L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};const [a,b]=process.argv.slice(1),x=L(a),y=L(b);console.log(((Math.max(x,y)+.05)/(Math.min(x,y)+.05)).toFixed(2))' "#FFFFFF" "#1F64A0"
  ```
- **Fuente**: la `font-family` del cuerpo del sitio, solo si la página ya la carga (enlace de Google Fonts, `@font-face` o fuente local). Si no, no pongas `data-fuente`.
- **Estilo clásico** (solo si el usuario lo pide): color principal de la marca, texto que mejor contraste sobre él (blanco o casi negro) y tema `claro` u `oscuro` según el fondo del sitio.

## Botones flotantes

Busca en el CSS elementos `position: fixed` en las esquinas inferiores (el botón de WhatsApp es lo más común). Si ocupan la esquina derecha:
- `data-separacion` = alto del botón + su margen inferior − 20 + 14 de espacio. Ejemplo: botón de 60 px a 22 px del borde → 76.
- O `data-lado="izquierda"` si el usuario lo prefiere.

## Tabla para el usuario

| Dato | Detectado |
|---|---|
| Tipo de sitio | … |
| Archivos que se mueven a `public/` (solo estático) | … |
| Páginas o layout donde va el widget | … |
| Worker de Cloudflare | … |
| Repositorio | … |
| Estilo, colores (con su contraste) y fuente | … |
| Botones flotantes | … |
| Base | `BASE_COMMIT` |

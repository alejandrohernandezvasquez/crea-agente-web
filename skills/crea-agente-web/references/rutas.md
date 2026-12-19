# ¿Qué ruta le toca a este sitio?

Se decide **antes** de crear cuentas, pagar saldo, mover archivos o subir algo. Elegir mal puede tumbar un sitio que ya funciona.

## 1. Preguntar siempre

1. ¿Ya tienes sitio web? Si sí, ¿cuál es su dirección y con qué se hizo (WordPress, Wix, Shopify, alguien me lo programó, no sé)?
2. ¿Tienes los archivos del sitio en esta carpeta?

Si los archivos están en su GitHub y no en la computadora, conecta GitHub (`taller.md` §5) y descárgalos en la carpeta vacía. `gh repo clone` falla si ya existe `.claude/`, que Claude crea al guardar permisos; así funciona siempre (`RAMA` es la principal: `gh repo view DUEÑO/REPO --json defaultBranchRef --jq .defaultBranchRef.name`):

```bash
git init -b RAMA && git remote add origin https://github.com/DUEÑO/REPO.git && git fetch origin && git checkout -B RAMA --track origin/RAMA
```

Después sigue con el §2. Una carpeta cuenta como vacía aunque tenga carpetas ocultas como `.claude` o `.git`.

Si tiene dirección pero no sabe con qué se hizo, míralo tú: `curl -sIL DIRECCION` y `curl -sL DIRECCION | head -c 20000`.

| Pista | Plataforma |
|---|---|
| `/wp-content/`, `/wp-json/` | WordPress |
| `static.wixstatic.com`, cabecera `x-wix-…` | Wix |
| `cdn.shopify.com` | Shopify |
| `static1.squarespace.com` | Squarespace |
| `assets.website-files.com`, `cdn.prod.website-files.com` | Webflow |
| cabecera `x-nf-request-id` o `server: Netlify` | Netlify |
| cabecera `x-vercel-id` | Vercel |
| dirección `*.github.io` o cabecera `x-github-request-id` | GitHub Pages |

Son pistas, no pruebas: confírmalo con el usuario.

## 2. Buscar en la carpeta

Aunque el usuario diga que es un sitio sencillo, revisa si hay algo de esto:

- **Publicación en otro servicio**: `netlify.toml`, `_redirects`, `.netlify/`, `vercel.json`, `.vercel/`, `CNAME`, `.github/workflows/` que publiquen, `firebase.json`. Si hay remoto en GitHub y sesión de `gh`: `gh api repos/DUEÑO/REPO/pages` (200 = GitHub Pages) y los checks del último commit.
- **Código que corre en un servidor**: archivos `.php`, `.asp`, `.aspx`, `.jsp`, `.py`, `.rb` o `.cgi` del sitio, `.htaccess`, `wp-config.php`, bases de datos (`.sql`, `.sqlite`, `.db`), o formularios cuyo `action` apunta a uno de ellos (`grep -rniE '<form[^>]*action=' --include=*.html .`).
- **Build con servidor**: en Astro, un `adapter` u `output: "server"` en su configuración; Next.js, Nuxt, SvelteKit o Remix con rutas de servidor.

## 3. La ruta

| Situación | Ruta |
|---|---|
| No tiene sitio, o la carpeta está vacía y quiere uno nuevo | **B · Sitio nuevo** → `sitio-nuevo.md`, y luego sigue como la A |
| Tiene los archivos, son HTML o un build estático (Astro, Vite), y **no está publicado** o ya está en Cloudflare Workers | **A · Integrado**: el mismo Worker sirve el sitio y el chat |
| Tiene los archivos, son estáticos, y está publicado en **otro servicio** (Netlify, Vercel, GitHub Pages, Cloudflare Pages, hosting) | **C**, salvo que el usuario pida mudarse a Cloudflare y entienda que el sitio actual se queda donde está hasta cambiar el dominio |
| WordPress, Wix, Shopify, Squarespace, Webflow u otro constructor | **C · Aparte** → `sitio-externo.md` |
| Cualquier señal de servidor del §2 | **C**. Nunca copies esos archivos a `public/`: quedarían descargables, con las contraseñas que tengan, y los formularios dejarían de funcionar |

**Ruta C**: el sitio se queda donde está y como está. El asistente vive en su propia carpeta y su propio Worker, y en el sitio se pega una línea de código.

Dile al usuario qué ruta le toca y por qué, en dos líneas, y espera su "sí". Si dudas entre dos, elige C: no toca el sitio actual.

## Qué no se puede

- Sitios donde el usuario no puede agregar código (algunos planes gratuitos, perfiles de redes sociales, Google Business Profile, Linktree). Díselo antes de que cree cuentas. Alternativa: una página propia con la ruta B.
- Atender por WhatsApp, Instagram o teléfono: este agente vive en una página web.

# Cuentas y Cloudflare desde cero

Todo lo que se hace en un panel lo hace el usuario en su navegador; tú le das el paso exacto, una cosa a la vez, y esperas su "listo". Pregunta primero qué cuentas ya tiene y salta lo que esté hecho. Recomiéndale activar la verificación en dos pasos (2FA) en cada cuenta.

## Parte A · Al inicio (fase 1)

### 1. Anthropic (el cerebro del agente)

Explícalo en dos líneas: la llave es como la tarjeta de gasolina del agente; se paga por uso (centavos por conversación), aparte de su plan de Claude.

1. Cuenta en https://platform.claude.com (la consola de Claude; antes console.anthropic.com), con su correo o con Google.
2. **Saldo**: Settings → Billing → agregar al menos 5 dólares. Sin saldo, el agente responde "no disponible".
3. **Espacio de trabajo por sitio**: Settings → Workspaces → Create workspace, con el nombre del sitio (por ejemplo, "Estudio Faro (demo)"). Así cada sitio tiene su llave y su gasto aparte, y se puede revocar sin afectar a los demás.
4. **Límite de gasto**: en ese espacio de trabajo, Limits → límite mensual. Para un demo, de 5 a 10 dólares.

La llave se crea después, en la fase 5 (`llave.md`), cuando ya existe `.dev.vars` para pegarla.

### 2. Cloudflare (donde vive el sitio y el agente)

1. Cuenta gratis en https://dash.cloudflare.com/sign-up. El plan Free alcanza.
2. Que abra **Workers y Pages** una vez: la primera vez Cloudflare le pide elegir su subdominio `workers.dev` (por ejemplo `minombre.workers.dev`). Pídele que te lo diga: las direcciones de prueba quedan como `NOMBRE-DEL-WORKER.SUBDOMINIO.workers.dev`.

### 3. GitHub (donde se guarda el código)

1. Cuenta gratis en https://github.com si no tiene.
2. PROYECTO debe ser un repo git con remoto en GitHub (`git remote -v`):
   - Sin `.git`: `git init -b main` y un primer commit del sitio tal como está.
   - Sin remoto: si `gh auth status` responde, con su "sí" crea un repo **privado**: `gh repo create NOMBRE --private --source=. --push`. Si no hay `gh`, pídele que cree un repo privado vacío en github.com → New repository, que te pase la dirección, y haz `git remote add origin URL` y `git push -u origin main` con su "sí".

## Parte B · Antes del primer push (fase 7)

### 4. Turnstile (filtro anti-bots del chat)

Sin Turnstile el chat de producción responde "no disponible".

1. dash.cloudflare.com → **Turnstile → Agregar widget**. Nombre: el del sitio. Nombres de host: `NOMBRE-DEL-WORKER.SUBDOMINIO.workers.dev` (y después el dominio propio, `dominio.md`). Modo: **Administrado (Managed)**. Crear.
2. La **clave de sitio** es pública: que te la pase en el chat. Ponla en `data-turnstile` del `<script>` del widget en todas las páginas (reemplaza `PENDIENTE`) y haz commit.
3. La **clave secreta** no se pega en el chat: la guarda en su portapapeles o en una nota para el paso 6.

### 5. Conectar el repo con Workers Builds

Si los checks de los commits ya muestran `Workers Builds: NOMBRE` (`detectar.md`), el repo ya está conectado: salta al paso 6. Si no:

1. Haz primero el push con OK (`publicar.md` §2), para que GitHub ya tenga el agente.
2. dash.cloudflare.com → **Workers y Pages → Crear → Importar un repositorio → GitHub**. Si pide instalar la app de Cloudflare en GitHub, que dé acceso **solo a este repositorio**.
3. Elige el repo y deja:
   - **Nombre del proyecto**: exactamente el `name` de `wrangler.jsonc` (si no coincide, el build falla).
   - **Comando de compilación**: vacío en sitios estáticos; `npm run build` si el sitio tiene build.
   - **Comando de implementación**: `npx wrangler deploy`.
   - Rama de producción: `main`.
4. **Guardar e implementar**. El primer build tarda un par de minutos; sigue el avance con `publicar.md` §3.

### 6. Secretos del Worker

En dash.cloudflare.com → **Workers y Pages → NOMBRE-DEL-WORKER → Configuración → Variables y secretos → Agregar**, tipo **Secreto**, uno por uno, y **Implementar**:

| Nombre | Valor |
|---|---|
| `ANTHROPIC_API_KEY` | La llave del espacio de trabajo de este sitio (la misma de `.dev.vars`) |
| `TURNSTILE_SECRETO` | La clave secreta del paso 4 |

Nunca se pegan en el chat. Si un secreto falta, el sitio funciona pero el chat responde "no disponible". Cuando estén los dos, sigue con la verificación de `publicar.md` §4.

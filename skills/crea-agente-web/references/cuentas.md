# Cuentas y Cloudflare desde cero

Todo lo que se hace en un panel lo hace el usuario en su navegador; tú le das el paso exacto, una cosa a la vez, y esperas su "listo". Pregunta primero qué cuentas ya tiene y salta lo que esté hecho. Recomiéndale activar la verificación en dos pasos (2FA) en cada cuenta.

**Nombres de los menús.** Los paneles pueden estar en español o en inglés y cambian de lugar seguido. La primera vez que nombres un menú o botón, da los dos nombres, por ejemplo **Workers y Pages** (*Workers & Pages*). Si no lo encuentra, que lo busque con el buscador de arriba del panel o que te mande una captura. No inventes rutas: si algo no coincide con esta guía, pide la captura.

**Lo que nunca va en el chat:** la llave de Anthropic y la clave secreta de Turnstile. **Sí puede ir:** el subdominio `workers.dev`, la clave de sitio de Turnstile (es pública) y las líneas `[chat]` del registro del Worker.

## Parte A · Al inicio (fase 2)

Antes de empezar, dale un mapa en tres líneas de lo que hará en el navegador:
- Ahora (unos 10 minutos): dejar listo Anthropic (saldo, espacio de trabajo y límite de gasto) y ver su subdominio de Cloudflare.
- En la fase 5: crear la llave de Anthropic y pegarla en un archivo que tú le abres, nunca en el chat.
- Al publicar, en la fase 7 (unos 15 minutos): crear Turnstile, conectar GitHub con Cloudflare y guardar dos secretos.

Si en Cloudflare ve pantallas para crear, importar o **Implementar** (*Deploy*) un proyecto, que no haga clic todavía: eso va en la fase 7.

### 1. Anthropic (el cerebro del agente)

Explícalo en dos líneas: la llave es como la tarjeta de gasolina del agente; se paga por uso (centavos por conversación), aparte de su plan de Claude.

1. Cuenta en https://platform.claude.com (la consola de Claude; antes console.anthropic.com), con su correo o con Google.
2. **Saldo**: https://platform.claude.com/spending/billing → agregar al menos 5 dólares. Sin saldo, el agente responde "no disponible".
3. **Espacio de trabajo por sitio**: https://platform.claude.com/settings/workspaces → **Create workspace**, con el nombre del sitio (por ejemplo, "Estudio Faro (demo)"). Así cada sitio tiene su llave y su gasto aparte, y se puede revocar sin afectar a los demás.
4. **Límite de gasto**: https://platform.claude.com/spending/spend-limits → en **Workspace limits** elige ese espacio de trabajo → **Set limit** en **Monthly spend limit**. Para un demo, de 5 a 10 dólares. Al llegar al límite el chat responde "no disponible" hasta el mes siguiente o hasta que lo suba.

La llave se crea después, en la fase 5 (`llave.md`), cuando ya existe `.dev.vars` para pegarla.

### 2. Cloudflare (donde vive el sitio y el agente)

1. Cuenta gratis en https://dash.cloudflare.com/sign-up. El plan Free alcanza.
2. Que abra **Workers y Pages** (*Workers & Pages*; en algunos menús está dentro de **Compute**) una vez: la primera vez Cloudflare le pide elegir su subdominio `workers.dev` (por ejemplo `minombre.workers.dev`). Si ya lo eligió antes, aparece en esa página, en un recuadro **Subdominio** (*Subdomain*), o en la configuración de la cuenta. Pídele que te lo diga: las direcciones de prueba quedan como `NOMBRE-DEL-WORKER.SUBDOMINIO.workers.dev`. El subdominio es de toda su cuenta: cambiarlo cambia también la dirección de sus otros proyectos en `workers.dev`.

### 3. GitHub (donde se guarda el código)

1. Cuenta gratis en https://github.com si no tiene. Conecta la computadora con `taller.md` §5 y revisa el nombre y correo de los commits con §6.
2. PROYECTO debe ser un repo git con remoto en GitHub (`git remote -v`):
   - Sin `.git`, en este orden, para que nada privado llegue a GitHub:
     1. `git init -b main`.
     2. Crea o completa `.gitignore` **antes** del primer `git add`: `.dev.vars*`, `.env*`, `.wrangler`, `node_modules`, `.DS_Store`, `pruebas/resultados.md`, más la carpeta de salida si el sitio tiene build (`dist`).
     3. `git add -A`, revisa la lista con `git diff --cached --name-only` y corre `node "<BASE>/pruebas/secretos.mjs"` desde PROYECTO (`<BASE>`, §0 de SKILL.md). Busca además respaldos, bases de datos, `.zip`, hojas de cálculo con clientes y archivos con contraseñas: el escáner no los reconoce todos.
     4. Saca lo que no deba ir (`git rm --cached ARCHIVO` y su línea en `.gitignore`), repite el paso 3 y solo entonces haz el commit.
   - Con `.git` pero nunca revisado: corre el escáner antes de cualquier push. Si una llave ya está en un commit, hay que revocarla (`llave.md` §3).
   - Sin remoto: con su "sí", crea un repo **privado**: `gh repo create NOMBRE --private --source=. --push`. En la ruta C el repo es el del asistente, nunca el del sitio.

## Parte B · Antes del primer push (fase 7)

Antes de empezar, dale el mapa: son tres cosas en Cloudflare, en este orden, y tú le dices cada clic.
1. **Turnstile**: el filtro anti-robots. Te pasa la clave de sitio (pública); la secreta la copia después, directo de Cloudflare.
2. **Conectar GitHub**: Cloudflare publica el sitio solo cada vez que se sube un cambio.
3. **Dos secretos**: la llave de Anthropic y la clave secreta de Turnstile, guardadas dentro del Worker.

Hasta que estén los dos secretos, el sitio ya se ve en internet pero el chat dice "no disponible". Es normal.

### 4. Turnstile (filtro anti-bots del chat)

Sin Turnstile el chat de producción responde "no disponible".

1. dash.cloudflare.com → **Turnstile** (si no está en el menú, que lo busque con el buscador del panel) → **Agregar widget** (*Add widget*). Que **no** use **Set up with Spin**: ese camino está pensado para que otro asistente cambie el código, y este proyecto ya trae Turnstile conectado.
2. Llena el formulario:
   - **Nombre del widget** (*Widget name*): el del sitio.
   - **Región** (*Region*): **Resto del mundo** (*Rest of World*). No se puede cambiar después.
   - **Nombres de host** (*Hostname management*): agrega `NOMBRE-DEL-WORKER.SUBDOMINIO.workers.dev` (después, el dominio propio, `dominio.md`). En la ruta C, agrega desde ahora también el dominio del sitio (`sitio-externo.md` §3).
   - **Modo** (*Widget mode*): **Administrado** (*Managed*).
   - Pre-autorización (*Pre-clearance*): no la actives.
   - **Crear** (*Create*).
3. La **clave de sitio** (*Site key*) es pública: que te la pase en el chat. Ponla en `data-turnstile` del `<script>` del widget en todas las páginas (reemplaza `PENDIENTE`) y haz commit.
4. La **clave secreta** (*Secret key*) no se pega en el chat. Que deje esta pestaña abierta: en el paso 6 la copia directo de ahí. Si la cerró, que entre a **Turnstile** → su widget → **Configuración** (*Settings*); si no la ve, que cree otro widget y cambies la clave de sitio.

### 5. Conectar el repo con Workers Builds

Si los checks de los commits ya muestran `Workers Builds: NOMBRE` (`detectar.md`), el repo ya está conectado: salta al paso 6. Si no:

1. Haz primero el push con OK (`publicar.md` §2), para que GitHub ya tenga el agente.
2. dash.cloudflare.com → **Workers y Pages** (*Workers & Pages*) → **Crear** (*Create*) → **Importar un repositorio** (*Import a repository*) → **GitHub**. Si pide instalar la app de Cloudflare en GitHub, que dé acceso **solo a este repositorio** (*Only select repositories*).
3. Elige el repo y deja:
   - **Nombre del proyecto** (*Project name*): exactamente el `name` de `wrangler.jsonc` (si no coincide, el build falla).
   - **Comando de compilación** (*Build command*): vacío en sitios estáticos; `npm run build` si el sitio tiene build.
   - **Comando de implementación** (*Deploy command*): `npx wrangler deploy`.
   - Rama de producción (*Production branch*): `main`. A veces está en **Configuración avanzada** (*Advanced settings*).
4. **Guardar e implementar** (*Save and Deploy* o *Deploy*). El primer build tarda un par de minutos; sigue el avance con `publicar.md` §3.

### 6. Secretos del Worker

Ruta: dash.cloudflare.com → **Workers y Pages** (*Workers & Pages*) → el Worker `NOMBRE-DEL-WORKER` → pestaña **Configuración** (*Settings*) → sección **Variables y secretos** (*Variables and Secrets*) → **Agregar** (*Add*).

Ojo: en **Configuración** también hay **Compilación → Variables y secretos de compilación** (*Build → Build variables and secrets*). Ahí **no** van: esos solo sirven mientras se construye el sitio, y el chat seguiría "no disponible".

Para cada uno: **Tipo** (*Type*) **Secreto** (*Secret*, nunca *Text*), **Nombre de la variable** (*Variable name*) escrito exactamente igual y su **Valor** (*Value*). Para el segundo, **Agregar variable** (*Add variable*). Al final, **Implementar** (*Deploy*).

| Nombre | Valor | De dónde lo copia |
|---|---|---|
| `ANTHROPIC_API_KEY` | La llave del espacio de trabajo de este sitio | Anthropic ya no la vuelve a mostrar. Ábrele tú `.dev.vars` en su editor (`notepad .dev.vars` en Windows, `open -e .dev.vars` en Mac), sin leerlo, y que copie lo que está después de `ANTHROPIC_API_KEY=`; luego que cierre el editor sin guardar cambios. Si prefiere, que cree otra llave en el mismo espacio de trabajo y la ponga también en `.dev.vars` |
| `TURNSTILE_SECRETO` | La clave secreta del paso 4 | **Turnstile** → su widget → clave secreta (*Secret key*), con el botón de copiar |

Nunca se pegan en el chat. Si un secreto falta o su nombre tiene un error, el sitio funciona pero el chat responde "no disponible". Cuando estén los dos, sigue con la verificación de `publicar.md` §4.

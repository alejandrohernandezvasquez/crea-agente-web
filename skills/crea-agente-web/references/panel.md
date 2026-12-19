# Panel de conversaciones (solo si el sitio las guarda)

Con `GUARDAR_CONVERSACIONES: "si"` en `wrangler.jsonc`, el Worker guarda cada turno del chat 30 días (Durable Object `Conversaciones`, ya incluido en la plantilla) y una alarma diaria borra lo más viejo. El dueño las consulta en `https://DOMINIO/admin/conversaciones`.

El panel se protege con **Cloudflare Access**: Cloudflare pide un código que llega al correo del dueño antes de dejar pasar, y el Worker revisa además la firma de Access en cada visita. Sin `ACCESS_EQUIPO` y `ACCESS_AUD`, el panel no abre fuera de local (responde "todavía no está configurado"), pero las conversaciones se guardan igual.

- **En local** (`http://localhost:PUERTO/admin/conversaciones`) abre sin Access, para probar.
- **En `workers.dev`** no abre: esta guía activa Access solo con dominio propio en Cloudflare, para poder proteger únicamente la ruta `/admin`. El panel se activa en el paso de dominio (`dominio.md`). Nunca actives Access para todo el `workers.dev` del Worker: bloquearía también el demo.

## En la ruta C (chat pegado en otra plataforma)

El panel vive en el Worker del asistente, no en el sitio: `www.negocio.com/admin/conversaciones` es del WordPress o Wix y no lo muestra. Para abrirlo hace falta un dominio propio **administrado en Cloudflare** y conectado al Worker del asistente, por ejemplo uno aparte, comprado solo para esto. **No muevas el dominio del sitio a Cloudflare solo por el panel**: puede afectar el sitio y el correo.

Orden obligatorio: primero el dominio del asistente y Access funcionando (§2 y §3), después `GUARDAR_CONVERSACIONES: "si"`. Nunca actives el guardado sin un panel que abra.

## 1. Activar el guardado en un sitio que ya tiene el agente (lo haces tú)

En un alta nueva esto ya sale de la entrevista (`copiar-y-conectar.md` §3 y §8). Para activarlo después:

1. `wrangler.jsonc`: `"GUARDAR_CONVERSACIONES": "si"`.
2. `<script>` del widget en todas las páginas: `data-conserva="30"`.
3. Aviso de privacidad con el texto de conservación (`privacidad.md`).
4. Prueba en local (`pruebas.md`) y commit.

## 2. Cloudflare Access (lo hace el usuario, con el dominio ya activo)

En dash.cloudflare.com → **Zero Trust**:

1. Si es la primera vez, elige un **nombre de equipo** (por ejemplo `minegocio`, queda `minegocio.cloudflareaccess.com`) y el plan **Free** (hasta 50 personas). Cloudflare puede pedir registrar una forma de pago aunque el plan cuesta 0; avísale antes.
2. **Access → Aplicaciones → Agregar una aplicación → Autoalojada (Self-hosted)**:
   - Nombre: "Panel de conversaciones".
   - Dominio: `dominio.com`, ruta `admin`. Agrega una segunda entrada con `www.dominio.com`, ruta `admin`, si el sitio usa `www`.
   - Política: **Permitir**, regla **Correos electrónicos** = el correo del dueño (y el del usuario, si él también revisará).
   - Método de inicio de sesión: **código de un solo uso (One-time PIN)**.
3. Al guardar, abre la aplicación y copia la **Application Audience (AUD) Tag**. Pídele que te pase el nombre del equipo y la AUD en el chat: no son secretos (solo dicen qué aplicación revisar).
4. Pon los dos valores en `wrangler.jsonc` (`ACCESS_EQUIPO` sin `.cloudflareaccess.com`, `ACCESS_AUD`), commit y, con OK, push.

## 3. Verificar

- `curl -s -o /dev/null -w "%{http_code}" https://DOMINIO/admin/conversaciones` da 302 o 403 (Access pide iniciar sesión), nunca 200.
- `https://NOMBRE.SUBDOMINIO.workers.dev/admin/conversaciones` da 403 o 503.
- El dueño abre `https://DOMINIO/admin/conversaciones` en su navegador, recibe el código en su correo, entra y ve la lista. Haz una pregunta en el chat y confirma que aparece.

## Límites que el usuario debe conocer

- No hay botón para borrar una conversación antes de los 30 días. Si un visitante pide que se borre la suya antes, díselo al usuario: hoy se resuelve esperando el borrado automático o con un cambio de código (proponlo para la base).
- El panel muestra el mensaje del visitante tal como lo escribió (con tarjetas y CURP ocultas). Correos y teléfonos que deje el visitante sí quedan visibles: es el contacto que dejó a propósito.

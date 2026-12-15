# Del demo al dominio propio

Se hace cuando el dueño del sitio valida el demo. Cada paso en Cloudflare o en el registrador lo hace el usuario, o se hace con su OK explícito.

1. **Comprar el dominio** en el registrador que prefiera (por ejemplo Namecheap, GoDaddy, Hostinger o el propio Cloudflare Registrar). Si ya lo tiene, salta este paso. Si lo compra en Cloudflare, salta también los pasos 2 y 3.
2. **Agregar el dominio a Cloudflare.** En dash.cloudflare.com, agrega el sitio (plan Free). Cloudflare da dos nameservers.
3. **Cambiar los nameservers en el registrador.** En el panel del registrador, en la sección de DNS o nameservers del dominio, elige nameservers personalizados y pon los dos de Cloudflare (en Namecheap: Domain List → Manage → Nameservers → Custom DNS). Tarda de minutos a horas; Cloudflare avisa cuando el dominio queda activo.
4. **Conectar el dominio al Worker.** En **Workers y Pages → WORKER → Configuración → Dominios y rutas → Agregar → Dominio personalizado**, agrega `dominio.com` y `www.dominio.com`.
5. **Revisar el agente.** El sitio y `/api/chat` siguen en el mismo dominio, así que no hace falta CORS y `ORIGENES_PERMITIDOS` queda vacío. Solo se llena si el widget se incrusta en un dominio distinto del Worker.
6. **Seguridad de producción** (proponer al usuario):
   - Poner el secreto `FIRMA_HISTORIAL` propio en el Worker, generado con `node -e "console.log(crypto.randomUUID()+crypto.randomUUID())"` y pegado por el usuario en el panel. Así se puede cambiar la llave de Anthropic sin cortar las conversaciones abiertas.
   - Desactivar `workers.dev` cuando el dominio funcione, para que el demo no quede público en dos direcciones.
   - Subir el límite de gasto del espacio de trabajo del sitio según el tráfico esperado.
   - **Aviso de privacidad real**: si el demo usaba el borrador de ejemplo (`privacidad.md`), el dueño debe tener ya su aviso revisado por su asesor y `data-privacidad` debe apuntar a él. No pases al dominio propio con el borrador.
   - **Turnstile**: en dash.cloudflare.com → Turnstile → el widget del sitio → agregar `dominio.com` y `www.dominio.com` a los nombres de host. Sin esto, el chat del dominio nuevo no pasa la verificación.
7. **Panel de conversaciones**, solo si el sitio las guarda: Cloudflare Access según `panel.md` §2 y §3.
8. **Verificar con el dominio.** Repite la verificación de `publicar.md` §4 con la dirección nueva.

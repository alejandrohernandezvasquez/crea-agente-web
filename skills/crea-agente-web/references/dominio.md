# Del demo al dominio propio

Solo rutas A y B: en la ruta C el dominio del sitio no se mueve. La única excepción es un dominio aparte para el panel (`panel.md`, "En la ruta C"): se siguen los pasos 1 a 4 con ese dominio, nunca con el del sitio.

Se hace cuando el dueño del sitio valida el demo. Cada paso en Cloudflare o en el registrador lo hace el usuario, o se hace con su OK explícito.

1. **Comprar el dominio** en el registrador que prefiera (por ejemplo Namecheap, GoDaddy, Hostinger o el propio Cloudflare Registrar). Si ya lo tiene, salta este paso. Si lo compra en Cloudflare, salta también los pasos 2 y 3.
2. **Agregar el dominio a Cloudflare.** En dash.cloudflare.com, agrega el sitio (plan Free). Cloudflare copia los registros DNS que encuentra y da dos nameservers. **No los cambies todavía.**

   **Si el dominio ya se usa (sitio o correo), esto va antes del paso 3.** Saltarlo puede dejar al negocio **sin correo** o sin sitio:
   - Pregunta si usa correo con su dominio (`nombre@dominio.com`).
   - Pide captura de todos los registros del proveedor actual y compáralos con los de Cloudflare, uno por uno: `MX` (a dónde llega el correo), `TXT` (SPF, DKIM, DMARC), `CNAME` y subdominios (`mail`, `tienda`, `autodiscover`). Cloudflare no siempre los encuentra todos. Agrega los que falten. Los del correo van como **Solo DNS** (*DNS only*, nube gris).
   - Anota cómo está todo hoy, para poder regresar: nameservers actuales y registros.
   - Si **DNSSEC** está activo en el registrador, se apaga ahí y se espera a que el cambio se propague (lo que indique el registrador, a veces 24 horas o más). Con DNSSEC activo, cambiar los nameservers puede dejar el dominio inaccesible.
   - Avisa que puede haber un corte breve y elijan una hora de poco movimiento.
   - Si el usuario no está seguro de algún registro de correo, detente: que lo confirme quien administra su correo.
3. **Cambiar los nameservers en el registrador.** En el panel del registrador, en la sección de DNS o nameservers del dominio, elige nameservers personalizados y pon los dos de Cloudflare (en Namecheap: Domain List → Manage → Nameservers → Custom DNS). Tarda de minutos a horas; Cloudflare avisa cuando el dominio queda activo. Si tenía correo, que mande y reciba uno de prueba ese mismo día.
4. **Conectar el dominio al Worker.** En **Workers y Pages → WORKER → Configuración → Dominios y rutas → Agregar → Dominio personalizado**, agrega `dominio.com` y `www.dominio.com`. Si alguno ya tiene un registro `CNAME` o `A` hacia el hosting anterior, Cloudflare no deja agregarlo: anótalo y bórralo primero, con su OK. Desde ese momento el dominio muestra el sitio nuevo. No canceles el hosting anterior hasta comprobar sitio y correo unos días.
5. **Revisar el agente.** El sitio y `/api/chat` siguen en el mismo dominio, así que no hace falta CORS y `ORIGENES_PERMITIDOS` queda vacío. Solo se llena si el widget se incrusta en un dominio distinto del Worker.
6. **Seguridad de producción** (proponer al usuario):
   - Poner el secreto `FIRMA_HISTORIAL` propio en el Worker, generado con `node -e "console.log(crypto.randomUUID()+crypto.randomUUID())"` y pegado por el usuario en el panel. Así se puede cambiar la llave de Anthropic sin cortar las conversaciones abiertas.
   - Desactivar `workers.dev` cuando el dominio funcione, para que el demo no quede público en dos direcciones.
   - Subir el límite de gasto del espacio de trabajo del sitio según el tráfico esperado.
   - **Aviso de privacidad real**: si el demo usaba el borrador de ejemplo (`privacidad.md`), el dueño debe tener ya su aviso revisado por su asesor y `data-privacidad` debe apuntar a él. No pases al dominio propio con el borrador.
   - **Turnstile**: en dash.cloudflare.com → Turnstile → el widget del sitio → agregar `dominio.com` y `www.dominio.com` a los nombres de host. Sin esto, el chat del dominio nuevo no pasa la verificación.
7. **Panel de conversaciones**, solo si el sitio las guarda: Cloudflare Access según `panel.md` §2 y §3.
8. **Verificar con el dominio.** Repite la verificación de `publicar.md` §4 con la dirección nueva.

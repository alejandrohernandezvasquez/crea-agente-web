# Arquitectura y decisiones

Por qué el agente está hecho así. Cada decisión dice qué se eligió, la razón y qué se descartó. Si cambias algo de esto, actualiza este archivo.

## Cómo está armado

```
Navegador (widget.js)  ──POST /api/chat──▶  Cloudflare Worker (src/index.js)  ──▶  API de Anthropic
        ▲                                     │  límite por IP (ratelimits)
        │                                     │  Turnstile (Siteverify)
        └──────── respuesta en JSON ──────────┘  topes diarios (Durable Object SQLite)
```

- **Un solo Worker sirve el sitio y la API.** Los archivos de `public/` se sirven como estáticos y el Worker atiende solo `POST /api/chat`. Página y API viven en la misma dirección, así que no hace falta CORS. Es la ruta A (sitio existente en archivos) y la B (sitio nuevo).
- **Para sitios que no conviene mover, el asistente va aparte** (ruta C: WordPress, Wix, Shopify, PHP, Netlify…). El mismo código se publica en su propio Worker y el sitio carga `widget.js` desde ahí; el widget manda los mensajes al dominio del que se cargó. El Worker da permiso (CORS) solo a los dominios exactos de `ORIGENES_PERMITIDOS`, nunca `*`, y Turnstile comprueba que el token venga de uno de ellos. *Descartado:* un iframe (no se adapta al tamaño del globo y choca con `frame-ancestors`) o un plugin por plataforma (muchas piezas que mantener).
- **En la ruta A el agente se agrega al Worker que ya publica el sitio** (Workers Builds). El widget es un solo `widget.js` con Shadow DOM: el diseño del sitio no cambia y los estilos de uno no afectan al otro.
- **En sitios estáticos, todo se mueve a `public/`** y solo esa carpeta se publica. Publicar la raíz provoca recargas sin fin en `wrangler dev` y expone cualquier archivo nuevo (notas, `CLAUDE.md`). *Descartado:* publicar la raíz con `.assetsignore`.
- **Por defecto no se guardan conversaciones.** El historial vive en la memoria de la página y el único estado en el servidor es el contador de los topes diarios. Guardarlas es una opción por sitio (abajo).

## Contexto del negocio

- **`contexto/negocio.md` se importa como texto** (`rules` en `wrangler.jsonc`) y va completo como bloque del sistema, con las reglas del agente. Para otro negocio se cambia un solo archivo. *Descartado:* reglas fijas en el código.
- **Las reglas de brevedad, trato de usted y formato llevan ejemplos concretos.** Con solo instrucciones, el modelo agregaba introducciones y copiaba el tuteo del visitante; con ejemplos, cumple casi siempre. *Descartado:* recortar respuestas en el Worker.
- **El español va también en las reglas fijas del Worker** (`REGLAS_SEGURIDAD`), con un ejemplo. Solo con la regla 7 de `negocio.md`, el modelo contestaba en inglés cuando la pregunta venía completa en inglés.
- **El agente responde en texto plano** y el widget lo muestra con `textContent`. Evita markdown sin formato y la inyección de HTML.

## Modelo

- **Se elige por sitio con `MODELO`** en `wrangler.jsonc`, contra una lista del Worker con los parámetros de cada uno: `claude-haiku-5-5` (predeterminado; pensamiento apagado, esfuerzo bajo, 500 tokens), `claude-sonnet-5-5` y `claude-haiku-4-5` (temperatura 0.3, para sitios sin migrar). Un valor fuera de la lista usa el predeterminado. Los modelos 5.5 no aceptan `temperature`: la consistencia sale de `negocio.md` y de las pruebas.
- El bloque del sistema usa **caché de prompts** (`cache_control`), así que el contexto del negocio se cobra completo solo una vez cada pocos minutos.
- Si Anthropic corta por `max_tokens`, se quita la frase incompleta; si rechaza, se responde con una declinación fija.
- Cualquier error de Anthropic o excepción se devuelve al navegador como 503 con un mensaje amable; el detalle queda solo en el registro del Worker.

## Historial

- **El servidor valida el historial**: máximo 20 mensajes, 1,000 caracteres por mensaje del visitante, 2,000 por respuesta, 12,000 en total; el último mensaje debe ser del visitante. El navegador recorta el envío y ofrece "Nueva conversación".
- **Tope de 30 mensajes por conversación.** En el 30 se agrega un aviso con el contacto humano (tomado de `negocio.md`) y desde el 31 solo se responde el aviso, sin llamar a Anthropic.
- **Cada respuesta va firmada (HMAC)** sobre la hora, el mensaje que la originó y el texto, con vigencia de 6 horas. La clave se deriva con HKDF de `FIRMA_HISTORIAL` o, si no existe, de `ANTHROPIC_API_KEY`. El Worker descarta turnos sin firma válida. Así nadie puede inventar o alterar respuestas "del asistente" en el historial sin guardar estado en el servidor. La firma prueba que el Worker emitió ese texto, no que sea inocuo.

## Seguridad de `/api/chat`

| Capa | Qué hace | Por qué |
|---|---|---|
| Límite por IP | 10 llamadas por minuto (binding `ratelimits`), antes de leer el cuerpo; IPv6 por prefijo /64. Si el binding falla, 503 | El conteo del navegador no frena scripts |
| Tipo y origen | Exige `application/json` exacto (415) y rechaza orígenes ajenos (403) salvo `ORIGENES_PERMITIDOS`, que además reciben CORS con su origen exacto | Que otro sitio no genere gasto con peticiones sin preflight |
| Turnstile | Un token por mensaje (`x-verificacion`), validado con `TURNSTILE_SECRETO` y con el dominio para el que se emitió. Sin secreto, o con el de prueba fuera de local, 503 | El límite por IP no frena bots que rotan direcciones. *Descartado:* solo en el primer mensaje |
| Topes diarios | Durable Object SQLite (`ContadorDiario`), día en hora del centro de México. `TOPE_MENSAJES_DIA` es el freno real del costo; `TOPE_CONVERSACIONES_DIA` es orientativo. Si Anthropic falla, el mensaje vuelve al cupo. Al tope, se da el contacto humano | Cupo exacto sin depender del navegador. *Descartado:* KV (no es atómico) o solo el límite de gasto de la consola (corta sin aviso) |
| Interruptor | `AGENTE_ACTIVO` en "no" apaga el chat antes de cualquier validación | Apagar el gasto en una emergencia sin tirar el sitio |
| Reglas contra inyección | `REGLAS_SEGURIDAD` en el código, como segundo bloque del sistema | Protección igual para todos, sin depender de cada `negocio.md` |
| Filtro de salida | Antes de enviar: marca trampa secreta por despliegue y huellas de las reglas → declinación; correos, dominios y teléfonos que no estén en `negocio.md` ni los escribió el visitante → contacto oficial; tarjetas y CURP → bloqueo | Que una inyección no haga pasar un teléfono o enlace ajeno como oficial. Las reglas de `negocio.md` no se usan como huellas porque bloqueaban respuestas normales |
| Cabeceras | `public/_headers` (estáticos) y el Worker (API y 404): `nosniff`, `SAMEORIGIN`, `frame-ancestors 'self'`, `Referrer-Policy`, `Permissions-Policy`, HSTS sin subdominios. Sin CSP de scripts, para no romper sitios | Protección sin tocar el diseño. *Descartado:* `run_worker_first` (cada archivo contaría como invocación) |

La marca trampa se deriva de un secreto de cada despliegue, así que el código puede ser público sin revelarla.

## Privacidad

- El widget muestra siempre que es una IA y, con `data-privacidad`, el enlace al aviso de privacidad del sitio (obligatorio en producción).
- `REGLAS_SEGURIDAD` prohíbe pedir datos personales o sensibles y repetirlos si el visitante los comparte.
- La skill no redacta avisos legales definitivos: da un párrafo sobre el chat para el aviso del negocio y un borrador marcado como ejemplo solo para demos.

## Conversaciones guardadas (opcional)

- **Se activa por sitio con `GUARDAR_CONVERSACIONES: "si"`.** Sin eso, el código existe pero no guarda nada. Sirve para que el dueño vea qué preguntan sus visitantes y afine las respuestas.
- **Durable Object con SQLite** (`Conversaciones`, `src/conversaciones.js`), un solo objeto por sitio. Se guarda el mensaje del visitante (con tarjetas y CURP ocultas), la respuesta, la página de origen y el país. *Descartado:* D1, que pide crear la base y aplicar migraciones a mano; el Durable Object crea su tabla solo y ya viene en el plan gratuito.
- **Se registra después de responder** (`ctx.waitUntil`): guardar nunca retrasa ni rompe la respuesta al visitante.
- **Los turnos se agrupan por la firma** de la respuesta anterior, que el widget ya reenvía; solo cuenta una firma que el Worker verifica como suya. No hace falta cambiar el widget ni poner cookies.
- **Borrado a los 30 días** con una alarma diaria del Durable Object, y las consultas ignoran lo más viejo aunque la alarma se retrase. *Descartado:* un cron (otra pieza de configuración).
- **Panel `/admin/conversaciones` protegido con Cloudflare Access** (código de un solo uso al correo autorizado) y, además, el Worker verifica el token firmado de Access (`Cf-Access-Jwt-Assertion`: firma RS256, audiencia, emisor y vigencia). Sin `ACCESS_EQUIPO` y `ACCESS_AUD` el panel queda cerrado fuera de local. Así nadie entra por `workers.dev` ni por otra ruta que Access no cubra. El panel no se guarda en caché, no se indexa y no se puede incrustar. *Descartado:* contraseña propia en el código.
- **Un panel por sitio.** Cada negocio ve solo lo suyo. *Descartado:* un panel central para varios sitios (más complejo y mezcla datos de distintos responsables).
- El widget avisa al visitante con `data-conserva="30"` y el aviso de privacidad debe decirlo.

## Widget

- **Opciones por atributos `data-*`** en la etiqueta `<script>`: cada sitio se personaliza sin editar su copia de `widget.js`, que se reemplaza al actualizar.
- **Estilo orbe** (`data-estilo="orbe"`): globo-esfera, panel oscuro, cuatro colores (fondo y acento se derivan de `data-color` con `color-mix()` si faltan), avatar, estado, sugerencias, WhatsApp e invitación. Las sugerencias viajan por el mismo camino que lo escrito, con Turnstile. Sin el atributo, o en navegadores sin `color-mix()`, el widget queda en el estilo clásico. Animaciones apagadas con `prefers-reduced-motion`.
- La skill usa el orbe como predeterminado en sitios nuevos, pero `widget.js` conserva el clásico cuando falta `data-estilo`, para no cambiar el aspecto de un sitio publicado al actualizar.
- **Los íconos son dos archivos del sitio** (`icono.svg` en el globo, `avatar.svg` en el encabezado), no uno: el globo es una esfera de tono medio y el encabezado es muy oscuro, así que el mismo color no siempre se distingue en los dos. La skill los prepara con el logo del negocio (`references/logo.md`). Sin ellos, o si no cargan, queda la figura genérica.

## La skill

- **Elige la ruta antes de pedir cuentas o pagos** (`references/rutas.md`): nadie paga para descubrir después que su sitio no acepta el chat, y un sitio publicado en otro servicio no se mueve ni se sube por accidente. En la duda, ruta C.
- **Revisa el correo de los commits antes del primero** (`references/taller.md` §6). Git usa el de la configuración general de la computadora, que suele ser el personal, y queda escrito en el historial. La skill avisa y ofrece el privado de GitHub solo en ese proyecto; no cambia la configuración general ni reescribe commits.
- **Nada se sube a GitHub antes de tener `.gitignore` y pasar el escáner de secretos**, también en el primer commit.
- **Trabaja solo en la carpeta del sitio**, con una revisión de alcance obligatoria (carpeta, remoto, Worker, dominio, negocio) antes de cualquier cambio y antes de cada push. Nunca lista ni toca otros Workers, zonas o dominios de la cuenta.
- **Descarga la base de GitHub a una carpeta temporal** y la borra al terminar. El código se copia y la copia es del sitio: no depende de la base para funcionar ni publicarse. Las mejoras llegan a cada sitio solo cuando se corre el modo actualizar. *Descartado:* un paquete o submódulo compartido (un error en la base tumbaría a todos los sitios a la vez).
- **Copias propias**: un archivo de la base que un sitio necesite cambiar se anota en `agente/PROPIOS` y el modo actualizar deja de reemplazarlo; las mejoras se pasan a mano, primero las de seguridad.
- **`.dev.vars` solo se crea con la terminal** y lo edita el usuario en su editor: si Claude lo escribe con sus herramientas de archivos, el contenido (la llave) regresa a la conversación.

<p align="center">
  <img src="docs/banner.svg" alt="crea-agente-web: tu asistente de IA en tu sitio web, armado por Claude Code" width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/licencia-MIT-green.svg"></a>
  <a href="https://developers.cloudflare.com/workers/"><img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white"></a>
  <a href="https://www.anthropic.com/claude"><img alt="Claude" src="https://img.shields.io/badge/IA-Claude-D97757?logo=anthropic&logoColor=white"></a>
  <a href="https://docs.claude.com/en/docs/claude-code/skills"><img alt="Skill de Claude Code" src="https://img.shields.io/badge/skill-Claude%20Code-8A63D2"></a>
</p>

# crea-agente-web

- Pone en tu sitio web un globo de chat con IA que contesta a tus visitantes con la información de tu negocio, de usted y sin inventar datos.
- Claude Code lo instala por ti en fases guiadas: revisa tu sitio, te entrevista, conecta todo, lo prueba y lo publica en Cloudflare cuando tú digas "sí".
- Viene con protecciones contra bots, abuso y gasto descontrolado. Tú eliges si no se guardan las conversaciones o si se guardan 30 días en un panel privado para el dueño.

## Inicio rápido

Necesitas la app de escritorio de Claude (pestaña **Code**) o Claude Code en la terminal, abierta **en la carpeta de tu sitio web**. Usa el modo **Aceptar ediciones** (no el modo plan).

### Camino 1 · Instalar la skill con un comando

Pega el comando de tu sistema en una terminal (o pídele a Claude que lo corra):

**Windows (PowerShell)**

```powershell
git clone --depth 1 https://github.com/alejandrohernandezvasquez/crea-agente-web.git "$env:TEMP\crea-agente-web"; New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null; Remove-Item -Recurse -Force "$HOME\.claude\skills\crea-agente-web" -ErrorAction SilentlyContinue; Copy-Item -Recurse "$env:TEMP\crea-agente-web\skills\crea-agente-web" "$HOME\.claude\skills\"; Remove-Item -Recurse -Force "$env:TEMP\crea-agente-web"
```

**Mac (Terminal)**

```bash
git clone --depth 1 https://github.com/alejandrohernandezvasquez/crea-agente-web.git /tmp/crea-agente-web && mkdir -p ~/.claude/skills && rm -rf ~/.claude/skills/crea-agente-web && cp -R /tmp/crea-agente-web/skills/crea-agente-web ~/.claude/skills/ && rm -rf /tmp/crea-agente-web
```

Después, en Claude, dentro de la carpeta de tu sitio, escribe: **"ponle un agente de chat a mi sitio"**.

### Camino 2 · Pegar el prompt de inicio

Abre [`PROMPT-INICIO.txt`](PROMPT-INICIO.txt), cópialo completo y pégalo en Claude, en la carpeta de tu sitio. Revisa que tengas Git y Node, instala la skill y te lleva fase por fase. Al terminar cada fase, escribe **"listo"** para seguir.

Para actualizar la skill más adelante, vuelve a correr el mismo comando del camino 1.

## Qué necesitas antes de empezar

| Qué | Para qué | Costo |
|---|---|---|
| Tu sitio web en una carpeta de tu computadora | Ahí se agrega el chat. Sirve un sitio estático (HTML) o uno con build (Astro, Vite) | — |
| [Claude Code](https://claude.com/claude-code) | Hace todo el trabajo técnico | Tu plan de Claude |
| Cuenta en la [consola de Claude](https://platform.claude.com) con saldo | La llave que usa el agente para pensar | Desde 5 USD de saldo |
| Cuenta de [Cloudflare](https://dash.cloudflare.com/sign-up) | Donde vive tu sitio y el agente | Gratis |
| Cuenta de [GitHub](https://github.com) | Guarda tu sitio; cada cambio aprobado se publica solo | Gratis |
| Git y Node.js 20 o más | Los usa Claude por debajo. Si faltan, el prompt de inicio te dice cómo instalarlos | Gratis |

No necesitas saber programar ni usar la terminal: la skill te pide solo lo que se hace en un navegador (crear cuentas, copiar claves) y lo demás lo hace Claude.

## Lo que harás tú en el navegador

Claude te guía clic por clic y espera tu "listo" en cada paso. Si tu panel está en inglés o algo no se ve igual, mándale una captura. Esto es lo que te va a tocar:

| Cuándo | Dónde | Qué haces | Tiempo |
|---|---|---|---|
| Al inicio | [Consola de Claude](https://platform.claude.com) | Agregas saldo, creas un espacio de trabajo solo para tu sitio y le pones un límite de gasto mensual | 5 min |
| Al inicio | [Cloudflare](https://dash.cloudflare.com) | Abres **Workers y Pages** y le dices a Claude tu subdominio `workers.dev` | 2 min |
| Antes de probar | Consola de Claude | Creas la llave del agente y la pegas en un archivo que Claude te abre en tu Bloc de notas. Si te deja elegir cuándo vence, escoge sin vencimiento | 3 min |
| Al publicar | Cloudflare → **Turnstile** | Creas el filtro anti-robots y le pasas a Claude la **clave de sitio** | 3 min |
| Al publicar | Cloudflare → **Workers y Pages** | Conectas tu repo de GitHub para que el sitio se publique solo con cada cambio | 5 min |
| Al publicar | Cloudflare → tu Worker → **Configuración → Variables y secretos** | Guardas dos secretos: `ANTHROPIC_API_KEY` y `TURNSTILE_SECRETO` | 3 min |

**Qué va en el chat y qué no:**

| ✅ Sí se lo puedes pasar a Claude | ❌ Nunca lo pegues en el chat |
|---|---|
| Tu subdominio `workers.dev` | La llave de Anthropic (empieza con `sk-ant-`) |
| La clave de sitio de Turnstile (es pública) | La clave secreta de Turnstile |
| Capturas de pantalla y mensajes de error, revisando antes que no se vea ninguna llave o clave secreta | Contraseñas o códigos de verificación |

Si pegaste por error una llave o clave secreta, bórrala del chat, revócala y crea otra. Claude te dice dónde.

## Cómo funciona

```mermaid
flowchart LR
    V["Visitante<br/>globo de chat"] -->|"pregunta + token anti-bots"| W["Cloudflare Worker<br/>tu sitio + /api/chat"]
    W --> R["Límite por IP<br/>10 por minuto"]
    W --> T["Turnstile<br/>¿es una persona?"]
    W --> D["Durable Object<br/>topes diarios"]
    W -.->|"solo si eliges guardar"| C["Durable Object<br/>conversaciones 30 días"]
    P["Dueño<br/>/admin/conversaciones"] -->|"Cloudflare Access<br/>código por correo"| W
    W -->|"contexto del negocio + historial"| A["Anthropic<br/>Claude"]
    A -->|"respuesta"| W
    W -->|"respuesta revisada"| V
```

1. El visitante escribe en el globo. El navegador nunca habla con Anthropic: solo con tu Worker.
2. El Worker revisa la petición: límite por IP, Turnstile y los topes del día.
3. Manda la pregunta a Claude junto con `contexto/negocio.md`, el archivo con los datos y las reglas de tu negocio.
4. Revisa la respuesta antes de enviarla (que no traiga teléfonos ni enlaces ajenos) y la regresa al globo.

**Tú eliges si se guardan las conversaciones.** La skill te lo pregunta en la entrevista:

| Opción | Qué pasa |
|---|---|
| **No guardar** (predeterminada) | El historial vive solo en la página abierta del visitante; al cerrarla, desaparece. En el servidor solo queda un contador de mensajes del día |
| **Guardar 30 días con panel** | Cada conversación se guarda 30 días y se borra sola. El dueño las lee en `tusitio.com/admin/conversaciones`, entrando con un código que le llega a su correo (Cloudflare Access, gratis). El chat avisa al visitante que se guarda y el aviso de privacidad lo explica |

Los detalles técnicos y el porqué de cada decisión están en [`docs/arquitectura.md`](docs/arquitectura.md).

## Medidas de seguridad

| Medida | Qué hace, en simple |
|---|---|
| Límite por IP | Una misma conexión no puede mandar más de 10 mensajes por minuto |
| Contra inyección de prompts | Reglas fijas para que nadie convenza al agente de ignorar sus instrucciones, revelarlas o cambiar de papel |
| Turnstile | Cada mensaje pasa un filtro anti-bots de Cloudflare, casi siempre invisible para las personas |
| Topes diarios | Máximo de conversaciones y mensajes por día; al llegar, el agente da tu contacto en vez de seguir gastando |
| Firma del historial | Las respuestas del agente van firmadas: nadie puede inventar mensajes "del asistente" para engañarlo |
| Filtro de salida | Si una respuesta trae un teléfono, correo o enlace que no es tuyo, se cambia por tu contacto oficial |
| Marca trampa | Una marca secreta en las instrucciones; si aparece en una respuesta, alguien intentó sacarlas y se bloquea |
| Interruptor | Una línea apaga el chat al instante sin tirar tu sitio |
| Privacidad | Avisa que es una IA, enlaza tu aviso de privacidad y no pide datos personales. Por defecto no guarda conversaciones; si eliges guardarlas, el chat lo avisa, se borran a los 30 días y se ocultan números de tarjeta y CURP |
| Panel privado | Solo entra el correo que autorices, con un código de Cloudflare Access; el Worker revisa además la firma de cada visita. No se indexa ni se puede meter dentro de otra página |
| Cabeceras | Protecciones del navegador para que nadie meta tu sitio dentro de otro ni lo use de forma indebida |

La llave de Anthropic vive solo en tu computadora (`.dev.vars`, que nunca se sube) y como secreto en Cloudflare. La skill no la lee ni te la pide en el chat.

## Personaliza el globo (estilo orbe)

El estilo predeterminado es **orbe**: una esfera luminosa con anillos, panel oscuro con tus colores, sugerencias y botón de WhatsApp. La skill saca los colores de tu sitio y revisa que se lean bien. Puedes cambiar cualquiera en la etiqueta `<script>` del widget:

```html
<script src="/agente-web/widget.js" data-estilo="orbe" data-titulo="Estudio Faro"
  data-color="#1F64A0" data-color-fondo="#0B2645" data-color-acento="#4FC3CF" data-color-acento-texto="#08243A"
  data-avatar="/agente-web/avatar.svg" data-estado="En línea · le respondo en segundos"
  data-saludo="¡Hola! 👋 Soy el asistente del estudio.|¿Qué le gustaría saber?"
  data-sugerencias="💰 Precios|🕒 Horario|📍 Ubicación" data-whatsapp="5215550000000"
  data-invitacion="¿Dudas sobre precios? Le ayudo en segundos. 👋"
  data-turnstile="CLAVE_DE_SITIO" data-privacidad="/aviso-de-privacidad" defer></script>
```

| Atributo | Qué cambia |
|---|---|
| `data-titulo` | Nombre en el encabezado del chat |
| `data-color` | Color de la esfera y de los mensajes del visitante (oscuro) |
| `data-color-fondo` | Fondo del panel (muy oscuro) |
| `data-color-acento` | Botón de enviar, sugerencias y anillos (claro o vivo) |
| `data-color-acento-texto` | Texto sobre el acento |
| `data-avatar` | Imagen del círculo del encabezado (tu logo) |
| `data-icono` | Imagen propia dentro del globo |
| `data-estado` | Línea bajo el título, con punto verde |
| `data-saludo` | Primeros mensajes; separa burbujas con `\|` |
| `data-sugerencias` | Botones de preguntas rápidas (hasta 6), separados con `\|` |
| `data-whatsapp` / `data-whatsapp-texto` | Botón verde a tu WhatsApp (número con lada, solo dígitos) |
| `data-invitacion` / `data-invitacion-segundos` | Globito que invita a abrir el chat, una vez por visita |
| `data-fuente` | Tipografía que tu sitio ya carga |
| `data-lado` / `data-separacion` | Esquina del globo, o subirlo para no tapar otro botón flotante |
| `data-privacidad` | Enlace a tu aviso de privacidad (obligatorio al publicar) |
| `data-conserva` | Días que se guardan las conversaciones (`30`), solo si elegiste guardarlas; el chat lo avisa |
| `data-turnstile` | Clave pública de Turnstile (la pone la skill) |

Sin `data-estilo="orbe"` el globo usa el estilo clásico, más sencillo. La lista completa está al inicio de [`public/agente-web/widget.js`](public/agente-web/widget.js).

## Costos aproximados

| Concepto | Costo |
|---|---|
| Cloudflare (Worker, Durable Object, Turnstile) | Gratis en el plan Free: hasta 100,000 solicitudes al día |
| GitHub | Gratis (repo privado) |
| Anthropic con `claude-haiku-5-5` (predeterminado) | Alrededor de 0.3 centavos de dólar por conversación: unos 3 USD por cada 1,000 conversaciones |
| Anthropic con `claude-sonnet-5-5` | Unas 20 veces más; solo si necesitas respuestas más elaboradas |
| Dominio propio (opcional) | De 10 a 20 USD al año, según el registrador |

El costo real depende del largo de tu `negocio.md` y de las conversaciones. Revisa los precios vigentes en la [página de precios de Anthropic](https://www.anthropic.com/pricing) y pon siempre un **límite de gasto mensual** en la consola de Claude: la skill te guía.

## Si te atoras

| Lo que pasa | Qué hacer |
|---|---|
| El chat dice "no disponible" en local | La llave no quedó bien guardada en `.dev.vars`, venció o tu cuenta no tiene saldo. Pídele a Claude que te guíe de nuevo con la llave |
| El chat dice "no disponible" ya publicado | Faltan los secretos `ANTHROPIC_API_KEY` o `TURNSTILE_SECRETO` en el Worker, la llave venció o se revocó, o se acabó el saldo. Las líneas `[chat]` del registro del Worker en Cloudflare dicen cuál es, y Claude te guía con ellas |
| Cambiaste la llave porque venció | Ponla en los dos lugares: `.dev.vars` (en tu computadora) y el secreto `ANTHROPIC_API_KEY` del Worker en Cloudflare |
| El build de Cloudflare falla | El nombre del proyecto en Cloudflare debe ser igual al `name` de `wrangler.jsonc`, y el comando de implementación, `npx wrangler deploy` |
| El agente contesta algo que no debe | Dile a Claude "afina las respuestas del asistente": corrige `contexto/negocio.md` y vuelve a probar |
| Gasto raro o abuso | Pon `AGENTE_ACTIVO` en `"no"` en `wrangler.jsonc` y publica: el chat se apaga y el sitio sigue |
| Pegaste la llave en un chat | Revócala en la consola de Claude, crea otra y ponla en `.dev.vars` y en Cloudflare |
| Claude no encuentra la skill | Cierra y vuelve a abrir Claude, o di "usa la skill crea-agente-web" |

## Limitaciones

- Funciona con sitios publicados en **Cloudflare Workers** (Workers Builds). Si tu sitio está en Cloudflare Pages, Netlify, Vercel o un hosting tradicional, primero hay que pasarlo a Workers; la skill te avisa.
- El widget funciona en el mismo dominio que el Worker. Incrustarlo en otro dominio requiere configurar `ORIGENES_PERMITIDOS` y CORS, que hoy no viene listo.
- El agente solo sabe lo que está en `contexto/negocio.md`: no consulta inventarios, agendas ni bases de datos, y no agenda citas ni toma pedidos.
- Si no eliges guardar conversaciones, no hay historial para revisar después. Si las guardas, el panel abre en internet solo con dominio propio (en la dirección de prueba `workers.dev` no) y no hay botón para borrar una conversación antes de los 30 días.
- Está pensado para negocios en español (México). Contesta siempre en español y de usted.
- El aviso de privacidad de ejemplo es solo para demos: antes de usarlo con visitantes reales, revisa el tuyo con un asesor.

## Contribuir

Lee [`CLAUDE.md`](CLAUDE.md). Antes de proponer un cambio al Worker o al widget, corre las pruebas de `pruebas/` con `npx wrangler dev` encendido.

## Licencia

[MIT](LICENSE).

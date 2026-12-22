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
- Claude Code lo instala por ti en fases guiadas: elige contigo el camino según tu sitio, te entrevista, conecta todo, lo prueba y lo publica en Cloudflare cuando tú digas "sí".
- Viene con protecciones contra bots, abuso y gasto descontrolado. Tú eliges si no se guardan las conversaciones o si se guardan 30 días en un panel privado para el dueño.

**En esta página:** [¿Sirve para mi sitio?](#sirve-para-mi-sitio) · [1. Instala los programas](#paso-1--instala-los-programas-una-sola-vez) · [2. Prepara tu carpeta](#paso-2--prepara-tu-carpeta) · [3. Arranca](#paso-3--arranca) · [Costos](#costos-aproximados) · [Si te atoras](#si-te-atoras)

## ¿Sirve para mi sitio?

Revisa esto **antes** de crear cuentas o pagar algo. Claude también lo comprueba contigo al empezar.

| Mi caso | ¿Sirve? | Qué pasa |
|---|---|---|
| **No tengo sitio** | ✅ | Claude te construye una página sencilla con los datos de tu negocio y le pone el chat |
| **Tengo los archivos de mi sitio** (HTML, Astro o Vite) y aún no está publicado, o ya está en Cloudflare Workers | ✅ | El chat se integra a tu sitio y se publican juntos |
| **WordPress, Wix, Shopify, Squarespace, Webflow** | ✅ si tu plan te deja agregar código | Tu sitio se queda donde está. El asistente vive aparte y pegas una línea de código |
| **Mi sitio está en Netlify, Vercel, GitHub Pages o un hosting (PHP, cPanel)** | ✅ | Igual: no se mueve nada, solo se pega una línea de código |
| **Mi plataforma no me deja agregar código** (algunos planes gratis, Linktree, redes sociales) | ❌ | No hay dónde poner el chat. Puedes pedir una página nueva |
| **Quiero que conteste WhatsApp o Instagram, agende citas o cobre** | ❌ | Este agente solo contesta preguntas en una página web |

## Paso 1 · Instala los programas (una sola vez)

Son cuatro. El único que instalas tú por fuerza es Claude: **los demás te los puede instalar Claude** si usas el prompt del paso 3.

| Programa | Para qué | Costo |
|---|---|---|
| [Claude](https://claude.com/download) (app de escritorio) | Hace el trabajo técnico, en su pestaña **Code** | Plan de pago de Claude |
| [Git](https://git-scm.com) | Guarda las versiones de tu sitio | Gratis |
| [Node.js](https://nodejs.org) **22.19 o más** (elige la que dice **LTS**) | Prueba el chat en tu computadora antes de publicarlo | Gratis |
| [GitHub CLI](https://cli.github.com) | Conecta tu computadora con GitHub sin contraseñas | Gratis |

<details>
<summary><b>Instalarlos yo mismo en Windows</b></summary>

1. Descarga Claude de [claude.com/download](https://claude.com/download), ábrelo e inicia sesión.
2. Abre el menú Inicio, escribe **PowerShell** y ábrelo.
3. Pega estas líneas, una por una. Si sale una ventana de permiso, dale **Sí**:

```powershell
winget install --id Git.Git -e --source winget
```
```powershell
winget install --id OpenJS.NodeJS.LTS -e --source winget
```
```powershell
winget install --id GitHub.cli -e --source winget
```

4. Cierra PowerShell y Claude por completo, y vuelve a abrirlos.
5. Comprueba que los tres respondan con un número de versión:

```powershell
git --version; node --version; gh --version
```

¿No reconoce `winget`? Descarga los instaladores de [Git](https://git-scm.com/download/win), [Node.js](https://nodejs.org) y [GitHub CLI](https://cli.github.com), y acepta las opciones que vienen marcadas.

</details>

<details>
<summary><b>Instalarlos yo mismo en Mac</b></summary>

1. Descarga Claude de [claude.com/download](https://claude.com/download), ábrelo e inicia sesión.
2. Abre **Terminal** (Cmd + Espacio y escribe "Terminal"), pega esta línea y elige **Instalar** en la ventana que sale. Tarda varios minutos:

```bash
xcode-select --install
```

3. Entra a [nodejs.org](https://nodejs.org), descarga la versión **LTS** y dale doble clic al archivo.
4. GitHub CLI: si ya usas Homebrew, `brew install gh`. Si no sabes qué es Homebrew, sáltate este paso: Claude lo instala por ti.
5. Cierra Terminal y Claude por completo, y vuelve a abrirlos.
6. Comprueba que respondan con un número de versión:

```bash
git --version; node --version
```

</details>

## Paso 2 · Prepara tu carpeta

| Mi caso | Qué carpeta abro en Claude |
|---|---|
| **No tengo sitio** | Una carpeta nueva y vacía, por ejemplo `mi-sitio` |
| **Tengo los archivos de mi sitio** | La carpeta donde están (donde ves `index.html` o `package.json`). Guarda antes una copia |
| **Mi sitio está en GitHub, pero no en mi computadora** | Una carpeta vacía: Claude lo descarga |
| **WordPress, Wix, Shopify u otra plataforma** | Una carpeta nueva y vacía, por ejemplo `asistente-mi-negocio`. Ten a la mano la dirección de tu sitio |

## Paso 3 · Arranca

1. Abre Claude, entra a la pestaña **Code** y elige la carpeta del paso 2.
2. Pon el modo **Aceptar ediciones** (no el modo plan).
3. Abre [`PROMPT-INICIO.txt`](PROMPT-INICIO.txt), cópialo completo, pégalo y envíalo.

Claude revisa tu computadora, instala lo que falte, descarga la skill y te lleva fase por fase. Al terminar cada fase, escribe **"listo"** para seguir. Puedes parar y volver otro día: abre la misma carpeta y escribe "seguimos con el agente".

| Fase | Qué pasa |
|---|---|
| 0 · Taller | Revisa e instala los programas |
| 1 · Ruta | Elige contigo el camino según tu sitio, antes de gastar |
| 2 · Cuentas | Te guía para crear y conectar tus cuentas |
| 3 · Entrevista | Te pregunta sobre tu negocio. Si no tienes sitio, lo construye |
| 4 · Copiar y conectar | Pone el chat |
| 5 · Llave y prueba | Lo pruebas en tu computadora |
| 6 · Guardar | Guarda una versión, revisando que no haya llaves |
| 7 · Publicar | Lo sube a internet con tu "sí" |

<details>
<summary><b>Ya tengo todo instalado: instalar solo la skill con un comando</b></summary>

El mismo comando sirve para actualizarla.

**Windows (PowerShell)**

```powershell
$t="$env:TEMP\crea-agente-web"; $s="$HOME\.claude\skills"; if (Test-Path $t) { Remove-Item -Recurse -Force $t }; git clone --depth 1 https://github.com/alejandrohernandezvasquez/crea-agente-web.git $t; if (Test-Path "$t\skills\crea-agente-web\SKILL.md") { New-Item -ItemType Directory -Force $s | Out-Null; if (Test-Path "$s\crea-agente-web") { Remove-Item -Recurse -Force "$s\crea-agente-web" }; Copy-Item -Recurse "$t\skills\crea-agente-web" $s; Remove-Item -Recurse -Force $t; "Listo: skill instalada" } else { "No se pudo descargar. Revisa tu internet y que Git esté instalado. No se cambió nada." }
```

**Mac (Terminal)**

```bash
rm -rf /tmp/crea-agente-web && git clone --depth 1 https://github.com/alejandrohernandezvasquez/crea-agente-web.git /tmp/crea-agente-web && mkdir -p ~/.claude/skills && rm -rf ~/.claude/skills/crea-agente-web && cp -R /tmp/crea-agente-web/skills/crea-agente-web ~/.claude/skills/ && rm -rf /tmp/crea-agente-web && echo "Listo: skill instalada"
```

Cierra y vuelve a abrir Claude, entra a la carpeta de tu sitio y escribe: **"ponle un agente de chat a mi sitio"**.

</details>

## Qué cuentas necesitas

Claude te guía para crearlas en la fase 2, cuando ya sabes que te sirve.

| Cuenta | Para qué | Costo |
|---|---|---|
| [Consola de Claude](https://platform.claude.com) | La llave que usa el agente para pensar. Es aparte de tu plan de Claude | Desde 5 USD de saldo |
| [Cloudflare](https://dash.cloudflare.com/sign-up) | Donde vive el agente (y tu sitio, si lo integras) | Gratis |
| [GitHub](https://github.com) | Guarda los archivos; cada cambio aprobado se publica solo | Gratis |

No necesitas saber programar: la skill te pide solo lo que se hace en un navegador (crear cuentas, copiar claves) y lo demás lo hace Claude.

## Lo que harás tú en el navegador

Claude te guía clic por clic y espera tu "listo" en cada paso. Si tu panel está en inglés o algo no se ve igual, mándale una captura. Esto es lo que te va a tocar:

| Cuándo | Dónde | Qué haces | Tiempo |
|---|---|---|---|
| Al inicio | [Consola de Claude](https://platform.claude.com) | Agregas saldo, creas un espacio de trabajo solo para tu sitio y le pones un límite de gasto mensual | 5 min |
| Al inicio | [Cloudflare](https://dash.cloudflare.com) | Abres **Workers y Pages** y le dices a Claude tu subdominio `workers.dev` | 2 min |
| Antes de probar | Consola de Claude | Creas la llave del agente y la pegas en un archivo que Claude te abre en tu editor de texto. Elige **Never** en el vencimiento y el espacio de tu sitio en el alcance (*Scope*), nunca *Organization* | 3 min |
| Al publicar | Cloudflare → **Turnstile** | Creas el filtro anti-robots y le pasas a Claude la **clave de sitio** | 3 min |
| Al publicar | Cloudflare → **Workers y Pages** | Conectas tu repo de GitHub para que el sitio se publique solo con cada cambio | 5 min |
| Al publicar | Cloudflare → tu Worker → **Configuración → Variables y secretos** | Guardas dos secretos: `ANTHROPIC_API_KEY` y `TURNSTILE_SECRETO` | 3 min |
| Al final, solo si tu sitio está en otra plataforma | Tu WordPress, Wix, Shopify… | Pegas la línea de código que te da Claude | 5 min |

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

1. El visitante escribe en el globo. El navegador nunca habla con Anthropic: solo con tu Worker, el programa que vive en Cloudflare.
2. El Worker revisa la petición: límite por IP, Turnstile y los topes del día.
3. Manda la pregunta a Claude junto con `contexto/negocio.md`, el archivo con los datos y las reglas de tu negocio.
4. Revisa la respuesta antes de enviarla (que no traiga teléfonos ni enlaces ajenos) y la regresa al globo.

**Tú eliges si se guardan las conversaciones.** La skill te lo pregunta en la entrevista:

| Opción | Qué pasa |
|---|---|
| **No guardar** (predeterminada) | El historial vive solo en la página abierta del visitante; al cerrarla, desaparece. En el servidor solo queda un contador de mensajes del día |
| **Guardar 30 días con panel** | Cada conversación se guarda 30 días y se borra sola. El dueño las lee en `tusitio.com/admin/conversaciones`, entrando con un código que le llega a su correo (Cloudflare Access, gratis). Necesita un dominio propio en Cloudflare, así que **no aplica si pegas el chat en WordPress, Wix, Shopify u otra plataforma**. El chat avisa al visitante que se guarda y el aviso de privacidad lo explica |

Los detalles técnicos y el porqué de cada decisión están en [`docs/arquitectura.md`](docs/arquitectura.md).

## Medidas de seguridad

| Medida | Qué hace, en simple |
|---|---|
| Límite por IP | Una misma conexión no puede mandar más de 10 mensajes por minuto |
| Contra inyección de prompts | Reglas fijas para que nadie convenza al agente de ignorar sus instrucciones, revelarlas o cambiar de papel |
| Turnstile | Cada mensaje pasa un filtro anti-bots de Cloudflare, casi siempre invisible para las personas |
| Topes diarios | Máximo de conversaciones y mensajes por día; al llegar, el agente da tu contacto en vez de seguir gastando |
| Firma del historial | Las respuestas del agente van firmadas: nadie puede inventar mensajes "del asistente" para engañarlo |
| Filtro de salida | Si una respuesta trae un teléfono, correo o enlace que no está en los datos de tu negocio, se cambia por tu contacto oficial. La excepción son los que escribió el propio visitante en esa conversación |
| Marca trampa | Una marca secreta en las instrucciones; si aparece en una respuesta, alguien intentó sacarlas y se bloquea |
| Interruptor | Una línea apaga el chat al instante sin tirar tu sitio |
| Privacidad | Avisa que es una IA, enlaza tu aviso de privacidad y no pide datos personales. Por defecto no guarda conversaciones; si eliges guardarlas, el chat lo avisa, se borran a los 30 días y se ocultan números de tarjeta y CURP |
| Panel privado | Solo entra el correo que autorices, con un código de Cloudflare Access; el Worker revisa además la firma de cada visita. No se indexa ni se puede meter dentro de otra página |
| Cabeceras | Protecciones del navegador para que nadie meta tu sitio dentro de otro ni lo use de forma indebida |

La llave de Anthropic vive solo en tu computadora (`.dev.vars`, que nunca se sube) y como secreto en Cloudflare. La skill no la lee ni te la pide en el chat.

## Personaliza el globo (estilo orbe)

El estilo predeterminado es **orbe**: una esfera luminosa con anillos, panel oscuro con tus colores, sugerencias y botón de WhatsApp. La skill saca los colores de tu sitio, revisa que se lean bien y prepara los íconos del chat con tu logo (si no tienes, dibuja un símbolo sencillo de tu giro). Puedes cambiar cualquiera en la etiqueta `<script>` del widget:

```html
<script src="/agente-web/widget.js" data-estilo="orbe" data-titulo="Estudio Faro"
  data-color="#1F64A0" data-color-fondo="#0B2645" data-color-acento="#4FC3CF" data-color-acento-texto="#08243A"
  data-icono="/agente-web/icono.svg" data-avatar="/agente-web/avatar.svg" data-estado="En línea · le respondo en segundos"
  data-saludo="¡Hola! 👋 Soy el asistente del estudio.|¿Qué le gustaría saber?"
  data-sugerencias="💰 Precios|🕒 Horario|📍 Ubicación" data-whatsapp="525550000000"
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
| `data-icono` | Símbolo de tu negocio dentro del globo |
| `data-estado` | Línea bajo el título, con punto verde |
| `data-saludo` | Primeros mensajes; separa burbujas con `\|` |
| `data-sugerencias` | Botones de preguntas rápidas (hasta 6), separados con `\|` |
| `data-whatsapp` / `data-whatsapp-texto` | Botón verde a tu WhatsApp (solo dígitos con lada de país: en México, `52` y tus 10 dígitos) |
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
| `git`, `node` o `gh` "no se reconoce" | Falta instalarlo, o falta cerrar por completo Claude y volver a abrirlo |
| Dice que necesita Node 22 | Instala la versión **LTS** de [nodejs.org](https://nodejs.org) y reinicia Claude |
| GitHub pide contraseña y no la acepta | Es normal: GitHub ya no usa contraseñas ahí. Dile a Claude "conecta mi computadora con GitHub" |
| `npm install` avisa de "vulnerabilities" | Son de herramientas de tu computadora, no de tu sitio. No corras `npm audit fix --force` |
| El chat dice "no disponible" en local | La llave no quedó bien guardada en `.dev.vars`, venció o tu cuenta no tiene saldo. Pídele a Claude que te guíe de nuevo con la llave |
| El chat dice "no disponible" ya publicado | Faltan los secretos `ANTHROPIC_API_KEY` o `TURNSTILE_SECRETO` en el Worker, la llave venció, se revocó o se creó con alcance *Organization*, o se acabó el saldo. **No agregues saldo hasta saber cuál es.** Las líneas `[chat]` del registro del Worker en Cloudflare dicen cuál es, y Claude te guía con ellas |
| Cambiaste la llave porque venció | Ponla en los dos lugares: `.dev.vars` (en tu computadora) y el secreto `ANTHROPIC_API_KEY` del Worker en Cloudflare |
| Pegué la línea en mi WordPress, Wix o Shopify y no aparece el globo | Vacía la caché del sitio y prueba en una ventana de incógnito. Algunos plugins de velocidad retrasan el código: excluye `widget.js` |
| El globo aparece en mi sitio, pero dice "No hay conexión" o "No fue posible verificar" | Falta autorizar la dirección exacta de tu sitio, con y sin `www`. Dile a Claude el mensaje que ves |
| El build de Cloudflare falla | El nombre del proyecto en Cloudflare debe ser igual al `name` de `wrangler.jsonc`, y el comando de implementación, `npx wrangler deploy` |
| El agente contesta algo que no debe | Dile a Claude "afina las respuestas del asistente": corrige `contexto/negocio.md` y vuelve a probar |
| Gasto raro o abuso | Pon `AGENTE_ACTIVO` en `"no"` en `wrangler.jsonc` y publica: el chat se apaga y el sitio sigue |
| Pegaste la llave en un chat | Revócala en la consola de Claude, crea otra y ponla en `.dev.vars` y en Cloudflare |
| Claude no encuentra la skill | Cierra y vuelve a abrir Claude, o di "usa la skill crea-agente-web" |

## Limitaciones

- **Qué está probado.** El recorrido completo, de la instalación al chat publicado, se hizo en Windows con un sitio HTML. Pegar el chat en otro dominio y un sitio Astro se probaron en local. WordPress, Wix, Shopify y Mac siguen su documentación oficial, pero aún no se prueban en un caso real: si algo no coincide, [abre un issue](https://github.com/alejandrohernandezvasquez/crea-agente-web/issues).
- Si tu sitio ya está publicado fuera de Cloudflare Workers, se queda donde está y el chat se pega con una línea de código. Mudarlo a Cloudflare es posible, pero es otro proyecto y con más riesgo.
- Algunas plataformas piden un plan de pago para agregar código. Revísalo en la tuya antes de empezar.
- El sitio nuevo que construye la skill es una página informativa: sin tienda, pagos, reservas ni formularios.
- El agente solo sabe lo que está en `contexto/negocio.md`: no consulta inventarios, agendas ni bases de datos, y no agenda citas ni toma pedidos.
- Si no eliges guardar conversaciones, no hay historial para revisar después. Si las guardas, el panel abre en internet solo con un dominio propio en Cloudflare, y no hay botón para borrar una conversación antes de los 30 días.
- Está pensado para negocios en español (México). Contesta siempre en español y de usted.
- El aviso de privacidad de ejemplo es solo para demos: antes de usarlo con visitantes reales, revisa el tuyo con un asesor.

## Contribuir

Lee [`CLAUDE.md`](CLAUDE.md). Para probar el proyecto en tu computadora necesitas Node 22.19 o más y una llave de Anthropic con saldo:

1. Descarga el repo e instala lo necesario:

   ```bash
   git clone https://github.com/alejandrohernandezvasquez/crea-agente-web.git
   cd crea-agente-web
   npm install
   ```

2. Con tu editor de texto, crea en esa carpeta un archivo llamado exactamente `.dev.vars` (Git lo ignora) con estas líneas, y cambia `PEGAR_AQUI` por tu llave:

   ```
   ANTHROPIC_API_KEY=PEGAR_AQUI
   TURNSTILE_SECRETO=1x0000000000000000000000000000000AA
   TOPE_CONVERSACIONES_DIA=100000
   TOPE_MENSAJES_DIA=1000000
   ```

   El secreto de Turnstile es el de prueba de Cloudflare: es público y solo funciona en local.

3. Corre `npx wrangler dev` y abre `http://localhost:8787`. Si cambias `.dev.vars`, reinícialo.

Antes de proponer un cambio al Worker o al widget, corre las pruebas en otra terminal, con `npx wrangler dev` encendido y una después de la otra. Las dos primeras tardan unos minutos y gastan unos centavos en Anthropic:

```bash
node pruebas/seguridad.mjs
node pruebas/ejecutar.mjs
node pruebas/conversaciones.mjs http://localhost:8787
node pruebas/secretos.mjs
```

## Licencia

[MIT](LICENSE).

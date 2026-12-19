// Widget del agente: inserta el globo y el panel de chat en cualquier página.
// Uso: <script src="/agente-web/widget.js" defer></script> antes de </body>.
// Opciones en el propio <script>, todas opcionales:
//   data-titulo="Asistente"      encabezado del panel
//   data-saludo="Hola, ..."      primer mensaje del asistente
//   data-color="#00b4ff"         color principal (globo, botón, mensajes del visitante)
//   data-color-texto="#041018"   texto sobre el color principal
//   data-tema="oscuro"           "oscuro" o "claro"
//   data-api="/api/chat"         ruta del Worker. Sin este atributo se usa el dominio del que se cargó
//                                widget.js: así el chat también funciona pegado en un sitio de otro
//                                dominio (WordPress, Wix, Shopify…) que esté en ORIGENES_PERMITIDOS
//   data-lado="derecha"          esquina del globo: "derecha" o "izquierda"
//   data-separacion="0"          píxeles extra hacia arriba, para no tapar otro botón flotante
//                                (por ejemplo, 76 sobre un botón de WhatsApp de 60 px)
//   data-icono="/agente-web/icono.svg"  imagen propia para el globo (ruta que empieza con "/" o https://);
//                                sin este atributo se usa el ícono de burbuja. Una ruta "/…" se busca
//                                en el dominio de widget.js (igual data-avatar)
//   data-privacidad="/aviso-de-privacidad"  enlace al aviso de privacidad del negocio (ruta que empieza
//                                con "/" o https://); se muestra junto al aviso de que es una IA. Una
//                                ruta "/…" es del sitio donde se ve el chat
//   data-conserva="30"            días que el sitio guarda las conversaciones (solo si las guarda:
//                                GUARDAR_CONVERSACIONES="si"); el aviso del chat lo dice
//   data-turnstile="0x4AAA..."   clave de sitio de Cloudflare Turnstile (obligatoria: el Worker
//                                rechaza mensajes sin verificación). En local: 1x00000000000000000000AA
//   data-saludo admite varios mensajes separados por "|": cada uno es una burbuja.
//   data-fuente="Manrope"        familia tipográfica que ya carga la página (letras, números, espacios
//                                y guiones); sin el atributo se usa la del sistema
// Estilo "orbe" (opcional; sin data-estilo="orbe" el widget se ve como siempre). Necesita un
// navegador con color-mix(); si no lo tiene, se usa el estilo de siempre. Siempre es oscuro:
//   data-estilo="orbe"           activa el estilo y los atributos de abajo
//   data-color="#1F64A0"         en este estilo: color oscuro de la esfera y de los mensajes del
//                                visitante (texto blanco encima)
//   data-color-fondo="#0B2645"   color oscuro base del panel (el degradado sale de él)
//   data-color-acento="#4FC3CF"  botón de enviar, píldoras, anillos, puntos de "escribiendo" y aviso
//   data-color-acento-texto="#08243A"  texto sobre el acento (botón de enviar)
//   data-avatar="/agente-web/avatar.svg"  imagen del círculo del encabezado (se ajusta sin recortarse);
//                                sin el atributo, una esfera igual a la del globo
//   data-estado="En línea · le respondo en segundos"  línea bajo el título, con punto verde
//   data-sugerencias="💰 Precios|🕒 Horario"  píldoras tras el saludo (máximo 6); tocar una envía su
//                                texto como mensaje del visitante. Desaparecen al primer mensaje
//   data-whatsapp="525550000000"  solo dígitos (10 a 15): píldora verde que abre wa.me en otra pestaña
//   data-whatsapp-texto="💬 Hablar por WhatsApp"  texto de esa píldora
//   data-invitacion="¿Dudas? Le ayudo."  globito junto al globo, una vez por sesión del navegador,
//                                solo si el chat no se ha abierto
//   data-invitacion-segundos="7" segundos antes de mostrar el globito (0 a 120)
// Usa Shadow DOM: los estilos del sitio no afectan al widget ni al revés.
(() => {
  if (window.__agenteWidget) return;
  window.__agenteWidget = true;

  const script = document.currentScript;
  const opcion = (nombre, porDefecto) => (script?.dataset[nombre] || "").trim() || porDefecto;
  // Dominio del Worker: el de widget.js. Si la página es de otro dominio, el chat y las imágenes
  // propias se piden allá.
  const base = (() => {
    try {
      const origen = new URL(script.src).origin;
      return origen === location.origin ? "" : origen;
    } catch {
      return "";
    }
  })();
  const color = (valor, porDefecto) => (CSS.supports("color", valor) ? valor : porDefecto);
  // Rutas propias ("/…", sin "//") o https://, sin espacios ni comillas.
  const ruta = (valor) => (/^(\/(?![/\\])|https:\/\/)[^\s"'<>`\\]+$/.test(valor) ? valor : "");
  const imagen = (valor) => (ruta(valor).startsWith("/") ? base : "") + ruta(valor);
  // Lista separada por "|": sin vacíos, con tope de elementos y de largo.
  const partes = (valor, maximo, largo) =>
    valor.split("|").map((t) => t.trim().slice(0, largo)).filter(Boolean).slice(0, maximo);
  const SALUDO = "Hola, soy el asistente virtual. ¿En qué puedo ayudarle?";
  const fuente = opcion("fuente", "");
  const orbe =
    opcion("estilo", "") === "orbe" && CSS.supports("color", "color-mix(in srgb, red 50%, blue)");
  const whatsapp = opcion("whatsapp", "");
  const config = {
    api: opcion("api", `${base}/api/chat`),
    titulo: opcion("titulo", "Asistente"),
    saludos: partes(opcion("saludo", SALUDO), 5, 1000),
    color: color(opcion("color", "#00b4ff"), "#00b4ff"),
    colorTexto: color(opcion("colorTexto", "#041018"), "#041018"),
    tema: orbe ? "oscuro orbe" : opcion("tema", "oscuro") === "claro" ? "claro" : "oscuro",
    lado: opcion("lado", "derecha") === "izquierda" ? "left" : "right",
    icono: imagen(opcion("icono", "")),
    privacidad: ruta(opcion("privacidad", "")),
    conserva: /^\d{1,3}$/.test(opcion("conserva", "")) ? Number(opcion("conserva", "")) : 0,
    separacion: Math.min(Math.max(parseInt(opcion("separacion", "0"), 10) || 0, 0), 400),
    turnstile: /^[\w-]{10,100}$/.test(opcion("turnstile", "")) ? opcion("turnstile", "") : "",
    fuente: /^[\p{L}\p{N} -]{1,60}$/u.test(fuente) ? fuente : "",
    // Solo en el estilo orbe:
    colorFondo: color(opcion("colorFondo", ""), ""),
    acento: color(opcion("colorAcento", ""), ""),
    acentoTexto: color(opcion("colorAcentoTexto", "#0b1220"), "#0b1220"),
    avatar: orbe ? imagen(opcion("avatar", "")) : "",
    estado: orbe ? opcion("estado", "").slice(0, 80) : "",
    sugerencias: orbe ? partes(opcion("sugerencias", ""), 6, 60) : [],
    whatsapp: orbe && /^\d{10,15}$/.test(whatsapp) ? whatsapp : "",
    whatsappTexto: opcion("whatsappTexto", "💬 Hablar por WhatsApp").slice(0, 60),
    invitacion: orbe ? opcion("invitacion", "").slice(0, 160) : "",
    invitacionSegundos: Math.min(Math.max(parseInt(opcion("invitacionSegundos", "7"), 10), 0), 120),
  };
  if (Number.isNaN(config.invitacionSegundos)) config.invitacionSegundos = 7;
  if (!config.saludos.length) config.saludos = [SALUDO];
  // En local se usa la clave de prueba de Cloudflare (siempre aprueba); el Worker local la valida con
  // el secreto de prueba de .dev.vars. Así el mismo HTML sirve en local y en producción.
  if (["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
    config.turnstile = "1x00000000000000000000AA";
  }
  if (!config.turnstile) console.warn("[agente] Falta data-turnstile: el chat no podrá enviar mensajes.");
  if (!config.privacidad) console.warn("[agente] Falta data-privacidad: el chat no enlaza el aviso de privacidad.");

  const MAX_HISTORIAL = 20;
  // Por debajo del tope del servidor (12,000) para que una conversación larga no quede atascada.
  const MAX_CARACTERES_ENVIO = 10000;
  const TEXTO_ENTRADA = "Escriba su mensaje";

  const ESTILOS = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .caja {
      --color: ${config.color};
      --color-texto: ${config.colorTexto};
      --separacion: ${config.separacion}px;
      font-family: ${config.fuente ? `"${config.fuente}", ` : ""}system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      font-size: 16px;
      line-height: 1.4;
    }
    .caja.oscuro {
      --fondo: #11131a; --borde: #262a36; --texto: #e8eaf0; --tenue: #b8bdcc;
      --burbuja: #1d212c; --campo: #0b0d12; --borde-campo: #2d3242;
      --error-fondo: #3a1d22; --error-texto: #ffd6dc;
    }
    .caja.claro {
      --fondo: #ffffff; --borde: #dde1e8; --texto: #1c2130; --tenue: #5b6275;
      --burbuja: #eef1f5; --campo: #ffffff; --borde-campo: #c9ced8;
      --error-fondo: #fdecee; --error-texto: #8a1c2b;
    }
    button { font: inherit; }
    .globo {
      position: fixed;
      ${config.lado}: calc(20px + env(safe-area-inset-${config.lado}));
      bottom: calc(20px + var(--separacion) + env(safe-area-inset-bottom));
      width: 60px; height: 60px;
      border: 0; border-radius: 50%;
      background: var(--color); color: var(--color-texto);
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 18px rgba(0, 0, 0, 0.28);
      z-index: 2147483000;
    }
    .globo svg { width: 28px; height: 28px; }
    .globo.con-icono { background: #fff; border: 2px solid var(--color); }
    .globo img { width: 46px; height: 46px; object-fit: contain; }
    .globo:focus-visible, .panel button:focus-visible, .panel textarea:focus-visible {
      outline: 2px solid var(--color); outline-offset: 2px;
    }
    .panel {
      position: fixed;
      ${config.lado}: calc(20px + env(safe-area-inset-${config.lado}));
      bottom: calc(92px + var(--separacion) + env(safe-area-inset-bottom));
      width: 370px;
      height: min(560px, calc(100dvh - 120px - var(--separacion)));
      background: var(--fondo); color: var(--texto);
      border: 1px solid var(--borde); border-radius: 14px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.25);
      display: flex; flex-direction: column; overflow: hidden;
      z-index: 2147483001;
    }
    .panel[hidden] { display: none; }
    .encabezado {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 12px 14px; border-bottom: 1px solid var(--borde); font-weight: 600;
    }
    .acciones { display: flex; align-items: center; gap: 4px; }
    .nueva {
      background: transparent; border: 1px solid var(--borde-campo); border-radius: 8px;
      color: var(--tenue); font-size: 0.8rem; padding: 5px 9px; cursor: pointer;
    }
    .nueva:hover { color: var(--texto); }
    .cerrar {
      background: transparent; border: 0; color: var(--tenue);
      font-size: 1.5rem; line-height: 1; cursor: pointer; padding: 4px 8px;
    }
    .aviso {
      padding: 7px 14px; border-bottom: 1px solid var(--borde);
      font-size: 0.75rem; line-height: 1.35; color: var(--tenue);
    }
    .aviso a { color: inherit; text-decoration: underline; }
    .aviso a:focus-visible { outline: 2px solid var(--color); outline-offset: 2px; }
    .mensajes {
      flex: 1; overflow-y: auto; padding: 14px;
      display: flex; flex-direction: column; gap: 10px;
    }
    .mensaje {
      max-width: 85%; padding: 9px 12px; border-radius: 12px;
      line-height: 1.45; font-size: 0.95rem; white-space: pre-wrap; overflow-wrap: anywhere;
    }
    .mensaje.usuario { align-self: flex-end; background: var(--color); color: var(--color-texto); }
    .mensaje.asistente { align-self: flex-start; background: var(--burbuja); color: var(--texto); }
    .mensaje.error { align-self: flex-start; background: var(--error-fondo); color: var(--error-texto); }
    .escribiendo {
      align-self: flex-start; background: var(--burbuja); border-radius: 12px;
      padding: 12px 14px; display: flex; gap: 5px;
    }
    .escribiendo span {
      width: 7px; height: 7px; border-radius: 50%; background: var(--tenue);
      animation: punto 1.2s infinite ease-in-out;
    }
    .escribiendo span:nth-child(2) { animation-delay: 0.15s; }
    .escribiendo span:nth-child(3) { animation-delay: 0.3s; }
    @keyframes punto {
      0%, 80%, 100% { opacity: 0.3; transform: translateY(0); }
      40% { opacity: 1; transform: translateY(-3px); }
    }
    @media (prefers-reduced-motion: reduce) { .escribiendo span { animation: none; } }
    .formulario {
      display: flex; gap: 8px; padding: 10px;
      padding-bottom: calc(10px + env(safe-area-inset-bottom));
      border-top: 1px solid var(--borde);
    }
    .formulario textarea {
      flex: 1; resize: none; height: 44px; max-height: 120px;
      padding: 11px 12px; border-radius: 10px;
      border: 1px solid var(--borde-campo); background: var(--campo); color: var(--texto);
      font: inherit; font-size: 16px;
    }
    .formulario .enviar {
      border: 0; border-radius: 10px; padding: 0 16px;
      background: var(--color); color: var(--color-texto); font-weight: 600; cursor: pointer;
    }
    .formulario .enviar:disabled { opacity: 0.5; cursor: default; }
    @media (max-width: 480px) {
      .panel { left: 0; right: 0; bottom: 0; width: 100%; height: 100dvh; border-radius: 0; border: 0; }
    }
    ${orbe ? estilosOrbe() : ""}
  `;

  // Estilo "orbe": todo sale de cuatro colores (color, fondo, acento y texto del acento).
  function estilosOrbe() {
    const lado = config.lado;
    return `
    .caja.orbe {
      --acento: ${config.acento || "color-mix(in srgb, var(--color) 45%, #fff)"};
      --acento-texto: ${config.acentoTexto};
      --fondo-base: ${config.colorFondo || "color-mix(in srgb, var(--color) 35%, #04070d)"};
      --fondo-2: color-mix(in srgb, var(--fondo-base) 62%, #000);
      --texto: #eef3f8;
      --tenue: color-mix(in srgb, #fff 66%, var(--fondo-base));
      --linea: color-mix(in srgb, var(--acento) 22%, transparent);
      --borde: var(--linea);
      --claro: color-mix(in srgb, var(--acento) 45%, #fff);
      --brillo: color-mix(in srgb, var(--acento) 55%, transparent);
      --sombra: color-mix(in srgb, var(--fondo-2) 60%, transparent);
      --esfera: radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--acento) 30%, #fff),
        var(--acento) 42%, var(--color) 85%);
    }
    .orbe .globo, .orbe .globo.con-icono {
      width: 64px; height: 64px; border: 0;
      background: var(--esfera); color: #fff;
      box-shadow: 0 0 0 4px color-mix(in srgb, var(--acento) 25%, transparent),
        0 12px 28px -6px var(--sombra), 0 0 36px var(--brillo);
      transition: transform 0.25s;
    }
    .orbe .globo:hover { transform: scale(1.07); }
    .orbe .globo::before, .orbe .globo::after {
      content: ""; position: absolute; border-radius: 50%; pointer-events: none;
    }
    .orbe .globo::before {
      inset: -8px; border: 1.5px dashed color-mix(in srgb, var(--acento) 70%, transparent);
      animation: gira 10s linear infinite;
    }
    .orbe .globo::after {
      inset: -14px; border: 1px solid rgba(255, 255, 255, 0.4);
      border-left-color: transparent; border-right-color: transparent;
      animation: gira 6s linear infinite reverse;
    }
    .orbe .globo svg { filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35)); }
    .orbe .globo img { width: 40px; height: 40px; }
    .punto-aviso {
      position: absolute; top: 1px; right: 1px; width: 14px; height: 14px; border-radius: 50%;
      background: var(--acento); border: 2px solid #fff; animation: late 1.6s infinite;
    }
    .orbe .globo:focus-visible { outline: 2px solid var(--color); outline-offset: 18px; }
    .orbe .panel {
      bottom: calc(106px + var(--separacion) + env(safe-area-inset-bottom));
      height: min(580px, calc(100dvh - 130px - var(--separacion)));
      border: 0; border-radius: 22px;
      background: linear-gradient(165deg, var(--fondo-base), var(--fondo-2));
      box-shadow: 0 24px 60px -18px var(--sombra), inset 0 0 0 1px rgba(255, 255, 255, 0.08);
    }
    .orbe .panel button:focus-visible, .orbe .panel textarea:focus-visible,
    .orbe .panel a:focus-visible { outline: 2px solid var(--acento); outline-offset: 2px; }
    .orbe .encabezado {
      justify-content: flex-start; gap: 12px; padding: 16px 14px 14px 16px; font-weight: 400;
      background: linear-gradient(90deg, color-mix(in srgb, var(--acento) 16%, transparent),
        color-mix(in srgb, var(--color) 18%, transparent));
      border-bottom: 1px solid var(--linea);
    }
    .avatar {
      flex: 0 0 44px; width: 44px; height: 44px; border-radius: 50%;
      display: grid; place-items: center; overflow: hidden;
      background: var(--esfera); color: #fff; box-shadow: 0 0 18px var(--brillo);
    }
    .avatar svg { width: 22px; height: 22px; }
    .avatar.con-imagen {
      background: radial-gradient(circle at 32% 28%,
        color-mix(in srgb, var(--color) 70%, var(--fondo-base)), var(--fondo-base) 80%);
      box-shadow: 0 0 0 2px var(--acento), 0 0 18px var(--brillo);
    }
    .avatar img { width: 68%; height: 68%; object-fit: contain; display: block; }
    .nombre { flex: 1; min-width: 0; }
    .nombre #titulo {
      display: block; font-size: 15px; font-weight: 700; line-height: 1.25; color: #fff;
      overflow-wrap: anywhere;
    }
    .estado {
      display: flex; align-items: center; gap: 6px; margin-top: 3px;
      font-size: 12px; line-height: 1.3; color: var(--claro);
    }
    .estado::before {
      content: ""; flex: 0 0 7px; height: 7px; border-radius: 50%;
      background: #34d399; box-shadow: 0 0 8px #34d399;
    }
    .orbe .acciones { gap: 6px; }
    .orbe .nueva, .orbe .cerrar {
      width: 32px; height: 32px; padding: 0; border: 0; border-radius: 10px;
      background: rgba(255, 255, 255, 0.1); color: #fff;
      display: grid; place-items: center; font-size: 20px; line-height: 1;
    }
    .orbe .nueva svg { width: 16px; height: 16px; }
    .orbe .nueva:hover, .orbe .cerrar:hover { background: rgba(255, 255, 255, 0.18); color: #fff; }
    .orbe .nueva:disabled { opacity: 0.5; cursor: default; }
    .orbe .aviso { padding: 7px 16px; font-size: 11px; border-bottom: 1px solid var(--linea); }
    .orbe .mensajes { gap: 9px; }
    .orbe .mensaje {
      max-width: 88%; font-size: 14px; padding: 10px 13px; border-radius: 16px;
      animation: entra 0.4s ease both;
    }
    .orbe .mensaje.asistente {
      background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.09);
      border-bottom-left-radius: 5px;
    }
    .orbe .mensaje.usuario {
      background: linear-gradient(135deg, var(--color), color-mix(in srgb, var(--color) 88%, #fff));
      color: #fff; font-weight: 600; border-bottom-right-radius: 5px;
    }
    .orbe .mensaje.error {
      background: rgba(239, 68, 68, 0.16); border: 1px solid rgba(248, 113, 113, 0.35);
      color: #fecaca; border-bottom-left-radius: 5px;
    }
    .orbe .escribiendo { background: rgba(255, 255, 255, 0.08); border-radius: 16px; padding: 11px 13px; gap: 4px; }
    .orbe .escribiendo span { background: var(--acento); }
    .sugerencias { display: flex; flex-wrap: wrap; gap: 6px; animation: entra 0.4s ease both; }
    .sugerencia {
      font-size: 13px; font-weight: 600; line-height: 1.2; padding: 7px 12px; border-radius: 99px;
      background: transparent; color: var(--claro); cursor: pointer; text-decoration: none;
      border: 1px solid color-mix(in srgb, var(--acento) 55%, transparent);
      transition: background 0.2s, color 0.2s;
    }
    .sugerencia:hover { background: color-mix(in srgb, var(--acento) 16%, transparent); color: #fff; }
    .sugerencia.wa { border-color: rgba(37, 211, 102, 0.5); color: #7be3a4; }
    .sugerencia.wa:hover { background: rgba(37, 211, 102, 0.14); color: #fff; }
    .orbe .formulario {
      padding: 12px 14px 14px; padding-bottom: calc(14px + env(safe-area-inset-bottom));
      border-top: 1px solid var(--linea);
    }
    .orbe .formulario textarea {
      border-radius: 14px; padding: 10px 14px; line-height: 22px;
      border: 1px solid rgba(255, 255, 255, 0.16); background: rgba(0, 0, 0, 0.22); color: #fff;
    }
    .orbe .formulario textarea::placeholder { color: var(--tenue); }
    .orbe .formulario .enviar {
      width: 46px; padding: 0; border-radius: 14px; display: grid; place-items: center;
      background: linear-gradient(135deg, color-mix(in srgb, var(--acento) 70%, #fff), var(--acento));
      color: var(--acento-texto); box-shadow: 0 6px 16px -6px var(--acento);
    }
    .orbe .enviar svg { width: 20px; height: 20px; }
    .invitacion {
      position: fixed; z-index: 2147483000;
      ${lado}: calc(98px + env(safe-area-inset-${lado}));
      bottom: calc(42px + var(--separacion) + env(safe-area-inset-bottom));
      max-width: 240px;
    }
    .globito {
      position: relative; background: #fff; color: #1b2430;
      border-radius: 16px; border-bottom-${lado}-radius: 5px;
      box-shadow: 0 12px 30px -8px rgba(15, 30, 60, 0.3);
      animation: entra 0.4s ease both;
    }
    .globito-texto {
      display: block; width: 100%; text-align: left; cursor: pointer;
      background: transparent; border: 0; border-radius: inherit; color: inherit;
      font-size: 14px; line-height: 1.45; padding: 12px 34px 12px 14px;
    }
    .globito-cerrar {
      position: absolute; top: 4px; right: 4px; width: 26px; height: 26px; padding: 0;
      border: 0; border-radius: 8px; background: transparent; color: #5b6573;
      font-size: 18px; line-height: 1; cursor: pointer;
    }
    .globito-cerrar:hover { background: #eef1f5; }
    .globito-texto:focus-visible, .globito-cerrar:focus-visible { outline: 2px solid var(--color); outline-offset: 2px; }
    @keyframes gira { to { transform: rotate(360deg); } }
    @keyframes late {
      0%, 100% { box-shadow: 0 0 0 0 var(--acento); }
      50% { box-shadow: 0 0 0 6px transparent; }
    }
    @keyframes entra { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
    @media (prefers-reduced-motion: reduce) {
      .orbe *, .orbe *::before, .orbe *::after { animation: none !important; transition: none !important; }
    }
    @media (max-width: 480px) {
      .orbe .panel { bottom: 0; height: 100dvh; border-radius: 0; }
      .invitacion { max-width: min(190px, calc(100vw - 130px)); }
      .globito-texto { font-size: 13px; padding: 10px 30px 10px 12px; }
    }`;
  }

  const host = document.createElement("div");
  host.id = "agente-widget";
  const raiz = host.attachShadow({ mode: "open" });
  const BURBUJA = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>
        </svg>`;
  const NUEVA = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5"/>
        </svg>`;
  const FLECHA = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M3.4 20.4 21 12 3.4 3.6l-.1 6.5L15 12 3.3 13.9z"/>
        </svg>`;
  const encabezado = orbe
    ? `<span class="avatar${config.avatar ? " con-imagen" : ""}" id="avatar" aria-hidden="true">
            ${config.avatar ? `<img src="${config.avatar}" alt="" />` : BURBUJA}
          </span>
          <div class="nombre">
            <span id="titulo"></span>
            ${config.estado ? `<span class="estado" id="estado"></span>` : ""}
          </div>
          <div class="acciones">
            <button class="nueva" id="nueva" type="button" aria-label="Nueva conversación" title="Nueva conversación">${NUEVA}</button>
            <button class="cerrar" id="cerrar" type="button" aria-label="Cerrar chat">&times;</button>
          </div>`
    : `<span id="titulo"></span>
          <div class="acciones">
            <button class="nueva" id="nueva" type="button">Nueva conversación</button>
            <button class="cerrar" id="cerrar" type="button" aria-label="Cerrar chat">&times;</button>
          </div>`;
  raiz.innerHTML = `
    <style>${ESTILOS}</style>
    <div class="caja ${config.tema}">
      <button class="globo${config.icono ? " con-icono" : ""}" id="globo" type="button" aria-label="Abrir chat" aria-controls="panel" aria-expanded="false">
        ${config.icono ? `<img src="${config.icono}" alt="" aria-hidden="true" />` : BURBUJA}
        ${orbe ? `<span class="punto-aviso" id="punto" aria-hidden="true"></span>` : ""}
      </button>
      ${config.invitacion ? `<div class="invitacion" id="invitacion" aria-live="polite"></div>` : ""}
      <section class="panel" id="panel" role="dialog" aria-labelledby="titulo" hidden>
        <div class="encabezado">
          ${encabezado}
        </div>
        <p class="aviso" id="aviso"></p>
        <div class="mensajes" id="mensajes" aria-live="polite"></div>
        <form class="formulario" id="formulario">
          <textarea id="entrada" rows="1" maxlength="1000" aria-label="Mensaje"></textarea>
          ${orbe ? `<button class="enviar" type="submit" id="enviar" aria-label="Enviar">${FLECHA}</button>` : `<button class="enviar" type="submit" id="enviar">Enviar</button>`}
        </form>
      </section>
    </div>`;

  const $ = (id) => raiz.getElementById(id);
  const globo = $("globo");
  // Si una imagen (globo o avatar) no carga, se vuelve a la burbuja para que el chat siga visible.
  const respaldo = (img, contenedor, clase) =>
    img?.addEventListener("error", () => {
      contenedor.classList.remove(clase);
      img.outerHTML = BURBUJA;
    });
  respaldo(globo.querySelector("img"), globo, "con-icono");
  if (orbe) respaldo($("avatar").querySelector("img"), $("avatar"), "con-imagen");
  if (config.estado) $("estado").textContent = config.estado;
  const panel = $("panel");
  const cerrar = $("cerrar");
  const nueva = $("nueva");
  const lista = $("mensajes");
  const formulario = $("formulario");
  const entrada = $("entrada");
  const enviar = $("enviar");
  $("titulo").textContent = config.titulo;
  // Transparencia: el visitante sabe que habla con una IA y dónde se explica el uso de sus datos.
  const aviso = $("aviso");
  aviso.append(
    "Asistente con inteligencia artificial; puede cometer errores." +
      (config.conserva ? ` Esta conversación se guarda ${config.conserva} días.` : "") +
      " No comparta datos personales ni financieros."
  );
  if (config.privacidad) {
    const enlace = document.createElement("a");
    enlace.href = config.privacidad;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.textContent = "Aviso de privacidad";
    aviso.append(" ", enlace);
  }
  entrada.placeholder = TEXTO_ENTRADA;

  let historial = [];
  let saludoMostrado = false;
  let enviando = false;
  let totalUsuario = 0;
  let limiteAlcanzado = false;
  let pausaHasta = 0;

  // Turnstile (verificación anti-bots de Cloudflare). Se carga al abrir el chat, fuera del Shadow DOM
  // porque su iframe no funciona dentro. Casi siempre es invisible; si Cloudflare duda, muestra una
  // casilla sobre el chat. Cada token sirve para un solo mensaje.
  const TURNSTILE_JS = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  let cargaTurnstile = null;
  let idTurnstile = null;
  let esperaToken = null;
  const cajaVerificacion = document.createElement("div");
  cajaVerificacion.id = "agente-verificacion";
  cajaVerificacion.style.cssText =
    "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483002;";

  function cargarTurnstile() {
    if (!config.turnstile) return Promise.reject(new Error("sin clave"));
    cargaTurnstile ||= new Promise((resolver, rechazar) => {
      const s = document.createElement("script");
      s.src = TURNSTILE_JS;
      s.async = true;
      s.onload = () => (window.turnstile ? resolver() : rechazar(new Error("sin turnstile")));
      s.onerror = () => {
        cargaTurnstile = null;
        rechazar(new Error("no cargó"));
      };
      document.head.appendChild(s);
    });
    return cargaTurnstile;
  }

  function terminarEspera(token, error) {
    if (!esperaToken) return;
    const { resolver, rechazar, temporizador } = esperaToken;
    esperaToken = null;
    clearTimeout(temporizador);
    token ? resolver(token) : rechazar(error || new Error("sin token"));
  }

  async function obtenerToken() {
    await cargarTurnstile();
    if (!cajaVerificacion.isConnected) document.body.appendChild(cajaVerificacion);
    const promesa = new Promise((resolver, rechazar) => {
      const temporizador = setTimeout(() => terminarEspera(null, new Error("tiempo")), 60000);
      esperaToken = { resolver, rechazar, temporizador };
    });
    if (idTurnstile === null) {
      idTurnstile = window.turnstile.render(cajaVerificacion, {
        sitekey: config.turnstile,
        execution: "execute",
        appearance: "interaction-only",
        language: "es",
        callback: (token) => terminarEspera(token),
        "error-callback": () => terminarEspera(null),
        "expired-callback": () => terminarEspera(null),
      });
    } else {
      window.turnstile.reset(idTurnstile);
    }
    window.turnstile.execute(idTurnstile);
    return promesa;
  }

  function abrir() {
    cargarTurnstile().catch(() => {});
    panel.hidden = false;
    globo.setAttribute("aria-expanded", "true");
    $("punto")?.remove();
    if (config.invitacion) {
      quitarInvitacion();
      marcarInvitacion();
    }
    if (!saludoMostrado) {
      mostrarSaludo();
      saludoMostrado = true;
    }
    entrada.focus();
  }

  // Saludo (una burbuja por mensaje) y, en el estilo orbe, las píldoras de sugerencias y WhatsApp.
  function mostrarSaludo() {
    for (const texto of config.saludos) agregarBurbuja(texto, "asistente");
    if (!config.sugerencias.length && !config.whatsapp) return;
    const grupo = document.createElement("div");
    grupo.className = "sugerencias";
    grupo.id = "sugerencias";
    for (const texto of config.sugerencias) {
      const pildora = document.createElement("button");
      pildora.type = "button";
      pildora.className = "sugerencia";
      pildora.textContent = texto;
      // Mismo camino que lo escrito: mismas condiciones, Turnstile y validación del Worker.
      pildora.addEventListener("click", () => {
        if (puedeEnviar(texto)) enviarMensaje(texto);
      });
      grupo.appendChild(pildora);
    }
    if (config.whatsapp) {
      const enlace = document.createElement("a");
      enlace.className = "sugerencia wa";
      enlace.href = `https://wa.me/${config.whatsapp}`;
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";
      enlace.textContent = config.whatsappTexto;
      grupo.appendChild(enlace);
    }
    lista.appendChild(grupo);
    lista.scrollTop = lista.scrollHeight;
  }

  // Invitación: globito junto al globo, una sola vez por sesión del navegador.
  const CLAVE_INVITACION = "agente-invitacion-vista";
  function invitacionVista() {
    try {
      return sessionStorage.getItem(CLAVE_INVITACION) === "1";
    } catch {
      return false;
    }
  }
  function marcarInvitacion() {
    try {
      sessionStorage.setItem(CLAVE_INVITACION, "1");
    } catch {}
  }
  function quitarInvitacion() {
    $("invitacion")?.replaceChildren();
  }
  function mostrarInvitacion() {
    if (!panel.hidden || saludoMostrado || invitacionVista()) return;
    marcarInvitacion();
    const globito = document.createElement("div");
    globito.className = "globito";
    const texto = document.createElement("button");
    texto.type = "button";
    texto.className = "globito-texto";
    texto.textContent = config.invitacion;
    texto.addEventListener("click", abrir);
    const cerrarGlobito = document.createElement("button");
    cerrarGlobito.type = "button";
    cerrarGlobito.className = "globito-cerrar";
    cerrarGlobito.setAttribute("aria-label", "Cerrar invitación");
    cerrarGlobito.textContent = "×";
    cerrarGlobito.addEventListener("click", () => {
      quitarInvitacion();
      globo.focus();
    });
    globito.append(texto, cerrarGlobito);
    $("invitacion").appendChild(globito);
  }

  function cerrarPanel() {
    panel.hidden = true;
    globo.setAttribute("aria-expanded", "false");
    globo.focus();
  }

  function nuevaConversacion() {
    historial = [];
    totalUsuario = 0;
    limiteAlcanzado = false;
    lista.replaceChildren();
    mostrarSaludo();
    entrada.disabled = false;
    entrada.placeholder = TEXTO_ENTRADA;
    enviar.disabled = enviando || Date.now() < pausaHasta;
    entrada.focus();
  }

  function agregarBurbuja(texto, tipo) {
    const burbuja = document.createElement("div");
    burbuja.className = `mensaje ${tipo}`;
    if (tipo === "error") burbuja.setAttribute("role", "alert");
    burbuja.textContent = texto;
    lista.appendChild(burbuja);
    lista.scrollTop = lista.scrollHeight;
    return burbuja;
  }

  function mostrarEscribiendo() {
    const indicador = document.createElement("div");
    indicador.className = "escribiendo";
    indicador.id = "escribiendo";
    indicador.setAttribute("role", "status");
    indicador.setAttribute("aria-label", "El asistente está escribiendo");
    indicador.innerHTML = "<span></span><span></span><span></span>";
    lista.appendChild(indicador);
    lista.scrollTop = lista.scrollHeight;
  }

  function quitarEscribiendo() {
    $("escribiendo")?.remove();
  }

  // Últimos mensajes que caben en MAX_HISTORIAL y MAX_CARACTERES_ENVIO, empezando por el visitante.
  function mensajesParaEnviar() {
    const recientes = [];
    let caracteres = 0;
    for (let i = historial.length - 1; i >= 0 && recientes.length < MAX_HISTORIAL; i--) {
      caracteres += historial[i].content.length;
      if (caracteres > MAX_CARACTERES_ENVIO && recientes.length) break;
      recientes.unshift(historial[i]);
    }
    while (recientes.length && recientes[0].role !== "user") {
      recientes.shift();
    }
    return recientes;
  }

  // Deshace el envío fallido: quita el mensaje del historial y de la pantalla y lo devuelve al campo.
  function deshacerEnvio(texto, burbuja) {
    historial.pop();
    totalUsuario--;
    burbuja.remove();
    if (!entrada.value.trim()) entrada.value = texto;
  }

  function pausar(segundos) {
    pausaHasta = Date.now() + segundos * 1000;
    enviar.disabled = true;
    setTimeout(() => {
      if (!enviando && !limiteAlcanzado) enviar.disabled = false;
    }, segundos * 1000);
  }

  async function enviarMensaje(texto) {
    enviando = true;
    nueva.disabled = true;
    enviar.disabled = true;
    $("sugerencias")?.remove();
    historial.push({ role: "user", content: texto });
    totalUsuario++;
    const burbuja = agregarBurbuja(texto, "usuario");
    mostrarEscribiendo();

    let token;
    try {
      token = await obtenerToken();
    } catch {
      deshacerEnvio(texto, burbuja);
      agregarBurbuja("No fue posible verificar su navegador. Recargue la página e intente de nuevo.", "error");
      quitarEscribiendo();
      enviando = false;
      nueva.disabled = false;
      if (!limiteAlcanzado && Date.now() >= pausaHasta) enviar.disabled = false;
      return;
    }

    try {
      const respuesta = await fetch(config.api, {
        method: "POST",
        headers: { "content-type": "application/json", "x-verificacion": token },
        body: JSON.stringify({ messages: mensajesParaEnviar(), total: totalUsuario }),
      });
      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok || !datos.reply) {
        deshacerEnvio(texto, burbuja);
        agregarBurbuja(datos.error || "No fue posible obtener respuesta. Intente de nuevo.", "error");
        if (respuesta.status === 429) pausar(Number(respuesta.headers.get("retry-after")) || 60);
        return;
      }

      historial.push({ role: "assistant", content: datos.reply, firma: datos.firma });
      agregarBurbuja(datos.reply, "asistente");
      if (datos.aviso) agregarBurbuja(datos.aviso, "asistente");
      if (datos.limite) bloquearConversacion();
    } catch {
      deshacerEnvio(texto, burbuja);
      agregarBurbuja("No hay conexión. Revise su internet e intente de nuevo.", "error");
    } finally {
      quitarEscribiendo();
      enviando = false;
      nueva.disabled = false;
      if (!limiteAlcanzado && Date.now() >= pausaHasta) {
        enviar.disabled = false;
      }
      if (!limiteAlcanzado) entrada.focus();
    }
  }

  function bloquearConversacion() {
    limiteAlcanzado = true;
    entrada.disabled = true;
    enviar.disabled = true;
    entrada.placeholder = "Conversación finalizada";
    nueva.focus();
  }

  globo.addEventListener("click", () => (panel.hidden ? abrir() : cerrarPanel()));
  cerrar.addEventListener("click", cerrarPanel);
  nueva.addEventListener("click", nuevaConversacion);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) cerrarPanel();
  });

  formulario.addEventListener("submit", (e) => {
    e.preventDefault();
    const texto = entrada.value.trim();
    if (!puedeEnviar(texto)) return;
    entrada.value = "";
    enviarMensaje(texto);
  });

  function puedeEnviar(texto) {
    return Boolean(texto) && !enviando && !limiteAlcanzado && Date.now() >= pausaHasta;
  }

  entrada.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      formulario.requestSubmit();
    }
  });

  const montar = () => {
    document.body.appendChild(host);
    if (config.invitacion && !invitacionVista()) {
      setTimeout(mostrarInvitacion, config.invitacionSegundos * 1000);
    }
  };
  if (document.body) montar();
  else document.addEventListener("DOMContentLoaded", montar);
})();

// Genera el banner del README: docs/banner.svg (animado) y docs/banner/fijo.svg (para el PNG).
// Uso: node docs/banner/generar.mjs   (después, docs/banner/png.mjs crea docs/banner.png)
import { writeFileSync } from "node:fs";

const W = 1280, H = 640;
const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'Cascadia Code', 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const C = { color: "#1F64A0", fondo: "#0B2645", acento: "#4FC3CF", acentoTexto: "#08243A" };

// Rejilla de esferas de vidrio: la onda nace cerca del globo y recorre la rejilla.
// En la versión fija, el tamaño de cada esfera congela un instante de la onda.
function rejilla(animado) {
  const paso = 30, x0 = 600, y0 = -6, cols = 24, filas = 23, ox = 1150, oy = 590;
  let s = "";
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) {
      const x = x0 + c * paso + (f % 2 ? paso / 2 : 0), y = y0 + f * paso;
      const d = Math.hypot(x - ox, y - oy);
      const fase = (d / 260) % 4;
      const estilo = animado
        ? `style="animation-delay:-${fase.toFixed(2)}s"`
        : `transform="scale(${(0.77 - 0.35 * Math.cos((fase / 4) * 2 * Math.PI)).toFixed(2)})"`;
      s += `<g transform="translate(${x} ${y})"><circle class="gota" r="12" ${estilo}/></g>`;
    }
  }
  return s;
}

// Rectángulo con radio propio en cada esquina (arriba-izq, arriba-der, abajo-der, abajo-izq).
function caja(x, y, w, h, [a, b, c, d]) {
  return `M${x + a} ${y}H${x + w - b}A${b} ${b} 0 0 1 ${x + w} ${y + b}V${y + h - c}A${c} ${c} 0 0 1 ${x + w - c} ${y + h}` +
    `H${x + d}A${d} ${d} 0 0 1 ${x} ${y + h - d}V${y + a}A${a} ${a} 0 0 1 ${x + a} ${y}Z`;
}

// Burbuja de chat: esquinas de 14 px salvo la de abajo del lado de quien habla (5 px).
function burbuja({ x, y, w, lineas, usuario, clase }) {
  const h = 18 + lineas.length * 19;
  const forma = usuario
    ? `<path d="${caja(x, y, w, h, [14, 14, 5, 14])}" fill="url(#usuario)"/>`
    : `<path d="${caja(x, y, w, h, [14, 14, 14, 5])}" fill="#ffffff" fill-opacity=".08" stroke="#ffffff" stroke-opacity=".1"/>`;
  const t = lineas
    .map((l, i) => `<text x="${x + 13}" y="${y + 24 + i * 19}" class="${usuario ? "tu" : "msg"}">${l}</text>`)
    .join("");
  return `<g class="${clase}">${forma}${t}</g>`;
}

function svg(animado) {
  const px = 742, py = 54, pw = 376, ph = 478; // panel del chat
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="crea-agente-web: tu asistente de IA en tu sitio web, armado por Claude Code">
<title>crea-agente-web: tu asistente de IA en tu sitio web, armado por Claude Code</title>
<defs>
  <linearGradient id="cielo" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#3FD0D4"/><stop offset=".38" stop-color="#2F6FE0"/>
    <stop offset=".7" stop-color="#7A4DF5"/><stop offset="1" stop-color="#E0479E"/>
  </linearGradient>
  <radialGradient id="vidrio" cx=".34" cy=".3" r=".75">
    <stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".22" stop-color="#fff" stop-opacity=".25"/>
    <stop offset=".6" stop-color="#0a1030" stop-opacity=".05"/><stop offset=".88" stop-color="#050818" stop-opacity=".55"/>
    <stop offset="1" stop-color="#ffffff" stop-opacity=".6"/>
  </radialGradient>
  <linearGradient id="desvanece" x1="0" x2="1">
    <stop offset="0" stop-color="#000"/><stop offset=".32" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff"/>
  </linearGradient>
  <linearGradient id="desvaneceV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".7"/>
  </linearGradient>
  <mask id="mascara"><rect x="560" width="720" height="${H}" fill="url(#desvanece)"/></mask>
  <linearGradient id="panel" x1="0" y1="0" x2=".35" y2="1">
    <stop offset="0" stop-color="${C.fondo}"/><stop offset="1" stop-color="#06172b"/>
  </linearGradient>
  <linearGradient id="encabezado" x1="0" x2="1">
    <stop offset="0" stop-color="${C.acento}" stop-opacity=".18"/><stop offset="1" stop-color="${C.color}" stop-opacity=".2"/>
  </linearGradient>
  <linearGradient id="usuario" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${C.color}"/><stop offset="1" stop-color="#3577b0"/>
  </linearGradient>
  <radialGradient id="esfera" cx=".34" cy=".28" r=".8">
    <stop offset="0" stop-color="#c9f1f5"/><stop offset=".42" stop-color="${C.acento}"/><stop offset=".85" stop-color="${C.color}"/>
  </radialGradient>
  <radialGradient id="brilloCian" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="${C.acento}" stop-opacity=".35"/><stop offset="1" stop-color="${C.acento}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="brilloVioleta" cx=".5" cy=".5" r=".5">
    <stop offset="0" stop-color="#7A4DF5" stop-opacity=".28"/><stop offset="1" stop-color="#7A4DF5" stop-opacity="0"/>
  </radialGradient>
  <filter id="sombra" x="-20%" y="-20%" width="140%" height="150%">
    <feDropShadow dx="0" dy="24" stdDeviation="22" flood-color="#000" flood-opacity=".55"/>
  </filter>
</defs>
<style>
  .titulo { font: 700 66px ${MONO}; fill: #fff; letter-spacing: -1px; }
  .sub { font: 400 27px ${SANS}; fill: #c9d6e6; }
  .sub b { font-weight: 700; fill: #fff; }
  .chip { font: 600 15px ${SANS}; fill: #dff6f8; }
  .etiqueta { font: 600 14px ${SANS}; fill: ${C.acento}; letter-spacing: 2.5px; }
  .orden { font: 500 18px ${MONO}; fill: #e8eef6; }
  .flecha { font: 700 18px ${MONO}; fill: ${C.acento}; }
  .nombre { font: 700 16px ${SANS}; fill: #fff; }
  .estado { font: 400 12.5px ${SANS}; fill: #a9dde3; }
  .aviso { font: 400 11px ${SANS}; fill: #8fa6bd; }
  .msg { font: 400 14px ${SANS}; fill: #eef3f8; }
  .tu { font: 600 14px ${SANS}; fill: #fff; }
  .pildora { font: 600 13px ${SANS}; fill: ${C.acento}; }
  .entrada { font: 400 14px ${SANS}; fill: #7f95ab; }
  .gota { fill: url(#vidrio); }
${animado ? `
  .gota { animation: onda 4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
  @keyframes onda { 0%,100% { transform: scale(.42); opacity: .55; } 50% { transform: scale(1.12); opacity: 1; } }
  .anillo1 { animation: gira 10s linear infinite; transform-origin: 1150px 584px; }
  .anillo2 { animation: gira 6s linear infinite reverse; transform-origin: 1150px 584px; }
  @keyframes gira { to { transform: rotate(360deg); } }
  .cursor { animation: parpadeo 1.1s steps(1) infinite; }
  @keyframes parpadeo { 50% { opacity: 0; } }
  .pildoras { animation: pildoras 10s infinite; }
  @keyframes pildoras { 0%,8% { opacity: 1; } 11%,93% { opacity: 0; } 97%,100% { opacity: 1; } }
  .pregunta { animation: pregunta 10s infinite; }
  @keyframes pregunta { 0%,9% { opacity: 0; transform: translateY(10px); } 13%,90% { opacity: 1; transform: none; } 94%,100% { opacity: 0; } }
  .escribiendo { animation: escribiendo 10s infinite; }
  @keyframes escribiendo { 0%,15% { opacity: 0; } 17%,32% { opacity: 1; } 34%,100% { opacity: 0; } }
  .respuesta { animation: respuesta 10s infinite; }
  @keyframes respuesta { 0%,33% { opacity: 0; transform: translateY(10px); } 37%,90% { opacity: 1; transform: none; } 94%,100% { opacity: 0; } }
  .punto { animation: salta 1s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
  .punto:nth-child(2) { animation-delay: .15s; } .punto:nth-child(3) { animation-delay: .3s; }
  @keyframes salta { 0%,60%,100% { transform: none; opacity: .5; } 30% { transform: translateY(-4px); opacity: 1; } }
  .halo { animation: halo 3s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
  @keyframes halo { 50% { transform: scale(1.18); opacity: .55; } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } .pildoras { opacity: 0; } .escribiendo { opacity: 0; } }
` : `
  .gota { opacity: .9; } .pildoras, .escribiendo { opacity: 0; }
`}
</style>

<rect width="${W}" height="${H}" fill="#060a14"/>
<circle cx="220" cy="80" r="420" fill="url(#brilloCian)" opacity=".55"/>
<circle cx="980" cy="620" r="520" fill="url(#brilloVioleta)"/>

<!-- Rejilla de vidrio sobre el degradado -->
<g mask="url(#mascara)">
  <rect x="560" width="720" height="${H}" fill="url(#cielo)" opacity=".9"/>
  <rect x="560" width="720" height="${H}" fill="#060a14" opacity=".35"/>
  ${rejilla(animado)}
</g>


<!-- Texto -->
<text x="84" y="170" class="etiqueta">SKILL DE CLAUDE CODE</text>
<text x="80" y="246" class="titulo">crea-agente-web</text>
<text x="84" y="306" class="sub">Tu asistente de IA en tu sitio web,</text>
<text x="84" y="344" class="sub">armado por <tspan font-weight="700" fill="#fff">Claude Code</tspan></text>
${[["Cloudflare Workers", 84, 150], ["Claude", 246, 74], ["Anti-bots", 332, 94], ["Topes de gasto", 438, 134]]
  .map(([t, x, w]) => `<rect x="${x}" y="384" width="${w}" height="32" rx="16" fill="${C.acento}" fill-opacity=".1" stroke="${C.acento}" stroke-opacity=".45"/><text x="${x + w / 2}" y="405" text-anchor="middle" class="chip">${t}</text>`)
  .join("\n")}
<rect x="84" y="460" width="500" height="54" rx="12" fill="#0d1524" stroke="#ffffff" stroke-opacity=".12"/>
<text x="106" y="493" class="flecha">›</text>
<text x="128" y="493" class="orden">ponle un agente de chat a mi sitio</text>
<rect x="497" y="477" width="10" height="21" fill="${C.acento}" class="cursor"/>

<!-- Panel del chat (estilo orbe) -->
<g filter="url(#sombra)">
  <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="22" fill="url(#panel)"/>
</g>
<rect x="${px + 0.5}" y="${py + 0.5}" width="${pw - 1}" height="${ph - 1}" rx="21.5" fill="none" stroke="#fff" stroke-opacity=".09"/>
<path d="M${px} ${py + 22}a22 22 0 0 1 22-22h${pw - 44}a22 22 0 0 1 22 22v52h${-pw}z" fill="url(#encabezado)"/>
<line x1="${px}" y1="${py + 74}" x2="${px + pw}" y2="${py + 74}" stroke="${C.acento}" stroke-opacity=".22"/>
<circle cx="${px + 38}" cy="${py + 37}" r="22" fill="url(#esfera)"/>
<path d="M${px + 28} ${py + 30}h20a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h-11l-6 5v-5h-3a4 4 0 0 1-4-4v-8a4 4 0 0 1 4-4z" fill="#fff"/>
<text x="${px + 72}" y="${py + 33}" class="nombre">Estudio Faro</text>
<circle cx="${px + 76}" cy="${py + 50}" r="3.5" fill="#34d399"/>
<text x="${px + 86}" y="${py + 54}" class="estado">En línea · le respondo en segundos</text>
<rect x="${px + pw - 48}" y="${py + 21}" width="32" height="32" rx="10" fill="#fff" fill-opacity=".1"/>
<path d="M${px + pw - 37} ${py + 32}l10 10m0-10l-10 10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
<text x="${px + 18}" y="${py + 96}" class="aviso">Asistente con IA · puede equivocarse · Aviso de privacidad</text>
<line x1="${px}" y1="${py + 108}" x2="${px + pw}" y2="${py + 108}" stroke="${C.acento}" stroke-opacity=".22"/>

${burbuja({ x: px + 16, y: py + 124, w: 278, lineas: ["¡Hola! Soy el asistente del estudio.", "¿Qué le gustaría saber?"], clase: "saludo" })}
<g class="pildoras">
  ${[["Precios", px + 16, 84], ["Horario", px + 108, 84], ["Ubicación", px + 200, 98]]
    .map(([t, x, w]) => `<rect x="${x}" y="${py + 196}" width="${w}" height="32" rx="16" fill="${C.acento}" fill-opacity=".12" stroke="${C.acento}" stroke-opacity=".55"/><text x="${x + w / 2}" y="${py + 217}" text-anchor="middle" class="pildora">${t}</text>`)
    .join("")}
</g>
${burbuja({ x: px + pw - 16 - 236, y: py + 196, w: 236, lineas: ["¿Cuánto cuesta una página web?"], usuario: true, clase: "pregunta" })}
<g class="escribiendo">
  <rect x="${px + 16}" y="${py + 252}" width="62" height="36" rx="16" fill="#fff" fill-opacity=".08"/>
  <g><circle class="punto" cx="${px + 34}" cy="${py + 270}" r="4" fill="${C.acento}"/><circle class="punto" cx="${px + 47}" cy="${py + 270}" r="4" fill="${C.acento}"/><circle class="punto" cx="${px + 60}" cy="${py + 270}" r="4" fill="${C.acento}"/></g>
</g>
${burbuja({ x: px + 16, y: py + 252, w: 318, lineas: ["Esencial: 6,500 pesos, entrega en 7 días.", "Profesional: 12,900 pesos, en 14 días.", "Con asistente IA: 24,900 pesos, en 21 días.", "¿Desea saber qué incluye alguno?"], clase: "respuesta" })}

<rect x="${px + 14}" y="${py + ph - 60}" width="${pw - 28}" height="44" rx="14" fill="#fff" fill-opacity=".06" stroke="#fff" stroke-opacity=".1"/>
<text x="${px + 30}" y="${py + ph - 33}" class="entrada">Escriba su pregunta…</text>
<circle cx="${px + pw - 38}" cy="${py + ph - 38}" r="16" fill="${C.acento}"/>
<path d="M${px + pw - 45} ${py + ph - 38}h13m-5-5l5 5-5 5" stroke="${C.acentoTexto}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>

<!-- Globo orbe -->
<circle cx="1150" cy="584" r="44" fill="${C.acento}" opacity=".22" class="halo"/>
<circle cx="1150" cy="584" r="40" fill="none" stroke="#fff" stroke-opacity=".45" stroke-dasharray="60 66" class="anillo2"/>
<circle cx="1150" cy="584" r="35" fill="none" stroke="${C.acento}" stroke-opacity=".8" stroke-width="1.5" stroke-dasharray="5 5" class="anillo1"/>
<circle cx="1150" cy="584" r="28" fill="url(#esfera)"/>
<path d="M1139 575h22a4 4 0 0 1 4 4v9a4 4 0 0 1-4 4h-12l-7 6v-6h-3a4 4 0 0 1-4-4v-9a4 4 0 0 1 4-4z" fill="#fff"/>
</svg>
`;
}

const aqui = new URL(".", import.meta.url);
writeFileSync(new URL("../banner.svg", aqui), svg(true));
writeFileSync(new URL("fijo.svg", aqui), svg(false));
console.log("Listo: docs/banner.svg y docs/banner/fijo.svg");

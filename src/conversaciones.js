// Conversaciones guardadas (opcional): con GUARDAR_CONVERSACIONES="si" en wrangler.jsonc, cada turno
// del chat se guarda 30 días en un Durable Object con SQLite y el dueño del sitio las consulta en
// /admin/conversaciones, protegida con Cloudflare Access. Sin esa variable no se guarda nada.
//
// Cómo se agrupan los turnos: cada respuesta del agente lleva una firma única que el widget reenvía
// en la siguiente petición. Si la petición trae la firma de una respuesta guardada, el turno nuevo
// pertenece a esa conversación; si no trae ninguna, empieza una conversación nueva.
import { DurableObject } from "cloudflare:workers";

export const DIAS_RETENCION = 30;
const DIA_MS = 24 * 60 * 60 * 1000;
const MAX_TEXTO = 4000;
const POR_PAGINA = 50;
const ZONA = "America/Mexico_City";
const SI = new Set(["si", "sí", "true", "1", "on"]);

export function guardaConversaciones(env) {
  return SI.has(String(env.GUARDAR_CONVERSACIONES ?? "no").trim().toLowerCase()) && Boolean(env.CONVERSACIONES);
}

function almacen(env) {
  return env.CONVERSACIONES.get(env.CONVERSACIONES.idFromName("global"));
}

// ---------------------------------------------------------------------------
// Almacén: un solo Durable Object con SQLite. Una alarma diaria borra lo que pase de 30 días.
// ---------------------------------------------------------------------------

export class Conversaciones extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS turnos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      conversacion TEXT NOT NULL,
      fecha TEXT NOT NULL,
      mensaje TEXT NOT NULL,
      respuesta TEXT NOT NULL,
      firma TEXT,
      pagina TEXT,
      pais TEXT
    )`);
    this.sql.exec("CREATE INDEX IF NOT EXISTS turnos_fecha ON turnos (fecha)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS turnos_conversacion ON turnos (conversacion, id)");
    this.sql.exec("CREATE INDEX IF NOT EXISTS turnos_firma ON turnos (firma)");
  }

  async guardar({ firmaPrevia, mensaje, respuesta, firma, pagina, pais }) {
    let conversacion = null;
    if (firmaPrevia) {
      const fila = this.sql
        .exec("SELECT conversacion FROM turnos WHERE firma = ? LIMIT 1", firmaPrevia)
        .toArray()[0];
      conversacion = fila?.conversacion || null;
    }
    conversacion ||= crypto.randomUUID();
    this.sql.exec(
      "INSERT INTO turnos (conversacion, fecha, mensaje, respuesta, firma, pagina, pais) VALUES (?, ?, ?, ?, ?, ?, ?)",
      conversacion, new Date().toISOString(), mensaje, respuesta, firma, pagina, pais
    );
    if (!(await this.ctx.storage.getAlarm())) {
      await this.ctx.storage.setAlarm(Date.now() + DIA_MS);
    }
  }

  // Borrado a los 30 días. Si quedan turnos, la alarma se vuelve a programar para mañana.
  async alarm() {
    const borrados = this.sql.exec("DELETE FROM turnos WHERE fecha < ?", fechaLimite()).rowsWritten;
    console.log(`[conversaciones] Borrados ${borrados} turnos de más de ${DIAS_RETENCION} días.`);
    const quedan = this.sql.exec("SELECT COUNT(*) AS n FROM turnos").one().n;
    if (quedan) await this.ctx.storage.setAlarm(Date.now() + DIA_MS);
  }

  async lista(pagina) {
    const filas = this.sql.exec(
      `SELECT t.conversacion, MAX(t.fecha) AS ultimo, COUNT(*) AS turnos,
         (SELECT t2.mensaje FROM turnos t2 WHERE t2.conversacion = t.conversacion ORDER BY t2.id LIMIT 1) AS primero,
         (SELECT t3.pagina FROM turnos t3 WHERE t3.conversacion = t.conversacion ORDER BY t3.id LIMIT 1) AS pagina
       FROM turnos t WHERE t.fecha >= ?
       GROUP BY t.conversacion ORDER BY ultimo DESC LIMIT ? OFFSET ?`,
      fechaLimite(), POR_PAGINA + 1, (pagina - 1) * POR_PAGINA
    ).toArray();
    const total = this.sql
      .exec("SELECT COUNT(DISTINCT conversacion) AS n FROM turnos WHERE fecha >= ?", fechaLimite())
      .one().n;
    return { filas, total };
  }

  async conversacion(id) {
    return this.sql
      .exec("SELECT fecha, mensaje, respuesta, pagina, pais FROM turnos WHERE conversacion = ? AND fecha >= ? ORDER BY id", id, fechaLimite())
      .toArray();
  }
}

function fechaLimite() {
  return new Date(Date.now() - DIAS_RETENCION * DIA_MS).toISOString();
}

// ---------------------------------------------------------------------------
// Registro de un turno. Se llama con ctx.waitUntil: nunca retrasa ni rompe la respuesta al visitante.
// ---------------------------------------------------------------------------

export async function registrarTurno(env, { respuesta, mensaje, firmaPrevia, request }) {
  try {
    const datos = await respuesta.json().catch(() => null);
    if (!datos || typeof datos.reply !== "string" || !datos.reply) return;
    const texto = typeof datos.aviso === "string" && datos.aviso ? `${datos.reply}\n\n${datos.aviso}` : datos.reply;
    await almacen(env).guardar({
      firmaPrevia: typeof firmaPrevia === "string" && firmaPrevia ? firmaPrevia.slice(0, 200) : null,
      mensaje: ocultarDatosSensibles(mensaje).slice(0, MAX_TEXTO),
      respuesta: texto.slice(0, MAX_TEXTO),
      firma: typeof datos.firma === "string" ? datos.firma.slice(0, 200) : null,
      pagina: paginaDeOrigen(request),
      pais: typeof request.cf?.country === "string" ? request.cf.country : null,
    });
  } catch (err) {
    // Sin texto de mensajes en los registros.
    console.error("[conversaciones] No se pudo guardar el turno:", err?.name || "error");
  }
}

// Correos y teléfonos se conservan (son el contacto que deja el visitante). Se ocultan números
// de tarjeta o cuenta (13 a 19 dígitos) y la CURP, que el chat pide no compartir.
export function ocultarDatosSensibles(texto) {
  return String(texto)
    .replace(/\b(?:\d[ -]?){12,18}\d\b/g, "[número oculto]")
    .replace(/\b[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d\b/gi, "[CURP oculta]");
}

// Ruta de la página donde se usó el chat. Si el chat va pegado en un sitio de otro dominio, lleva
// también el dominio: solo si coincide con Origin, que el Worker ya comparó con ORIGENES_PERMITIDOS.
// Entre dominios, el navegador suele mandar solo el dominio, sin la ruta.
export function paginaDeOrigen(request) {
  const referer = request.headers.get("referer");
  if (!referer) return null;
  try {
    const origen = new URL(referer);
    if (origen.host === new URL(request.url).host) return origen.pathname.slice(0, 200);
    if (origen.origin !== request.headers.get("origin")) return null;
    return (origen.host + origen.pathname).slice(0, 200);
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Panel privado: /admin/conversaciones
// ---------------------------------------------------------------------------

export async function paginaAdmin(request, env, url) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return html(plantilla("No permitido", '<p class="vacio">Método no permitido.</p>'), 405, { Allow: "GET, HEAD" });
  }
  const acceso = await verificarAccess(request, env, url);
  if (acceso) return acceso;

  if (!guardaConversaciones(env)) {
    return html(plantilla("Conversaciones", '<p class="vacio">Este sitio no guarda conversaciones (GUARDAR_CONVERSACIONES no está en "si").</p>'), 404);
  }

  const ruta = url.pathname.replace(/\/+$/, "");
  if (ruta === "/admin" || ruta === "/admin/conversaciones") {
    return html(await vistaLista(env, url));
  }
  const id = ruta.slice("/admin/conversaciones/".length);
  if (ruta.startsWith("/admin/conversaciones/") && /^[0-9a-f-]{36}$/.test(id)) {
    return html(await vistaConversacion(env, id));
  }
  return html(plantilla("No encontrado", '<p class="vacio">Esta página no existe.</p>'), 404);
}

async function vistaLista(env, url) {
  const pagina = Math.max(parseInt(url.searchParams.get("pagina") || "1", 10) || 1, 1);
  const { filas, total } = await almacen(env).lista(pagina);
  const hayMas = filas.length > POR_PAGINA;

  const lista = filas.slice(0, POR_PAGINA).map((f) => `
    <li><a class="fila" href="/admin/conversaciones/${esc(f.conversacion)}">
      <span class="meta"><time datetime="${esc(f.ultimo)}">${esc(fechaLocal(f.ultimo))}</time>
      <span>${f.turnos} ${f.turnos === 1 ? "mensaje" : "mensajes"}</span>${f.pagina ? `<span>${esc(f.pagina)}</span>` : ""}</span>
      <span class="primero">${esc(recortar(f.primero, 160))}</span>
    </a></li>`).join("");

  const enlace = (n) => `/admin/conversaciones${n > 1 ? `?pagina=${n}` : ""}`;
  const paginacion = pagina > 1 || hayMas
    ? `<nav class="paginacion">${pagina > 1 ? `<a href="${enlace(pagina - 1)}">← Más recientes</a>` : "<span></span>"}${hayMas ? `<a href="${enlace(pagina + 1)}">Más antiguas →</a>` : ""}</nav>`
    : "";

  return plantilla("Conversaciones", `
    <header><h1>Conversaciones del asistente</h1>
    <p class="nota">${total} ${total === 1 ? "conversación" : "conversaciones"}. Se guardan ${DIAS_RETENCION} días y después se borran solas. Hora del centro de México.</p></header>
    ${lista ? `<ul class="lista">${lista}</ul>` : '<p class="vacio">Todavía no hay conversaciones en este periodo.</p>'}
    ${paginacion}`);
}

async function vistaConversacion(env, id) {
  const turnos = await almacen(env).conversacion(id);
  if (!turnos.length) {
    return plantilla("Conversación", '<p><a href="/admin/conversaciones">← Todas las conversaciones</a></p><p class="vacio">Esta conversación no existe o ya se borró.</p>');
  }
  const primero = turnos[0];
  const burbujas = turnos.map((t) => `
    <div class="burbuja visitante"><p>${esc(t.mensaje)}</p><time datetime="${esc(t.fecha)}">${esc(fechaLocal(t.fecha))}</time></div>
    <div class="burbuja asistente"><p>${esc(t.respuesta)}</p></div>`).join("");

  return plantilla("Conversación", `
    <p><a href="/admin/conversaciones">← Todas las conversaciones</a></p>
    <header><h1>Conversación</h1>
    <p class="nota">${esc(fechaLocal(primero.fecha))} · ${turnos.length} ${turnos.length === 1 ? "mensaje" : "mensajes"}${primero.pagina ? ` · desde ${esc(primero.pagina)}` : ""}${primero.pais ? ` · ${esc(primero.pais)}` : ""}</p></header>
    <div class="chat">${burbujas}</div>`);
}

function plantilla(titulo, cuerpo) {
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>${esc(titulo)}</title>
<style>
:root{--azul:#1F64A0;--gris:#4D5156;--fondo:#F6F8FA;--borde:#E2E8F0}
*{box-sizing:border-box}body{margin:0;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1B1F23;background:var(--fondo)}
main{max-width:860px;margin:0 auto;padding:2rem 1rem 3rem}
h1{font-size:1.5rem;margin:0 0 .25rem;color:#0B2645}.nota{margin:0 0 1.25rem;color:var(--gris);font-size:.9rem}
a{color:var(--azul)}
.lista{list-style:none;margin:0;padding:0;display:grid;gap:.5rem}
.fila{display:block;padding:.85rem 1rem;background:#fff;border:1px solid var(--borde);border-radius:10px;text-decoration:none;color:inherit}
.fila:hover,.fila:focus-visible{border-color:var(--azul)}
.meta{display:flex;flex-wrap:wrap;gap:.35rem .9rem;font-size:.8rem;color:var(--gris);margin-bottom:.3rem}
.primero{display:block}
.chat{display:flex;flex-direction:column;gap:.6rem}
.burbuja{max-width:85%;padding:.7rem .9rem;border-radius:12px;background:#fff;border:1px solid var(--borde)}
.burbuja p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.visitante{align-self:flex-end;background:#E8F1F9;border-color:#C9DDEF}
.burbuja time{display:block;margin-top:.3rem;font-size:.75rem;color:var(--gris)}
.vacio{padding:2rem 1rem;text-align:center;color:var(--gris);background:#fff;border:1px dashed var(--borde);border-radius:10px}
.paginacion{display:flex;justify-content:space-between;margin-top:1rem}
</style></head><body><main>
${cuerpo}
</main></body></html>`;
}

function html(cuerpo, status = 200, extra = {}) {
  return new Response(cuerpo, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store, private",
      "x-robots-tag": "noindex, nofollow",
      "referrer-policy": "no-referrer",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
      ...extra,
    },
  });
}

export function esc(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function recortar(texto, max) {
  const t = String(texto ?? "").replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
}

const formatoFecha = new Intl.DateTimeFormat("es-MX", { timeZone: ZONA, dateStyle: "medium", timeStyle: "short" });
function fechaLocal(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : formatoFecha.format(d);
}

// ---------------------------------------------------------------------------
// Cloudflare Access: la aplicación de Access en /admin/* pide el inicio de sesión antes de llegar
// aquí, y el Worker además verifica el token firmado (Cf-Access-Jwt-Assertion) para que nadie
// entre por otra ruta (por ejemplo, la dirección workers.dev). Sin ACCESS_EQUIPO y ACCESS_AUD el
// panel no abre fuera de local.
// ---------------------------------------------------------------------------

const clavesAccess = { equipo: "", claves: null, vence: 0 };

export async function verificarAccess(request, env, url) {
  if (["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return null;

  const equipo = String(env.ACCESS_EQUIPO || "").trim()
    .replace(/^https?:\/\//, "").replace(/\.cloudflareaccess\.com\/?$/, "");
  const aud = String(env.ACCESS_AUD || "").trim();
  if (!equipo || !aud) {
    console.error("[conversaciones] Faltan ACCESS_EQUIPO o ACCESS_AUD: el panel queda cerrado.");
    return html(plantilla("No disponible", '<p class="vacio">El panel todavía no está configurado.</p>'), 503);
  }

  const token = request.headers.get("cf-access-jwt-assertion");
  const negado = html(plantilla("Sin acceso", '<p class="vacio">No tiene acceso a esta página.</p>'), 403);
  if (!token) return negado;

  try {
    const [h, p, s] = token.split(".");
    const cabecera = JSON.parse(base64UrlTexto(h));
    const datos = JSON.parse(base64UrlTexto(p));
    if (cabecera.alg !== "RS256") return negado;

    const claves = await obtenerClaves(equipo);
    const jwk = claves.find((k) => k.kid === cabecera.kid);
    if (!jwk) return negado;
    const llave = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const valida = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", llave, base64UrlBytes(s), new TextEncoder().encode(`${h}.${p}`));
    if (!valida) return negado;

    const ahora = Math.floor(Date.now() / 1000);
    const audiencias = Array.isArray(datos.aud) ? datos.aud : [datos.aud];
    if (!audiencias.includes(aud)) return negado;
    if (typeof datos.exp !== "number" || datos.exp < ahora) return negado;
    if (typeof datos.nbf === "number" && datos.nbf > ahora + 60) return negado;
    if (datos.iss !== `https://${equipo}.cloudflareaccess.com`) return negado;
    return null;
  } catch (err) {
    console.error("[conversaciones] Token de Access inválido:", err?.name || "error");
    return negado;
  }
}

async function obtenerClaves(equipo) {
  if (clavesAccess.claves && clavesAccess.equipo === equipo && Date.now() < clavesAccess.vence) {
    return clavesAccess.claves;
  }
  const respuesta = await fetch(`https://${equipo}.cloudflareaccess.com/cdn-cgi/access/certs`);
  if (!respuesta.ok) throw new Error(`certs ${respuesta.status}`);
  const { keys = [] } = await respuesta.json();
  Object.assign(clavesAccess, { equipo, claves: keys, vence: Date.now() + 60 * 60 * 1000 });
  return keys;
}

function base64UrlBytes(texto) {
  const b64 = texto.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(texto.length / 4) * 4, "=");
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

function base64UrlTexto(texto) {
  return new TextDecoder().decode(base64UrlBytes(texto));
}

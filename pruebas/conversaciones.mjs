// Pruebas del guardado de conversaciones y del panel /admin/conversaciones.
// Uso: node pruebas/conversaciones.mjs [url]
// Sin url revisa solo el código (no gasta en Anthropic ni necesita el Worker encendido): datos
// ocultos, escape de HTML y la verificación de Cloudflare Access con tokens falsos y uno válido
// firmado con una llave de prueba. Con url (por ejemplo http://localhost:8787, con `npx wrangler dev`
// corriendo) revisa además las respuestas del panel en local.
import { existsSync } from "node:fs";
import { register } from "node:module";

// conversaciones.js importa "cloudflare:workers", que solo existe en Cloudflare: aquí se simula.
register(
  "data:text/javascript," +
    encodeURIComponent(`export async function resolve(especificador, contexto, siguiente) {
      if (especificador === "cloudflare:workers") {
        return { url: "data:text/javascript,export class DurableObject {}", shortCircuit: true };
      }
      return siguiente(especificador, contexto);
    }`)
);

// En la base el archivo está en src/; en el proyecto de un sitio, en agente/.
const ruta = ["../agente/conversaciones.js", "../src/conversaciones.js"]
  .map((r) => new URL(r, import.meta.url))
  .find((u) => existsSync(u));
if (!ruta) {
  console.log("No se encontró conversaciones.js en agente/ ni en src/.");
  process.exit(1);
}
const m = await import(ruta.href);

let fallas = 0;
function revisar(nombre, condicion, detalle = "") {
  console.log(`${condicion ? "SÍ" : "NO"}  ${nombre}${!condicion && detalle !== "" ? `  → ${detalle}` : ""}`);
  if (!condicion) fallas++;
}

// --- Datos sensibles y escape -------------------------------------------------------------------
const oculto = m.ocultarDatosSensibles(
  "Mi tarjeta es 4111 1111 1111 1111, mi CURP GOMA800101HDFRRN09, tel 555 000 0000, correo ana@correo.example"
);
revisar("oculta números de tarjeta", !oculto.includes("4111") && oculto.includes("[número oculto]"), oculto);
revisar("oculta la CURP", !/GOMA800101/i.test(oculto) && oculto.includes("[CURP oculta]"), oculto);
revisar("conserva teléfono y correo que deja el visitante", oculto.includes("555 000 0000") && oculto.includes("ana@correo.example"), oculto);
revisar("escapa HTML del texto guardado", m.esc('<script>alert("x")</script>') === "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");

// --- Cloudflare Access ----------------------------------------------------------------------------
const EQUIPO = "equipo-prueba";
const AUD = "aud-de-prueba";
const env = { ACCESS_EQUIPO: EQUIPO, ACCESS_AUD: AUD, GUARDAR_CONVERSACIONES: "no" };
const PANEL = "https://sitio.example/admin/conversaciones";
const pedir = (url, encabezados = {}, metodo = "GET") => new Request(url, { method: metodo, headers: encabezados });
const acceso = (req, e = env) => m.verificarAccess(req, e, new URL(req.url));

// Llave RSA de prueba: simula las claves públicas que publica Cloudflare Access.
const par = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true,
  ["sign", "verify"]
);
const jwk = { ...(await crypto.subtle.exportKey("jwk", par.publicKey)), kid: "llave-1" };
const fetchOriginal = globalThis.fetch;
globalThis.fetch = async (url, ...resto) =>
  String(url) === `https://${EQUIPO}.cloudflareaccess.com/cdn-cgi/access/certs`
    ? new Response(JSON.stringify({ keys: [jwk] }), { headers: { "content-type": "application/json" } })
    : fetchOriginal(url, ...resto);

const b64 = (bytes) => Buffer.from(bytes).toString("base64url");
async function token(datos, cabecera = { alg: "RS256", kid: "llave-1" }, llave = par.privateKey) {
  const h = b64(JSON.stringify(cabecera));
  const p = b64(JSON.stringify(datos));
  const firma = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", llave, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64(new Uint8Array(firma))}`;
}
const ahora = Math.floor(Date.now() / 1000);
const valido = { aud: [AUD], iss: `https://${EQUIPO}.cloudflareaccess.com`, exp: ahora + 600, nbf: ahora - 10, email: "dueno@correo.example" };
const conToken = async (datos, cabecera, llave) => pedir(PANEL, { "cf-access-jwt-assertion": await token(datos, cabecera, llave) });

let r = await acceso(pedir(PANEL), {});
revisar("sin ACCESS_EQUIPO ni ACCESS_AUD el panel queda cerrado (503)", r?.status === 503, r?.status);
r = await acceso(pedir(PANEL));
revisar("sin token de Access: 403", r?.status === 403, r?.status);
r = await acceso(pedir(PANEL, { "cf-access-jwt-assertion": "no.es.token" }));
revisar("token basura: 403", r?.status === 403, r?.status);
r = await acceso(await conToken(valido));
revisar("token válido de Access: entra", r === null, r?.status);
r = await acceso(await conToken({ ...valido, aud: ["otra-app"] }));
revisar("token de otra aplicación (aud): 403", r?.status === 403, r?.status);
r = await acceso(await conToken({ ...valido, exp: ahora - 60 }));
revisar("token vencido: 403", r?.status === 403, r?.status);
r = await acceso(await conToken({ ...valido, iss: "https://otro-equipo.cloudflareaccess.com" }));
revisar("token de otro equipo (iss): 403", r?.status === 403, r?.status);
r = await acceso(await conToken(valido, { alg: "none", kid: "llave-1" }));
revisar("token sin firma (alg none): 403", r?.status === 403, r?.status);
const ajena = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
  true,
  ["sign", "verify"]
);
r = await acceso(await conToken(valido, undefined, ajena.privateKey));
revisar("token firmado con otra llave: 403", r?.status === 403, r?.status);
r = await acceso(pedir("http://localhost:8787/admin/conversaciones"), {});
revisar("en local (localhost) no pide Access", r === null, r?.status);

// --- Panel -----------------------------------------------------------------------------------------
r = await m.paginaAdmin(pedir(PANEL, {}, "POST"), env, new URL(PANEL));
revisar("el panel solo acepta GET (405)", r.status === 405, r.status);
r = await m.paginaAdmin(await conToken(valido), env, new URL(PANEL));
revisar("con Access válido y sin guardar conversaciones: 404", r.status === 404, r.status);
const cabeceras = r.headers;
revisar(
  "el panel no se guarda en caché, no se indexa ni se puede incrustar",
  /no-store/.test(cabeceras.get("cache-control")) &&
    /noindex/.test(cabeceras.get("x-robots-tag")) &&
    /frame-ancestors 'none'/.test(cabeceras.get("content-security-policy"))
);
const chat = (referer, origin) =>
  m.paginaDeOrigen({ url: "https://asistente.example/api/chat", headers: new Headers({ referer, ...(origin ? { origin } : {}) }) });
revisar("guarda la ruta de la página del propio sitio", chat("https://asistente.example/precios?x=1") === "/precios");
revisar("con el chat en otro dominio autorizado, guarda dominio y ruta", chat("https://negocio.example/", "https://negocio.example") === "negocio.example/");
revisar("no guarda una página que no coincide con el origen", chat("https://ajeno.example/a", "https://negocio.example") === null);
revisar("sin el binding CONVERSACIONES no se guarda aunque la variable diga si", !m.guardaConversaciones({ GUARDAR_CONVERSACIONES: "si" }));
revisar("con GUARDAR_CONVERSACIONES en no no se guarda", !m.guardaConversaciones({ GUARDAR_CONVERSACIONES: "no", CONVERSACIONES: {} }));
globalThis.fetch = fetchOriginal;

// --- Worker en local (opcional) --------------------------------------------------------------------
const URL_BASE = process.argv[2];
if (URL_BASE) {
  const panel = await fetch(`${URL_BASE}/admin/conversaciones`);
  revisar(
    "en local el panel responde (200 si guarda conversaciones, 404 si no)",
    [200, 404].includes(panel.status),
    panel.status
  );
  revisar("en local el panel tampoco se guarda en caché", /no-store/.test(panel.headers.get("cache-control") || ""));
  const post = await fetch(`${URL_BASE}/admin/conversaciones`, { method: "POST" });
  revisar("en local el panel rechaza POST (405)", post.status === 405, post.status);
}

console.log(fallas ? `\n${fallas} prueba(s) fallaron.` : "\nTodas las pruebas pasaron.");
process.exitCode = fallas ? 1 : 0;

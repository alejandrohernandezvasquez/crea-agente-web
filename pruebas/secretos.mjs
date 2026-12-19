// Escáner de secretos: revisa los archivos que git va a versionar (seguidos y preparados) y avisa si
// alguno contiene una llave o un archivo de secretos. Correrlo antes de cada commit y de cada push.
// Uso: node pruebas/secretos.mjs   (sale con código 1 si encuentra algo)
// Nunca imprime el secreto: solo el archivo, la línea y el tipo.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const PATRONES = [
  ["llave de Anthropic", /sk-ant-[A-Za-z0-9_-]{20,}/],
  ["llave de API genérica", /\b(?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]{16,}/],
  ["secreto de Turnstile real", /\b0x4AAAAAAA[A-Za-z0-9_-]{20,}/],
  ["token de GitHub", /\b(?:ghp|gho|ghu|ghs|github_pat)_[A-Za-z0-9_]{20,}/],
  ["token de Cloudflare", /\bCLOUDFLARE_API_TOKEN\s*=\s*[A-Za-z0-9_-]{30,}/],
  ["llave privada", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["asignación de secreto", /\b(?:ANTHROPIC_API_KEY|TURNSTILE_SECRETO|FIRMA_HISTORIAL)\s*[=:]\s*["']?(?!PEGAR_AQUI|1x0{6})[A-Za-z0-9_-]{16,}/],
];
// Archivos que nunca deben versionarse, sin importar su contenido.
const PROHIBIDOS = [/(^|\/)\.dev\.vars/, /(^|\/)\.env(\.|$)/, /\.pem$/, /\.key$/, /(^|\/)wp-config\.php$/];

// -z separa con \0 y no escapa los nombres: sin eso, git devuelve "dise\303\261o.txt" por "diseño.txt"
// y el archivo no se podría abrir. ls-files ya incluye lo preparado con `git add`.
const archivos = new Set(
  execFileSync("git", ["ls-files", "-z"], { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }).split("\0").filter(Boolean)
);

const hallazgos = [];
for (const archivo of archivos) {
  if (PROHIBIDOS.some((p) => p.test(archivo))) {
    hallazgos.push(`${archivo}: archivo de secretos versionado`);
    continue;
  }
  let texto;
  try {
    texto = readFileSync(archivo, "utf8");
  } catch (err) {
    // Borrado en el árbol de trabajo, o un submódulo (carpeta). Cualquier otro error se avisa: un
    // archivo que no se pudo revisar no cuenta como limpio.
    if (err.code !== "ENOENT" && err.code !== "EISDIR") {
      hallazgos.push(`${archivo}: no se pudo leer (${err.code}); revísalo a mano`);
    }
    continue;
  }
  if (texto.includes("\u0000")) continue; // binario
  texto.split("\n").forEach((linea, i) => {
    for (const [tipo, patron] of PATRONES) {
      if (patron.test(linea)) hallazgos.push(`${archivo}:${i + 1}: ${tipo}`);
    }
  });
}

if (hallazgos.length) {
  console.log("Posibles secretos (no hagas commit ni push hasta resolverlos):");
  for (const h of hallazgos) console.log(`- ${h}`);
  console.log("Si una llave llegó a un commit o a GitHub, revócala y genera otra: borrarla del archivo no basta.");
  process.exit(1);
}
console.log(`Sin secretos en ${archivos.size} archivos versionados.`);

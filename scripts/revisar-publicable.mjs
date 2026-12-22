// Revisa que lo que se versiona se pueda publicar: sin llaves, sin rutas de una máquina,
// sin correos personales, sin términos de una lista personal y sin archivos que nunca deben subir.
// Checks that what is versioned can be published: no keys, no machine paths, no personal emails,
// no terms from a personal list and no files that must never be pushed.
// Sin dependencias / No dependencies. Corre en el gancho pre-commit y en CI / Runs in pre-commit and CI.
//
//   node scripts/revisar-publicable.mjs               archivos versionados / tracked files
//   node scripts/revisar-publicable.mjs --preparados  solo lo preparado / staged only
//   node scripts/revisar-publicable.mjs --historial   todo el historial / whole history
//   node scripts/revisar-publicable.mjs --json        salida en JSON / JSON output
//
// Ajustes opcionales del repo / Optional repo settings: .revisar-publicable.json
//   { "ignorar": ["ruta/con/ejemplos.txt"], "secretos": ["MI_VARIABLE"],
//     "correosPermitidos": ["@miempresa\\.com$"], "prohibidos": [{ "patron": "^privado/", "motivo": "..." }] }
// Lista personal, fuera del repo / Personal list, outside the repo (one term per line, # comments):
//   variable PROTEGER_REPO_TERMINOS, o ~/.config/proteger-repo/terminos.txt

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_BLOB = 5 * 1024 * 1024;

const PROHIBIDOS = [
  { re: /(^|\/)\.dev\.vars$/, motivo: 'secretos locales de wrangler' },
  { re: /(^|\/)\.env(\.(?!example$|sample$|template$)[^/]*)?$/, motivo: 'archivo de entorno' },
  { re: /(^|\/)CLAUDE\.local\.md$/, motivo: 'reglas privadas' },
  { re: /(^|\/)interno\//, motivo: 'carpeta interna' },
  { re: /(^|\/)datos-privados\//, motivo: 'datos privados' },
  { re: /(^|\/)\.claude\/settings\.local\.json$/, motivo: 'ajustes locales de Claude' },
  { re: /(^|\/)(id_rsa|id_ed25519|id_ecdsa)(\.pub)?$/, motivo: 'llave SSH' },
  { re: /(^|\/)\.(pypirc|netrc)$/, motivo: 'credenciales de herramienta' },
  { re: /\.(pem|key|p12|pfx|keystore|jks)$/i, motivo: 'llave o certificado' },
];

// Nombre de variable que suena a secreto / Variable name that looks like a secret.
const NOMBRE_SECRETO = String.raw`[A-Z0-9_]*(?:API_?KEY|SECRET|SECRETO|TOKEN|PASSWORD|PASSWD|CONTRASENA|PRIVATE_KEY|ACCESS_KEY)[A-Z0-9_]*`;
// Valor literal: KEY=valor sin comillas, o KEY: "valor" / KEY = 'valor'. Referencias ($X, ${{ }}, <x>, process.env) no cuentan.
const VALOR = String.raw`\s*(?:=\s*(?!["'<$({\[])([^\s#;,]{16,})|[:=]\s*["']([^"'\s]{16,})["'])`;
// Un valor real casi siempre mezcla letras y dígitos; los de ejemplo o de desarrollo se dicen.
// A real value almost always mixes letters and digits; example or dev values say so.
const VALOR_FALSO = /prueba|test|ejemplo|example|your-|tu-|xxx|<|\$\{|local|dev|dummy|fake|falso|changeme|placeholder|process\.env|import\.meta|os\.environ|getenv/i;
const pareceSecreto = (v) => /\d/.test(v) && /[A-Za-z]/.test(v) && !VALOR_FALSO.test(v);

function reSecretos(extra = []) {
  const nombres = [NOMBRE_SECRETO, ...extra.map((n) => n.replace(/[^A-Za-z0-9_]/g, ''))].join('|');
  const re = new RegExp(String.raw`\b(?:${nombres})\b${VALOR}`, 'g');
  return { test: (linea) => [...linea.matchAll(re)].some((m) => pareceSecreto(m[1] ?? m[2])) };
}

const LLAVES = [
  { re: /LLM\|\d+\|[A-Za-z0-9_-]{16,}/, motivo: 'llave de la API de Meta' },
  { re: /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}/, motivo: 'llave tipo sk- (Anthropic, OpenAI)' },
  { re: /\b(?:sk|rk)_live_[A-Za-z0-9]{16,}/, motivo: 'llave de Stripe' },
  { re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{30,}/, motivo: 'token de GitHub' },
  { re: /\bnpm_[A-Za-z0-9]{36}\b|_authToken\s*=\s*(?!\$\{)[^\s]{16,}/, motivo: 'token de npm' },
  { re: /\bAKIA[0-9A-Z]{16}\b/, motivo: 'llave de AWS' },
  { re: /\bAIza[0-9A-Za-z_-]{35}\b/, motivo: 'llave de Google' },
  { re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/, motivo: 'token de Slack' },
  { re: /hooks\.slack\.com\/services\/T[A-Za-z0-9]+\/B[A-Za-z0-9]+\/[A-Za-z0-9]+/, motivo: 'webhook de Slack' },
  { re: /discord(?:app)?\.com\/api\/webhooks\/\d+\/[A-Za-z0-9_-]{20,}/, motivo: 'webhook de Discord' },
  { re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/, motivo: 'llave privada' },
  { re: /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"`]+:[^\s/@'"`]{3,}@[^\s/'"`]+/i, motivo: 'usuario y contraseña en una URL' },
];

const RUTAS = [
  { re: /\b[A-Za-z]:[\\/]+Users[\\/]+[^\\/\s'"`]+/i, motivo: 'ruta de usuario de Windows' },
  { re: /\/[a-z]\/Users\/[^/\s'"`]+/i, motivo: 'ruta de usuario (Git Bash)' },
  { re: /(^|[\s'"`(=])\/(Users|home)\/[a-z0-9._-]+\//, motivo: 'ruta de usuario (macOS/Linux)' },
  { re: /\bAppData[\\/]/, motivo: 'ruta de AppData' },
];

const CORREO = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const CORREO_PERMITIDO = [
  /@users\.noreply\.github\.com$/i,
  /^noreply@(anthropic|github)\.com$/i,
  /^support@github\.com$/i, // firma de Dependabot / Dependabot's sign-off
  /^git@(github|gitlab|bitbucket)\.(com|org)$/i,
  /@(example\.(com|org|net)|[a-z0-9-]+\.(test|invalid|example|localhost))$/i,
];

/** Lee la lista personal de términos (fuera del repo). Reads the personal term list. */
export function cargarTerminos(archivo = process.env.PROTEGER_REPO_TERMINOS || join(homedir(), '.config', 'proteger-repo', 'terminos.txt')) {
  if (!archivo || !existsSync(archivo)) return [];
  return readFileSync(archivo, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.replace(/#.*/, '').trim())
    .filter((l) => l.length >= 3);
}

/** Lee .revisar-publicable.json del repo, si existe. Reads the repo config if present. */
export function cargarConfig(raiz = '.') {
  const archivo = join(raiz, '.revisar-publicable.json');
  if (!existsSync(archivo)) return {};
  return JSON.parse(readFileSync(archivo, 'utf8'));
}

/** Prepara las reglas una sola vez. Builds the rules once. */
export function crearReglas({ config = {}, terminos = [] } = {}) {
  return {
    ignorar: new Set(['scripts/revisar-publicable.mjs', ...(config.ignorar ?? [])]),
    prohibidos: [...PROHIBIDOS, ...(config.prohibidos ?? []).map((p) => ({ re: new RegExp(p.patron), motivo: p.motivo ?? p.patron }))],
    llaves: [{ re: reSecretos(config.secretos), motivo: 'secreto con valor' }, ...LLAVES],
    correosPermitidos: [...CORREO_PERMITIDO, ...(config.correosPermitidos ?? []).map((p) => new RegExp(p, 'i'))],
    terminos: terminos.map((t) => t.toLowerCase()),
  };
}

const REGLAS_BASE = crearReglas();

/** Hallazgos por nombre de archivo. Findings by file name. */
export function revisarRuta(ruta, reglas = REGLAS_BASE) {
  const hallazgos = reglas.prohibidos.filter((p) => p.re.test(ruta)).map((p) => ({ ruta, linea: 0, motivo: `archivo prohibido: ${p.motivo}` }));
  const bajo = ruta.toLowerCase();
  for (const t of reglas.terminos) if (bajo.includes(t)) hallazgos.push({ ruta, linea: 0, motivo: `término personal en el nombre: ${t}` });
  return hallazgos;
}

/** Hallazgos dentro de un texto. Findings inside a text. */
export function revisarTexto(ruta, texto, reglas = REGLAS_BASE) {
  const generico = !reglas.ignorar.has(ruta);
  const hallazgos = [];
  texto.split(/\r?\n/).forEach((linea, i) => {
    const n = i + 1;
    if (generico) {
      for (const p of [...reglas.llaves, ...RUTAS]) if (p.re.test(linea)) hallazgos.push({ ruta, linea: n, motivo: p.motivo });
      for (const c of linea.match(CORREO) ?? []) {
        if (!reglas.correosPermitidos.some((re) => re.test(c))) hallazgos.push({ ruta, linea: n, motivo: `correo: ${c}` });
      }
    }
    // La lista personal aplica también a los archivos ignorados. The personal list applies to ignored files too.
    const bajo = linea.toLowerCase();
    for (const t of reglas.terminos) if (bajo.includes(t)) hallazgos.push({ ruta, linea: n, motivo: `término personal: ${t}` });
  });
  return hallazgos;
}

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'buffer', maxBuffer: 1024 * 1024 * 1024 });

/** Lee varios objetos con una sola llamada a git cat-file --batch. Reads many objects in one call. */
export function leerObjetos(cwd, shas) {
  if (shas.length === 0) return new Map();
  const r = spawnSync('git', ['cat-file', '--batch'], { cwd, input: shas.join('\n') + '\n', maxBuffer: 2 * 1024 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(r.stderr.toString());
  const salida = r.stdout;
  const objetos = new Map();
  let pos = 0;
  while (pos < salida.length) {
    const fin = salida.indexOf(0x0a, pos);
    const [sha, tipo, tam] = salida.subarray(pos, fin).toString().split(' ');
    if (tipo === 'missing') { pos = fin + 1; continue; }
    const largo = Number(tam);
    objetos.set(sha, salida.subarray(fin + 1, fin + 1 + largo));
    pos = fin + 1 + largo + 1;
  }
  return objetos;
}

function blobsDelHistorial(cwd) {
  const lista = git(cwd, 'rev-list', '--objects', '--all').toString('utf8').split('\n').filter(Boolean);
  const rutaDe = new Map();
  for (const l of lista) {
    const i = l.indexOf(' ');
    if (i > 0 && !rutaDe.has(l.slice(0, i))) rutaDe.set(l.slice(0, i), l.slice(i + 1));
  }
  if (rutaDe.size === 0) return [];
  const r = spawnSync('git', ['cat-file', '--batch-check=%(objectname) %(objecttype) %(objectsize)'], { cwd, input: [...rutaDe.keys()].join('\n') + '\n', maxBuffer: 256 * 1024 * 1024 });
  return r.stdout.toString().split('\n').filter(Boolean)
    .map((l) => l.split(' '))
    .filter(([, tipo, tam]) => tipo === 'blob' && Number(tam) <= MAX_BLOB)
    .map(([sha]) => ({ sha, ruta: rutaDe.get(sha) }));
}

/** Commits donde aparece un blob (el más antiguo primero). Commits where a blob appears, oldest first. */
export function commitsDeBlob(cwd, sha) {
  return git(cwd, 'log', '--all', '--format=%h', `--find-object=${sha}`).toString().split('\n').filter(Boolean).reverse();
}

/**
 * Revisa el repo en `cwd`. modo: 'versionados' | 'preparados' | 'historial'.
 * Reviews the repo at `cwd`.
 */
export function revisar({ cwd = '.', modo = 'versionados', terminos = cargarTerminos(), config } = {}) {
  const raiz = git(cwd, 'rev-parse', '--show-toplevel').toString().trim();
  const reglas = crearReglas({ config: config ?? cargarConfig(raiz), terminos });
  const hallazgos = [];
  const revisarBytes = (ruta, bytes, extra = {}) => {
    if (!bytes || bytes.includes(0)) return; // binario / binary
    for (const h of revisarTexto(ruta, bytes.toString('utf8'), reglas)) hallazgos.push({ ...h, ...extra });
  };

  if (modo === 'historial') {
    const rutas = new Set(git(raiz, 'log', '--all', '--name-only', '--format=').toString('utf8').split('\n').filter(Boolean));
    for (const ruta of rutas) hallazgos.push(...revisarRuta(ruta, reglas).map((h) => ({ ...h, enHistorial: true })));
    const blobs = blobsDelHistorial(raiz);
    const objetos = leerObjetos(raiz, blobs.map((b) => b.sha));
    for (const b of blobs) {
      const antes = hallazgos.length;
      revisarBytes(b.ruta, objetos.get(b.sha), { blob: b.sha, enHistorial: true });
      if (hallazgos.length > antes) {
        const commit = commitsDeBlob(raiz, b.sha)[0];
        for (let i = antes; i < hallazgos.length; i++) hallazgos[i].commit = commit;
      }
    }
    return hallazgos;
  }

  // Antes de cada commit revisa también con qué correo quedará firmado.
  // Before each commit, also check which email will sign it.
  if (modo === 'preparados') {
    for (const [variable, rol] of [['GIT_AUTHOR_IDENT', 'autor / author'], ['GIT_COMMITTER_IDENT', 'commit / committer']]) {
      let correo = '';
      try { correo = git(raiz, 'var', variable).toString().match(/<([^>]*)>/)?.[1] ?? ''; } catch { /* git avisará / git will complain */ }
      if (correo && !reglas.correosPermitidos.some((re) => re.test(correo))) {
        hallazgos.push({ ruta: '(identidad de git / git identity)', linea: 0, motivo: `correo de ${rol}: ${correo}. Usa tu noreply: git config user.email` });
      }
    }
  }

  const salida = modo === 'preparados'
    ? git(raiz, 'diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z')
    : git(raiz, 'ls-files', '-z');
  for (const ruta of salida.toString('utf8').split('\0').filter(Boolean)) {
    hallazgos.push(...revisarRuta(ruta, reglas));
    let bytes;
    try { bytes = git(raiz, 'show', `:${ruta}`); } catch { continue; } // versión del índice / index version
    revisarBytes(ruta, bytes);
  }
  return hallazgos;
}

export function formatear(h) {
  const donde = `${h.ruta}${h.linea ? `:${h.linea}` : ''}`;
  const extra = h.commit ? `  (historial, commit ${h.commit})` : h.enHistorial ? '  (historial)' : '';
  // En CI el registro puede ser público: no repite el correo. CI logs may be public: hide the email.
  const motivo = process.env.CI ? h.motivo.replace(CORREO, '<oculto / hidden>') : h.motivo;
  return `${donde}  ${motivo}${extra}`;
}

// realpath: la skill se usa a través de un enlace (junction). / The skill is used through a link.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const modo = args.includes('--historial') ? 'historial' : args.includes('--preparados') ? 'preparados' : 'versionados';
  const hallazgos = revisar({ modo });
  if (args.includes('--json')) {
    console.log(JSON.stringify(hallazgos, null, 2));
  } else if (hallazgos.length === 0) {
    console.log(`revisar-publicable: limpio (${modo}). / clean.`);
  } else {
    for (const h of hallazgos) console.error(formatear(h));
    console.error(`\nrevisar-publicable: ${hallazgos.length} hallazgo(s) / finding(s). Quita el dato o el archivo antes de versionar. / Remove it before committing.`);
  }
  if (hallazgos.length > 0) process.exit(1);
}

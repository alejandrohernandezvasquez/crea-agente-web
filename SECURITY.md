# Seguridad / Security

[Español](#español) · [English](#english)

## Español

### Reportar una vulnerabilidad

Repórtala en privado por GitHub: **Security → Report a vulnerability** en este repositorio. No abras un issue público.

Ayuda mucho incluir el archivo o la ruta afectada, los pasos para reproducirla y qué gana quien la aproveche. No incluyas llaves reales ni conversaciones de visitantes.

### Qué cubre

- El Worker (`src/`) y el globo de chat (`public/agente-web/`).
- El guardado opcional de conversaciones y su panel.
- La skill que instala el agente (`skills/crea-agente-web/`).
- Formas de lograr que el agente revele sus instrucciones o se salte sus filtros.
- Secretos o datos personales versionados en este repositorio, también en el historial.

### Qué no cubre

- Los sitios de terceros que instalaron el agente: avisa a quien administra el sitio. Si la falla viene de este código, repórtala aquí.
- Fallas propias de Anthropic o Cloudflare: repórtalas a esas empresas.
- Respuestas equivocadas del chat que no expongan datos ni se salten una protección: abre un issue normal.

### Cómo se manejan los secretos

- Los secretos viven en Cloudflare o en `.dev.vars`, un archivo local que nunca se versiona.
- `scripts/revisar-publicable.mjs` busca llaves, rutas de una máquina, correos personales y archivos privados. Corre en CI y, si se activa en el clon, como gancho pre-commit. En CI también corren `pruebas/secretos.mjs` y gitleaks, que revisa todo el historial.
- Si una llave llega a publicarse, primero se revoca y se cambia; después se limpia el historial.

## English

### Reporting a vulnerability

Please report it privately through GitHub: **Security → Report a vulnerability** on this repository. Do not open a public issue.

Useful details: the affected file or path, the steps to reproduce, and what an attacker gains. Do not include real keys or visitor conversations.

### In scope

- The Worker (`src/`) and the chat widget (`public/agente-web/`).
- The optional conversation storage and its admin panel.
- The skill that installs the agent (`skills/crea-agente-web/`).
- Ways to make the agent reveal its instructions or bypass its filters.
- Secrets or personal data committed to this repository, including its history.

### Out of scope

- Third-party sites that installed the agent: contact the site's owner. If the flaw comes from this code, report it here.
- Flaws in Anthropic or Cloudflare themselves: report them to those companies.
- Wrong chat answers that neither expose data nor bypass a protection: open a regular issue.

### How secrets are handled

- Secrets live in Cloudflare or in `.dev.vars`, a local file that is never committed.
- `scripts/revisar-publicable.mjs` looks for keys, machine paths, personal email addresses and private files. It runs in CI and, if enabled in the clone, as a pre-commit hook. CI also runs `pruebas/secretos.mjs` and gitleaks, which scans the full history.
- If a key is ever published, it is revoked and rotated first; the history is cleaned afterwards.

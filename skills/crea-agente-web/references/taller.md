# Taller: programas que hacen falta

Se revisa una vez, al principio. Nada de esto cuesta. Antes de instalar algo, di en una línea qué es y para qué sirve, y espera el "sí".

## 1. Revisar

```bash
git --version; node --version; npm --version; gh --version
```

| Programa | Para qué, en simple | Mínimo |
|---|---|---|
| Git | Guarda las versiones del sitio y las sube a GitHub | Cualquiera reciente |
| Node.js | Permite probar el chat en la computadora antes de publicar | **22.19**; recomienda la versión LTS |
| GitHub CLI (`gh`) | Conecta la computadora con GitHub sin contraseñas ni llaves | Cualquiera reciente |

Un Node anterior a 22.19 cuenta como faltante: Wrangler, la herramienta de Cloudflare, no arranca. Muestra una tabla con lo que hay y lo que falta.

## 2. Instalar en Windows

Con `winget` (viene con Windows 10 y 11). Corre solo los que falten; puede salir una ventana de permiso, a la que el usuario le da **Sí**:

```powershell
winget install --id Git.Git -e --source winget --accept-source-agreements --accept-package-agreements
winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-source-agreements --accept-package-agreements
winget install --id GitHub.cli -e --source winget --accept-source-agreements --accept-package-agreements
```

Si `winget` no existe o falla, el usuario descarga los instaladores oficiales y acepta las opciones que vienen marcadas: https://git-scm.com/download/win, https://nodejs.org (botón LTS) y https://cli.github.com.

## 3. Instalar en Mac

1. **Git**: `xcode-select --install`. Sale una ventana: **Instalar** (no "Obtener Xcode"). Tarda varios minutos.
2. **Node**: el usuario abre https://nodejs.org, descarga la versión **LTS** y le da doble clic al archivo.
3. **GitHub CLI**:
   - Si ya tiene Homebrew (`brew --version` responde): `brew install gh`. No instales Homebrew solo para esto.
   - Si no, descarga el programa oficial a la carpeta del usuario, sin pedir contraseña:
     ```bash
     V=$(curl -fsSLI -o /dev/null -w '%{url_effective}' https://github.com/cli/cli/releases/latest | sed 's#.*/v##')
     A=$([ "$(uname -m)" = arm64 ] && echo arm64 || echo amd64)
     T=$(mktemp -d) && curl -fsSL -o "$T/gh.zip" "https://github.com/cli/cli/releases/download/v$V/gh_${V}_macOS_$A.zip" && unzip -q "$T/gh.zip" -d "$T" && mkdir -p ~/.local/bin && cp "$T/gh_${V}_macOS_$A/bin/gh" ~/.local/bin/gh; rm -rf "$T"
     ~/.local/bin/gh --version
     ```
     Después usa siempre la ruta completa `~/.local/bin/gh` si `gh` solo no responde.

## 4. Después de instalar

Los programas nuevos no se ven hasta reiniciar: pide al usuario que **cierre Claude por completo** (en Windows, también desde el ícono junto al reloj; en Mac, Cmd+Q), lo abra en la misma carpeta y escriba "seguimos con el agente". Vuelve a revisar el §1.

## 5. Conectar la computadora con GitHub

Necesita su cuenta de GitHub (`cuentas.md` §3). GitHub ya no acepta la contraseña al subir archivos: se entra una vez por el navegador.

1. Revisa con `gh auth status`. Si ya hay sesión, muestra el usuario, confirma que es el correcto y salta al paso 3.
2. Pide al usuario que abra la terminal de la app (Ctrl+\` en Windows o en Mac) y pegue:
   ```
   gh auth login --hostname github.com --git-protocol https --web
   ```
   En Mac, si `gh` se instaló en la carpeta del usuario (§3), el comando empieza con `~/.local/bin/gh` en lugar de `gh`.
   La terminal muestra un código de 8 letras y abre el navegador: escribe ahí el código y da clic en **Authorize**. Si el navegador no se abre, entra a https://github.com/login/device. El código no es una contraseña, pero que no lo comparta.
3. Corre `gh auth setup-git`, para que Git use esa sesión.

## 6. Nombre y correo de los commits

Git no deja guardar versiones sin un nombre y un correo, y ese correo queda a la vista en GitHub si el repo se hace público. Revisa `git config user.email` en PROYECTO antes del primer commit:

- **Termina en `@users.noreply.github.com`**: está bien, sigue.
- **Está vacío**: usa el correo privado de GitHub con los comandos de abajo.
- **Es otro correo**: puede ser el personal, guardado en la configuración general de la computadora. Dile al usuario cuál es y que quedará escrito en cada commit, y pregunta si prefiere el privado de GitHub en este proyecto. Recomiéndalo. Si es un correo de trabajo que quiere mostrar, déjalo.

Los comandos valen **solo para este proyecto** (sin `--global`) y quedan guardados para los commits siguientes. No pongas el correo privado en un solo commit con `-c` o variables: el siguiente volvería a salir con el otro.

```bash
git config user.name "$(gh api user --jq .login)"
git config user.email "$(gh api user --jq '"\(.id)+\(.login)@users.noreply.github.com"')"
```

El cambio no toca los commits que ya existen. Si `git log --all --format='%ae%n%ce' | sort -u` muestra el correo personal, avísale. En un repo privado solo lo ve quien tiene acceso; antes de hacerlo público hay que limpiar el historial, que es un trabajo aparte. No reescribas el historial aquí.

## Al instalar Wrangler

`npm install` puede mostrar avisos de "vulnerabilities" o de fondos. Son de herramientas que solo corren en la computadora, no en el sitio publicado. **No corras `npm audit fix --force`**: cambia versiones probadas. Wrangler se actualiza con el modo actualizar.

# Llave de Anthropic del sitio

Cada sitio tiene su propio espacio de trabajo, su límite de gasto y su llave (`cuentas.md` parte A). Así se puede revocar sin afectar a los demás.

## 1. Crear la llave (lo hace el usuario)

En la consola de Claude (https://platform.claude.com), dentro del espacio de trabajo del sitio: **API keys → Create key**, y copiarla. Se ve una sola vez. **No la pegues en el chat.**

## 2. Pegarla en `.dev.vars` (lo hace el usuario)

El archivo ya existe con `PEGAR_AQUI` (`copiar-y-conectar.md` §5). Ábrelo tú en su editor de texto, sin esperar:

- Windows: `notepad .dev.vars`
- Mac: `open -e .dev.vars`

Si no abre, que lo abra con cualquier editor de texto simple (no Word). Dile:

1. Reemplaza solo `PEGAR_AQUI` por la llave, sin espacios ni comillas.
2. Guarda (Ctrl+S en Windows, Cmd+S en Mac) y **cierra esa ventana** antes de escribir "listo". Si queda abierta y vuelve a guardar más tarde, puede borrar lo que se haya agregado después.
3. El archivo debe seguir llamándose exactamente `.dev.vars`, sin `.txt` ni `.rtf`.

Lo mismo sirve cuando hay que agregarle líneas a un `.dev.vars` que ya existe (modo actualizar): le das las líneas exactas en el chat (nunca la llave) y él las pega en su editor.

La llave no se comprueba leyendo el archivo. Se comprueba cuando el Worker responde en las pruebas: si todo responde 503, lo más probable es que no quedó bien guardada o que la cuenta no tiene saldo.

## 3. Cambiar la llave

Si la llave se expuso (se pegó en un chat o quedó en un archivo versionado):
1. Genera una nueva en el mismo espacio de trabajo.
2. Ponla en `.dev.vars` y en el secreto del Worker (`cuentas.md` §6).
3. Revoca la anterior.

# Copia propia: adaptar un archivo de la base en un cliente

Los archivos de la base (`agente/worker.js`, `agente/conversaciones.js`, `public/agente-web/widget.js`, `pruebas/ejecutar.mjs`, `pruebas/seguridad.mjs`, `pruebas/secretos.mjs`, `pruebas/conversaciones.mjs`) llegan iguales a todos los clientes y el modo actualizar los reemplaza. Este procedimiento permite cambiar uno de ellos solo en este cliente sin que la siguiente actualización borre el cambio.

## 1. Antes de editar

1. Revisa si ya se logra sin tocar código: `contexto/negocio.md`, variables de `wrangler.jsonc` o atributos del widget (lista completa al inicio de `widget.js` y en `copiar-y-conectar.md` §8).
2. Si el cambio serviría a otros clientes (un atributo nuevo, una mejora de seguridad, un error del Worker), propónlo para la base: ahí se mejora una vez y cada cliente lo trae al actualizar. Copia propia solo para lo que es de este cliente.
3. Explica al usuario el costo: ese archivo deja de recibir las mejoras de la base en automático; en cada actualización habrá que revisarlas y pasarlas a mano. Pide OK.
4. Nunca quites ni aflojes en `agente/worker.js` las protecciones de `/api/chat` (límite por IP, `application/json`, orígenes, topes, firma HMAC, Turnstile, `REGLAS_SEGURIDAD`, filtro de salida, cabeceras). Si el cliente lo pide, detente y díselo al usuario. `pruebas/seguridad.mjs` no se edita para que pase.

## 2. Editar y anotar

1. Edita el archivo en PROYECTO con el cambio mínimo.
2. Agrega o actualiza `agente/PROPIOS`, una línea por archivo:

   ```
   public/agente-web/widget.js — 2026-12-10 — Botón de llamada en el encabezado del panel
   ```

   Ruta tal como está en PROYECTO, fecha y motivo en pocas palabras. Si el archivo ya está anotado, agrega el nuevo motivo en la misma línea.
3. Corre `pruebas/seguridad.mjs` y `pruebas/ejecutar.mjs` (`pruebas.md`) aunque el cambio parezca pequeño, y commit con los dos archivos.
4. Si un archivo propio vuelve a quedar igual que en la base, quita su línea de `agente/PROPIOS` para que vuelva a actualizarse.

## 3. En el modo actualizar

`--strip-trailing-cr` ignora los fines de línea: en Windows, Git los cambia al descargar y sin eso todos los archivos parecerían distintos.

Para cada archivo de la base en PROYECTO (ruta de la base en la tabla de `copiar-y-conectar.md` §2):

```bash
git -C "<BASE>" show <VERSION>:<ruta en la base> | diff -q --strip-trailing-cr - <ruta en PROYECTO>
```

| Archivo | Anotado en `agente/PROPIOS` | Qué hacer |
|---|---|---|
| Igual a `<VERSION>` | No | Se reemplaza con la versión nueva |
| Distinto | Sí | No se reemplaza. Muestra `git -C "<BASE>" diff <VERSION>..HEAD -- <ruta en la base>` y, con OK, aplica a mano lo que convenga, empezando por lo de seguridad |
| Distinto | No | Detente: es un cambio sin anotar. Muestra la diferencia y pregunta si se anota como propio o se reemplaza |
| Igual a `<VERSION>` | Sí | Ya no es propio: quita la línea y reemplázalo |

**Anterior a v1.0**: si `agente/VERSION` no existe o su commit no está en la base, no hay contra qué comparar. Compara por contenido contra `HEAD` (`git -C "<BASE>" show HEAD:<ruta en la base> | diff -q --strip-trailing-cr - <ruta en PROYECTO>`): los iguales ya están al día; los anotados en `agente/PROPIOS` siguen la fila "Distinto / Sí" usando `HEAD`; para los demás distintos, muestra la diferencia y pregunta archivo por archivo si se reemplaza (lo normal: es código viejo de la base) o se anota como propio.

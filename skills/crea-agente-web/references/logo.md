# Logo e íconos del chat

El chat lleva dos imágenes de la marca. Si faltan, salen un globo de diálogo y una esfera genéricos: el chat funciona, pero no parece del negocio.

| Archivo en `public/agente-web/` | Atributo | Dónde se ve | Fondo |
|---|---|---|---|
| `icono.svg` | `data-icono` | Dentro del globo, a 40 px | Esfera con los colores de acento y principal: ni clara ni oscura del todo |
| `avatar.svg` | `data-avatar` | Encabezado del chat, a unos 30 px | Muy oscuro |

Los dos pueden ser SVG o PNG. Son archivos del sitio: el modo actualizar no los reemplaza, y nunca se copia el `avatar.svg` de la base, que es del negocio de ejemplo.

## 1. Conseguir el logo

1. Búscalo antes de preguntar. En PROYECTO: archivos con `logo`, `marca`, `brand`, `icon` o `favicon` en el nombre, y la imagen o el `<svg>` del encabezado. En la ruta C, en la página publicada: el logo del encabezado, `<link rel="icon">` y `apple-touch-icon`.
2. Muestra lo encontrado y pregunta si es el logo vigente y si se puede usar en el chat. Descarga del sitio publicado solo con su OK.
3. Si no aparece, pídelo: "¿Tienes el logo? Sirve mejor en SVG o en PNG con fondo transparente. Guárdalo en la carpeta del proyecto y dime cómo se llama". Que lo guarde fuera de `public/`; de ahí sale una copia preparada.
4. Si no tiene logo o prefiere otra cosa, ofrece un símbolo propio (§3).

## 2. Preparar las dos imágenes

- **Usa el símbolo, no el logo completo.** A 30 o 40 px un nombre no se lee. Si el logo trae símbolo y texto, recorta el símbolo; si es solo texto, usa su inicial tal como está dibujada en el logo.
- **No lo rediseñes.** Solo se recorta, se centra y, con OK, se pasa a un solo color. No cambies formas ni proporciones.
- **Cuadrado y centrado**, con fondo transparente y poco margen (alrededor de 5 % por lado). En SVG se logra ajustando el `viewBox`.
- **Color de cada archivo.** `avatar.svg`: claro (blanco, crema o el acento). `icono.svg`: el que más se distinga de la esfera, blanco o el de `data-color-acento-texto`. Con un acento claro suele ganar el oscuro. Pueden ser la misma forma en dos colores.
- **PNG**: 256 × 256 px y menos de 50 KB. Un JPG o un PNG con fondo de color deja un cuadro visible: pide otra versión o usa el símbolo del §3.
- **SVG**: sin `<script>`, atributos `on…`, `<foreignObject>` ni enlaces a otros dominios. El texto debe ir convertido a trazos: dentro de una imagen no se cargan las fuentes del sitio.

## 3. Si no hay logo

Dibuja un símbolo sencillo en SVG que se relacione con el giro: una rebanada para una pizzería, un diente para un dentista, una llave para una cerrajería.

- Una sola figura, de trazos gruesos o rellena, en `viewBox="0 0 64 64"`, sin texto ni detalles finos.
- Con los colores ya elegidos en `detectar.md`.
- Dibujo propio. Nunca imágenes de internet, de bancos de imágenes ni parecidas al logo de otra marca.
- Aclara al usuario que es un ícono para el chat, no un logo, y que puede cambiarlo después.

Si no quiere ninguno, quita `data-icono` y `data-avatar`: quedan las figuras genéricas.

## 4. Revisar y aprobar

Con el sitio en local (fase 5), o en la vista previa del estilo nuevo si es modo actualizar o afinar:

1. Mira el globo cerrado y el chat abierto, en escritorio y a 375 px. La figura debe reconocerse sin acercarse, centrada y sin cortes.
2. Si no se distingue, cambia primero el color y después simplifica el recorte.
3. Muestra las dos imágenes al usuario en el chat y espera su OK antes del commit.

Si sale el globo de diálogo aunque pusiste el atributo, la imagen no cargó: revisa la ruta y que responda 200. En un sitio con build, repite el build.

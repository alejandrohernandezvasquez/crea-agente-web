# Ruta B: crear un sitio nuevo

Para quien no tiene sitio. El resultado es una página sencilla y completa, en HTML y CSS, que se publica junto con el chat. Si el usuario quiere tienda con cobro, reservas, cuentas de usuario o un blog que edite él mismo, dile que eso no lo cubre esta skill: le conviene una plataforma para eso y después la ruta C.

## 1. Carpeta

PROYECTO debe ser una carpeta propia y vacía, fuera de Escritorio sincronizado, OneDrive o iCloud si se puede (a veces bloquean archivos mientras se trabaja). Si la sesión está abierta en una carpeta con otras cosas (Documentos, Descargas), detente: pide crear una carpeta nueva, por ejemplo `mi-sitio`, y abrir Claude ahí.

## 2. Datos

Haz primero la entrevista (`entrevista.md`, bloques 1 a 7): los mismos datos sirven para la página y para el asistente. Agrega tres preguntas:

1. ¿Qué quieres que haga quien visite la página (escribir por WhatsApp, visitar el local, pedir cotización)?
2. ¿Tienes logo, fotos propias o colores? El logo sirve también para los íconos del chat (`logo.md`): no lo pidas dos veces.
3. ¿Hay un sitio cuyo estilo te guste? Sirve como referencia de tono; no se copia.

## 3. Construir

Todo va dentro de `public/`: `index.html`, `estilos.css`, imágenes, `404.html` y `aviso-de-privacidad.html` (`privacidad.md`).

- Secciones: encabezado con el nombre y el botón principal, qué ofrece, precios si los publica, horario y ubicación, preguntas frecuentes, contacto y pie con el enlace al aviso. Omite las que no apliquen.
- Solo datos dichos o aprobados por el usuario. Nada de testimonios, premios, cifras ni años de experiencia inventados. En un demo, datos ficticios marcados (teléfonos con 000, correos `.example`).
- Textos de usted, concretos, con las palabras del negocio.
- Sin formularios: necesitan un servidor. El contacto va por WhatsApp, teléfono y correo (`https://wa.me/52…`, `tel:`, `mailto:`).
- Sin librerías ni servicios externos. Imágenes propias del usuario; si no hay, resuelve con color, tipografía y formas en SVG propias. No uses imágenes de internet.
- `<html lang="es-MX">`, título y descripción, un solo `<h1>`, textos alternativos, contraste 4.5:1 y diseño que se lea bien a 375 px de ancho.
- No pongas otro botón flotante de WhatsApp: el chat ya trae el suyo.

## 4. Mostrar y ajustar

Todavía no existe el servidor local (llega en la fase 4): abre `public/index.html` en el navegador de la app o en el del usuario, en tamaño de escritorio y de celular, y pide su opinión con una pregunta concreta. Haz los ajustes antes de seguir. Cuando la apruebe, sigue como la ruta A: ya está en `public/`, así que se salta el paso de mover archivos.

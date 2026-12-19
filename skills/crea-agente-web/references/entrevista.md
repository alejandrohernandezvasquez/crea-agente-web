# Entrevista del negocio

Antes de preguntar, lee el contenido del sitio (páginas y textos) y extrae lo que ya diga. Pregunta **un bloque por mensaje**, mostrando lo encontrado para que el usuario confirme, corrija o complete. Espera cada respuesta. Si el sitio se contradice (por ejemplo, un testimonio que habla de domingos y un horario sin domingos), pregunta cuál es el dato correcto y señala la contradicción para que la corrija en el sitio.

1. **Nombre, giro y ubicación**: ciudad y estado; dirección solo si se publica.
2. **Servicios o productos con precio**: si incluyen IVA; tiempos de entrega, duración o disponibilidad si aplica. Si el sitio no trae precios y es un demo, propón precios ficticios verosímiles en una tabla y espera aprobación. Los precios "desde" se definen en una valoración o cotización.
3. **Horario y formas de pago**: anticipos, métodos, factura, seguros o convenios si aplica.
4. **Contacto humano**: WhatsApp o teléfono, correo y, si aplica, dirección o citas. En demos, correos con dominio `.example`.
5. **Tono de atención**: cálido, sobrio, entusiasta, tranquilizador. El visitante siempre recibe trato de usted: el tono cambia la calidez, no la formalidad.
6. **Preguntas frecuentes** con respuesta (de 6 a 8). Parte de las del sitio y ajústalas a lo confirmado.
7. **Temas que el agente no debe tratar** aunque se relacionen con el negocio. Propón según el giro:
   - salud (odontología, medicina, nutrición, psicología): diagnósticos, medicamentos o dosis, promesas de resultados; en urgencias graves, recomendar servicios de urgencias;
   - legal, financiero o fiscal: asesoría específica sin consulta;
   - todos: precios finales sin valoración cuando aplica, competencia, garantías no escritas.
8. **Modelo de IA**: propón `claude-haiku-5-5` (predeterminado: el de menor costo, suficiente para un chat de sitio). Ofrece `claude-sonnet-5-5` solo si el negocio maneja información extensa o delicada (catálogos grandes, temas legales o médicos con muchos matices); cuesta unas 20 veces más por mensaje. No hay temperatura que ajustar: la consistencia sale de `negocio.md` y de las pruebas.
9. **Tope diario**: conversaciones por día antes de que el agente responda solo con el contacto humano (protege el saldo del cliente ante abuso). Propón 100 y explica que se ajusta después con el uso real.
10. **Aviso de privacidad**: dirección del aviso del cliente para `data-privacidad`. Sigue `privacidad.md` (si no tiene aviso, borrador solo para el demo).
11. **Presentación del chat** (estilo orbe). Propón todo a partir de lo confirmado y del sitio; muéstralo junto con la paleta de `detectar.md`:
   - **Saludo** en dos burbujas: quién es y en qué ayuda; luego "¿Qué le gustaría saber? Elija una opción o escriba su pregunta."
   - **Sugerencias**: 3 o 4 preguntas completas con un emoji al inicio ("💰 ¿Cuáles son sus precios?", no "Precios"), una por tema que `negocio.md` sí contesta. Cada una se agrega como pregunta de prueba en `pruebas/preguntas.md`.
   - **Estado**: "En línea · le respondo en segundos", salvo que el usuario prefiera otro.
   - **Invitación**: una frase que nombre la duda más común del giro y termine en "Le ayudo en segundos. 👋".
   - **WhatsApp**: el mismo del contacto humano, solo dígitos con lada de país (en México, `52` y los 10 dígitos, sin el 1 intermedio). En demos, un número con 000.
   - **Avatar**: el logo o símbolo del cliente, legible sobre fondo oscuro (SVG o PNG con fondo transparente). Si no hay, dibuja uno propio sencillo con los colores del acento, o deja la esfera del widget. Nunca imágenes de bancos de imágenes.
12. **¿Guardar las conversaciones?** Explícalo en dos líneas y deja elegir:
   - En la **ruta C**, no lo ofrezcas como una opción normal: di que queda en "No guardar" y por qué. El panel solo abre con un dominio propio administrado en Cloudflare, y el sitio de la ruta C no lo tiene ahí: se guardarían datos de visitantes que nadie podría consultar. Si insiste, sigue `panel.md`, sección "En la ruta C", antes de activarlo.
   - **No guardar** (predeterminado): el historial vive solo en el navegador del visitante; nadie puede revisarlo después.
   - **Guardar 30 días con panel**: cada conversación se guarda 30 días y se borra sola; el dueño la consulta en `/admin/conversaciones` entrando con un código que le llega a su correo (Cloudflare Access). Sirve para ver qué preguntan los visitantes y afinar respuestas. Requiere mencionarlo en el aviso de privacidad (`privacidad.md`), y el panel abre en internet solo con dominio propio (`panel.md`); mientras tanto las conversaciones se guardan igual. Pide el correo del dueño que podrá entrar al panel.

Al terminar, muestra un resumen en una tabla y pide confirmación antes de generar archivos.

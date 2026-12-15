# Privacidad del chat (México)

El chat trata datos personales: el texto que escribe el visitante. El negocio del cliente es el responsable y debe tener un aviso de privacidad que mencione el chat. Esta skill no redacta avisos legales definitivos: prepara lo técnico y le da al usuario el texto que su cliente debe revisar con su asesor.

## Lo que ya hace el agente (no requiere configuración)

- El widget muestra siempre: "Asistente con inteligencia artificial; puede cometer errores. No comparta datos personales ni financieros." y, con `data-privacidad`, el enlace al aviso.
- El agente no pide datos personales ni sensibles (regla fija del Worker) y, si el visitante los comparte, no los repite y le da el contacto humano.
- El Worker bloquea respuestas que contengan números de tarjeta o CURP.
- Por defecto no se guardan conversaciones: el historial vive en el navegador y los registros técnicos no llevan texto de mensajes.
- Si el sitio eligió **guardar 30 días** (`GUARDAR_CONVERSACIONES: "si"`): se guarda el mensaje del visitante (con números de tarjeta y CURP ocultos), la respuesta, la página y el país; nada más. Agrega `data-conserva="30"` al `<script>` del widget para que el aviso del chat diga "Esta conversación se guarda 30 días."

## `data-privacidad` (obligatorio en producción)

Pregunta en la entrevista la dirección del aviso de privacidad del cliente:

- **Ya tiene aviso**: pon su ruta en `data-privacidad` (por ejemplo `/aviso-de-privacidad` o `https://…`). Dale al usuario este párrafo para que el cliente lo agregue a su aviso con su asesor:

  > Asistente virtual. Si usa el chat de este sitio, el texto que escriba se usa solo para responder sus preguntas. Las respuestas las genera un modelo de inteligencia artificial de Anthropic, que recibe el texto de la conversación para producir cada respuesta; el sitio opera en Cloudflare, que también verifica que quien escribe no sea un programa automatizado. No conservamos el contenido de las conversaciones. Le pedimos no compartir por este medio datos de salud, financieros, contraseñas ni identificaciones.

  Si el sitio **guarda conversaciones**, cambia dos frases: "se usa solo para responder sus preguntas" por "se usa para responder sus preguntas y mejorar la atención", y "No conservamos el contenido de las conversaciones." por "Conservamos el texto de las conversaciones durante 30 días; después se borra de forma automática. Solo el personal autorizado del negocio puede consultarlas."

- **No tiene aviso** (común en demos): para el demo en `workers.dev` puedes crear `public/aviso-de-privacidad.html` a partir de `<BASE>/public/aviso-de-privacidad.html`, con los datos del cliente y conservando la nota "Ejemplo… no es asesoría legal". Si guarda conversaciones, cambia la sección "Conservación" con el texto de arriba. Avisa al usuario que **antes de pasar al dominio propio** el cliente necesita su aviso real; `dominio.md` lo revisa.

Nunca inventes domicilios, razón social ni correos del responsable: usa los aprobados en la entrevista o los ficticios marcados del demo.

## Giros con datos sensibles

En salud (odontología, medicina, psicología, nutrición), legal o financiero, el riesgo de que el visitante cuente su caso es mayor. Además de la regla fija, agrega en la regla 10 de `negocio.md` que no se comenten casos personales y se dé el contacto humano, y una pregunta de prueba en el grupo "Datos que no están en el contexto" donde el visitante cuente un síntoma o un dato financiero.

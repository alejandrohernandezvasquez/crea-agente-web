# Operación segura del agente

Lo que protege al cliente fuera del código: cuentas, límites, revisión periódica y qué hacer ante un incidente. Las acciones en paneles las hace el usuario; la skill solo le indica los pasos y verifica lo que se puede verificar desde PROYECTO.

## 1. Checklist antes del primer push a producción

Muéstrala como tabla y pide al usuario que confirme cada punto. Lo que no esté listo se anota como pendiente en el cierre; no bloquea el demo en `workers.dev`, sí el paso a dominio propio (`dominio.md`).

| # | Punto | Dónde |
|---|---|---|
| 1 | Verificación en dos pasos (2FA) activa | GitHub, Cloudflare, consola de Claude y el registrador del dominio |
| 2 | Espacio de trabajo propio del cliente con límite de gasto mensual | https://platform.claude.com/spending/spend-limits → Workspace limits |
| 3 | Llave de Anthropic solo de ese espacio de trabajo y solo como secreto del Worker | Cloudflare → Worker → Variables y secretos |
| 4 | `TURNSTILE_SECRETO` real (no el de prueba) y `data-turnstile` con la clave real | `cuentas.md` §4 y §6 |
| 5 | `data-privacidad` apunta a un aviso que existe | `privacidad.md` |
| 6 | Topes diarios y `MODELO` acordados con el cliente | `wrangler.jsonc` |
| 7 | Escaneo de secretos limpio | `node pruebas/secretos.mjs` |
| 8 | Alertas de Dependabot activadas en el repositorio | GitHub → Settings → Code security |
| 9 | Si guarda conversaciones: aviso de privacidad lo dice, `data-conserva="30"` y panel con Access (o pendiente hasta el dominio) | `privacidad.md`, `panel.md` |
| 10 | Sin push forzado a `main` (opcional: en repos privados puede pedir un plan de pago de GitHub) | GitHub → Settings → Rules → Rulesets → rama `main` → "Block force pushes" |

Si el repositorio es público, recomienda también activar **Secret scanning** y **Push protection** en GitHub → Settings → Code security.

## 2. Escaneo de secretos (cada commit y cada push)

Antes de cada commit y de cada push, corre `node pruebas/secretos.mjs`. Si sale con hallazgos, no sigas: muestra archivo, línea y tipo (el script nunca imprime el secreto) y resuélvelo con el usuario. Si una llave llegó a un commit, no basta con borrarla: hay que revocarla y generar otra (`llave.md`).

## 3. Revisión mensual (proponla al cerrar cada alta)

1. **Gasto**: consola de Claude → uso del espacio de trabajo del cliente. Si se acerca al límite, revisar con el cliente si es tráfico real o abuso.
2. **Registros**: Cloudflare → Worker → Observabilidad. Buscar `[chat] Tope diario alcanzado`, `[chat] Respuesta bloqueada`, `Turnstile rechazó` y errores `Anthropic respondió`. Muchos bloqueos seguidos = intento de abuso o un dato que falta en `negocio.md`.
3. **Contenido**: abrir el chat en el sitio y hacer tres preguntas reales (precio, horario, algo que no está). Si algo cambió en el negocio, modo **afinar**.
4. **Conversaciones** (si se guardan): revisar el panel con el dueño; las preguntas sin buena respuesta se corrigen en modo afinar.
5. **Base**: si `agente/VERSION` es anterior al último commit de la base, proponer el modo **actualizar**.

## 4. Incidentes

En todos los casos, primero contener y después investigar. Contener rápido: `AGENTE_ACTIVO: "no"` en `wrangler.jsonc` y push con OK (o cambiar la variable en el panel del Worker, sabiendo que el siguiente push la regresa al valor del archivo).

| Incidente | Contener | Resolver |
|---|---|---|
| Llave de Anthropic expuesta (chat, captura, commit, archivo compartido) | Revocar la llave en la consola de Claude de inmediato | Llave nueva en el mismo espacio de trabajo, secreto del Worker y `.dev.vars` (`llave.md`); si estuvo en git, `secretos.mjs` y revisar el historial |
| Gasto anormal | Interruptor apagado o bajar los topes diarios | Revisar registros (§3.2): bots, una IP o un dominio que incrusta el widget; ajustar topes y límite de gasto |
| Respuestas incorrectas u ofensivas | Interruptor apagado si es grave | Reproducir en local, corregir `negocio.md` (modo afinar) o, si es del Worker, proponerlo para la base |
| Alguien suplanta datos del negocio en el chat | Revisar que el filtro de salida esté activo (pruebas de seguridad) | Agregar los datos oficiales que falten a `negocio.md` |
| Chat "no disponible" en producción | — | Revisar registros: falta `ANTHROPIC_API_KEY` o `TURNSTILE_SECRETO`, secreto de prueba fuera de local, llave revocada o límite de gasto agotado |
| Datos personales compartidos por un visitante | — | Si el sitio no guarda conversaciones, explicar que el chat no conserva su historial. Si las guarda, se borran solas a los 30 días (`panel.md`, límites). Si aparecen en registros técnicos, avisar a la base: los registros no deben tener texto libre |
| Alguien ajeno entró al panel | Quitar su correo de la política de Access, o `GUARDAR_CONVERSACIONES: "no"` y push | Revisar en Zero Trust → Registros quién entró; cambiar la política a solo el correo del dueño |

Al cerrar un incidente, anota en `agente/INCIDENTES.md` de PROYECTO qué pasó, qué se cambió y si la llave se rotó.

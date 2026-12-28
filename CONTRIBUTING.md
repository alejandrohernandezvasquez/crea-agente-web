# Cómo contribuir / Contributing

[Español](#español) · [English](#english)

## Español

Gracias por tu interés. Este proyecto lo mantiene una sola persona, así que la respuesta puede tardar.

### Antes de empezar

- **¿Encontraste un error o tienes una idea?** Abre un issue con el formulario que corresponda.
- **¿Es una falla de seguridad?** No abras un issue. Sigue [SECURITY.md](https://github.com/alejandrohernandezvasquez/crea-agente-web/security/policy).
- **¿El cambio es grande?** Coméntalo primero en un issue, para no trabajar en algo que quizá no se acepte.

### Proponer un cambio

1. Haz un fork y crea una rama.
2. Haz el cambio más pequeño que resuelva el problema.
3. Corre las revisiones:

```sh
npm ci
node scripts/revisar-publicable.mjs
node pruebas/secretos.mjs
```

Si cambias `src/` o el widget, corre también estas pruebas en otra terminal, una después de la otra, con `npx wrangler dev` encendido. Las dos primeras tardan unos minutos y gastan unos centavos de tu cuenta de Anthropic. El README explica cómo preparar tu copia local.

```sh
node pruebas/seguridad.mjs
node pruebas/ejecutar.mjs
node pruebas/conversaciones.mjs http://localhost:8787
```

Si cambia el comportamiento del Worker o del widget, actualiza también la skill y `docs/arquitectura.md`.

4. Abre un pull request que explique qué cambia y por qué. La CI debe quedar en verde.

No incluyas llaves, contraseñas, correos personales ni datos de clientes, tampoco en capturas de pantalla.

Tu contribución se publica con la misma licencia del proyecto. Al participar aceptas el [código de conducta](CODE_OF_CONDUCT.md).

## English

Thanks for your interest. One person maintains this project, so replies may take a while.

### Before you start

- **Found a bug or have an idea?** Open an issue with the matching form.
- **Is it a security problem?** Do not open an issue. Follow [SECURITY.md](https://github.com/alejandrohernandezvasquez/crea-agente-web/security/policy).
- **Is it a large change?** Discuss it in an issue first, so you don't work on something that may not be accepted.

### Proposing a change

1. Fork the repository and create a branch.
2. Make the smallest change that solves the problem.
3. Run the checks:

```sh
npm ci
node scripts/revisar-publicable.mjs
node pruebas/secretos.mjs
```

If you change `src/` or the widget, also run these tests in another terminal, one after the other, with `npx wrangler dev` running. The first two take a few minutes and cost a few cents on your Anthropic account. The README explains how to set up your local copy.

```sh
node pruebas/seguridad.mjs
node pruebas/ejecutar.mjs
node pruebas/conversaciones.mjs http://localhost:8787
```

If the behavior of the Worker or the widget changes, also update the skill and `docs/arquitectura.md`.

4. Open a pull request explaining what changes and why. CI must pass.

Do not include keys, passwords, personal email addresses or customer data, including in screenshots.

Your contribution is published under the project's license. By taking part you accept the [code of conduct](CODE_OF_CONDUCT.md).

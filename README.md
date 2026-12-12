# bailapps. — portfolio website

Código de la web BAILAPPS en inglés y español, recuperado del paquete **`BAILAPPS-portfolio-Cloudflare.zip` proporcionado el 11/12/2026**.

## Estado y procedencia

- **Fuente:** ZIP aportado por el propietario; los 17 archivos de `dist/` se conservaron byte a byte, sin rediseñar ni reescribir HTML, CSS, JS, SVG o PDF.
- **Despliegue original verificado:** el 11/12/2026, los 17 archivos del commit `5720771` coincidían por SHA-256 con los recursos servidos en `https://bailapps.abailacmoreno.workers.dev/`.
- **GitHub:** `https://github.com/albertoBailac/bailapps-web`
- **Cloudflare:** Worker existente llamado `bailapps`. **No desplegar ni activar builds automáticos antes de comprobar los ajustes del Worker y preparar una opción de rollback.**

## Contenido

- `/` — portfolio y presentación personal, inglés.
- `/es/` — portfolio en español.
- `/focuslab/` y `/es/focuslab/` — FocusLab y temporizador interactivo.
- `/notes/` y `/es/notas/` — notas de ingeniería.
- `dist/assets/` — CSS, SVG de marca, JS del temporizador y CV en ambos idiomas.

**Nota de privacidad:** los dos PDF del CV están dentro de `dist/assets/cv/`. Si el repositorio es público, también serán accesibles desde GitHub, además de estar publicados como recursos del sitio. Revisa su contenido antes de abrir o publicar el código si deseas limitar datos personales.

## Desarrollo local

Requiere Node.js 20+ para las comprobaciones; la web no necesita framework ni instalación de dependencias.

```bash
npm run check
python3 -m http.server 8080 --directory dist
# visitar http://localhost:8080
```

Para previsualizar tanto el portfolio original como las entradas nuevas, usa el emulador local de Cloudflare Workers:

```bash
npm run dev
```

## Editar contenidos desde el navegador

[Pages CMS](https://app.pagescms.org/) ofrece formularios para añadir proyectos, notas de ingeniería y publicaciones de LinkedIn. En GitHub, autoriza la aplicación para `albertoBailac/bailapps-web` y selecciona la rama que quieras editar. La configuración de los formularios está en `.pages.yml`.

- **Proyectos.** Elige si es un proyecto propio de BAILAPPS o un trabajo para un cliente. Rellena el título y la descripción en español e inglés. El enlace es opcional.
- **Notas de ingeniería.** Escribe el título y el cuerpo en ambos idiomas. Deja una línea en blanco entre párrafos. Al generar la web, la nota aparece en el cuaderno y en el índice de la portada.
- **Publicaciones de LinkedIn.** Enlaza la publicación original y añade su fecha, título y extracto en español e inglés. Si adjuntas una imagen, escribe su descripción en ambos idiomas. Las tarjetas aparecen al final del cuaderno, de la más reciente a la más antigua.

Cada guardado crea un commit en la rama seleccionada. Como el repositorio es público, guarda en Pages CMS solo contenido listo para hacerse público. Para revisar una publicación antes de que llegue a la web, trabaja en una rama editorial y abre un pull request hacia `main`.

Las fichas JSON se guardan en `content/`. Las comprobaciones, la vista previa y el despliegue generan una copia temporal de `dist/` con las fichas añadidas.

## Cloudflare

La configuración `wrangler.jsonc` apunta a los archivos estáticos de `dist/` y utiliza el nombre de Worker `bailapps`.

```bash
npm run deploy
```

**Aviso:** este comando publica sobre el Worker indicado. No lo ejecutes hasta verificar que ese es el Worker correcto y que tienes respaldo de la versión activa.

Para activar la publicación automática, conecta `albertoBailac/bailapps-web` en **Workers & Pages → bailapps → Settings → Builds**. Selecciona `main` como rama de producción, usa Node 24 en el entorno de compilación y configura `npm run deploy` como comando de despliegue. Ese comando genera la copia que se va a publicar y la valida antes de llamar a Wrangler. [Configuración de Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)

## Archivos de proyecto

- `dist/` — sitio **original sin modificaciones**.
- `wrangler.jsonc` — configuración de Worker Static Assets.
- `scripts/site.mjs` y `scripts/validate.mjs` — generación y validación de la vista previa y del sitio que se publicará.
- `.pages.yml` y `content/` — formularios y fichas bilingües de Pages CMS.
- `.github/workflows/validate.yml` — CI de validación (no despliega).
- `AGENTS.md` — pautas para Codex / Claude Code.

## Identidad

Este paquete usa los logos SVG identificados como `Equilibrio v0.2.1` y los colores Ink `#29241F`, Canvas `#EAE5DD`, Clay `#805E45`, Stone `#B8AEA0`. El símbolo todavía está sujeto a aprobación y ajuste óptico. No sustituirlo automáticamente por el monograma de la antigua landing.

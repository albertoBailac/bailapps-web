# bailapps. — portfolio website

Código de la web BAILAPPS en inglés y español, recuperado del paquete **`BAILAPPS-portfolio-Cloudflare.zip` proporcionado el 11/12/2026**.

## Estado y procedencia

- **Fuente:** ZIP aportado por el propietario; los 17 archivos de `dist/` se conservaron byte a byte, sin rediseñar ni reescribir HTML, CSS, JS, SVG o PDF.
- **Despliegue actual:** `https://bailapps.abailacmoreno.workers.dev/` (no se ha verificado aquí que el ZIP coincida byte a byte con lo servido en vivo).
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

Para emular Cloudflare Workers localmente:

```bash
npm run dev
```

## Cloudflare

La configuración `wrangler.jsonc` apunta a los archivos estáticos de `dist/` y utiliza el nombre de Worker `bailapps`.

```bash
npm run deploy
```

**Aviso:** este comando publica sobre el Worker indicado. No lo ejecutes hasta verificar que ese es el Worker correcto y que tienes respaldo de la versión activa.

Para enlazar el repositorio desde Cloudflare, examina el Worker existente en **Workers & Pages → bailapps → Settings → Builds** y conecta la rama `main` cuando el código haya sido revisado. La conexión aún no está activada.

## Archivos de proyecto

- `dist/` — sitio **original sin modificaciones**.
- `wrangler.jsonc` — configuración de Worker Static Assets.
- `scripts/validate.mjs` — validación local de referencias, páginas e IDs.
- `.github/workflows/validate.yml` — CI de validación (no despliega).
- `AGENTS.md` — pautas para Codex / Claude Code.

## Identidad

Este paquete usa los logos SVG identificados como `Equilibrio v0.2.1` y los colores Ink `#29241F`, Canvas `#EAE5DD`, Clay `#805E45`, Stone `#B8AEA0`. El símbolo todavía está sujeto a aprobación y ajuste óptico. No sustituirlo automáticamente por el monograma de la antigua landing.

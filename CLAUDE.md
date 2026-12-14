# CLAUDE.md

Guía para Claude Code en el webdoc **Territorios Vivos · Relatos del Pacífico** (territoriosvivos.com.co). Lee también
`README.md` (cómo correrlo y cómo funciona) y `docs/` (admin, historias, tienda, arquitectura).

## Proyecto

- `C:\dev\webdoc` NO es repositorio: guarda el material de la clienta (`Contenido/`, fotos, videos, PDF). El código está
  en `web/`: React 19, Vite, react-router, three. API en `api/` con Neon y Vercel Blob.
- Proyecto hermano: `C:\dev\webar` (repo `WebApp-Territorios-vivos-AR`, Netlify, `ar.territoriosvivos.com.co`). Desde
  noviembre de 2026 usa las letras, el dorado, los botones, el menú y el ícono de este webdoc: si cambian aquí, conviene
  llevarlos allá (ver su `CLAUDE.md`).
- Todo en español: textos, comentarios, commits, títulos y descripciones de PR.

## Reglas de trabajo

- Cada ronda en su rama desde `main`; se sube y se le da al usuario el enlace del PR
  (`https://github.com/Angeltthx/WebDoc-Territorios-vivos/pull/new/<rama>`) con título y descripción en español. El
  usuario crea el PR y hace el merge (`gh` usa una cuenta sin permisos; `git push` sí funciona).
- **Nunca desplegar a producción ni hacer merge sin que el usuario lo pida.** El despliegue es manual: `vercel --prod`
  desde `web/` (proyecto `web`). El primer intento a veces falla con «Not authorized»; reintentar funciona.
- Para desplegar solo una parte, se arma una rama temporal desde el commit que está en producción y se le aplica
  (cherry-pick) solo lo pedido (así se publicó el ícono el 09/11/2026).
- No borrar despliegues viejos con `vercel rm`: se le da el comando al usuario.
- **Los medios no se versionan** (`public/media/` se genera desde `../Contenido` con los `npm run media:*`). Producción
  solo los tiene si se despliega desde un equipo que los generó.
- No subir `.agents/`, `.claude/`, `.codex/` ni `skills-lock.json`.
- El equipo tiene poca memoria: no dejar el servidor de desarrollo corriendo sin necesidad y apagarlo al terminar.

## Probar sin teléfono

- Desde el lanzamiento (17/11/2026) el sitio no pide clave; solo `/admin` tiene la suya.
- La dirección refleja la página: `/` es la bienvenida y `/N` la página N (por ejemplo, `/18` es el tráiler de la
  estación 4 y `/24` el mapa). `/costa-k7q4x` abre el mapa suelto; `/cuenta-tu-historia` y `/tienda`, sus hojas.
- No hay Playwright ni Puppeteer: las capturas se toman con Chrome sin ventana por CDP con un script propio (Node 22 trae
  `WebSocket`). En Git Bash, `MSYS_NO_PATHCONV=1` para que no convierta las rutas que empiezan por `/`.
- `npm run revisar:movil -- capturar` (con `npm run dev` corriendo) recorre todas las páginas en siete pantallas (de
  320×568 a 1440×900, más una con «reducir movimiento») y guarda capturas y el «plano» de cada una en
  `../capturas-movil/<fecha>`; `npm run revisar:movil -- comparar <antes> <después>` dice qué elementos cambiaron de
  lugar o de estilo. Sirve para ordenar el CSS sin cambiar lo que se ve: se captura `main` (por ejemplo desde un
  `git worktree` en otro puerto) y la rama, y se comparan. `--solo 390x844,/3` limita las pantallas o las páginas.
- La laptop del usuario tiene «reducir movimiento» activado: una regla global acorta todas las animaciones; lo que debe
  moverse igual lleva su excepción en `@media (prefers-reduced-motion: reduce)`.
- Con el zoom del navegador distinto de 100 %, las páginas miden fracciones de píxel: el recorrido usa el alto exacto
  (`pageHeight` en `src/application/journey.ts`), no `clientHeight`, o se asoma una franja de la página anterior.

## Estilos

- `src/ui/styles/global.css` solo importa, en orden, un archivo por pieza (`pagina.css`, `cita.css`, `receta.css`,
  `menu.css`…). Cada uno lleva al final lo suyo para pantallas chicas, con los cortes de siempre (640 px, 900 px,
  acostado y táctil; ver la cabecera de `global.css` y `src/application/screen.ts`). No volver a juntar arreglos de
  celular en un bloque aparte al final: cada regla va con su pieza.
- Plan y hallazgos del refactor para celular: `docs/plan-refactor-movil.md`.

## Piezas que conviene conocer

- **Menú** (`SiteMenu` en `src/ui/components/Chrome.tsx`, contenido en `src/content/site.ts`): una columna con un río
  que pasa por todas las paradas (desde el 12/11/2026 una línea fina con puntos pequeños y partes plegables; el agua,
  las fotos y los números de la primera versión siguen en el componente pero los estilos los esconden). Al escoger
  algo, un hilo dorado viaja hasta esa parada antes de navegar. Al final, «Más del documental»: lo de fuera del recorrido
  (El proyecto, Visita Nuquí, álbum, «Cuenta tu historia», tienda). Eso mismo está también en `MoreButton` (mismo
  archivo), un botón con una claqueta sobre el del sonido que lo despliega en abanico, como el de Acrobat (19/11/2026;
  la clienta pidió dejar las dos cosas).
- **Paso a paso con luz** (`src/ui/components/Coach.tsx`): alumbra partes reales de una vista con una tarjeta al lado.
  Lo usan el mapa (planeta → el Chocó; costa → filtro, pueblos, herramientas, «Ver el planeta») y «Cuenta tu historia».
  Se ve una vez por navegador (`mapa-tutorial-planeta`, `mapa-tutorial-costa`, `historia-recorrido-visto`).
- **Hojas** (`src/ui/components/Sheet.tsx`): la tienda y «Cuenta tu historia». Abiertas por su dirección, «Volver al
  recorrido» regresa a la página de donde se vino; abiertas desde el mapa, «Volver al mapa».
- **Tráileres con sinopsis** (`FramedVideo` en `Sections.tsx`, `Synopsis` en `InfoDialog.tsx`): en pantallas anchas el
  video grande a la izquierda y la sinopsis en una columna al lado; apilado en las angostas. Un video de YouTube puede
  llevar su `poster` (el tráiler de Panguí usa la miniatura de YouTube).
- **Ícono**: `public/favicon.ico`, `icon-192/512.png` y `apple-touch-icon.png`, hechos con el logo de
  `../Contenido/Icono` sobre un cuadro claro. webar usa el mismo.

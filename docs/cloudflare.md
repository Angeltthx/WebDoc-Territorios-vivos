# El sitio en Cloudflare

Desde el 28 de diciembre de 2026 el sitio vive en Cloudflare Workers: el plan gratis de Vercel lo bloqueó por el tráfico de
los videos. `territoriosvivos.com.co` y `www` apuntan al Worker (`routes` en `wrangler.jsonc`) y el DNS se maneja en
Cloudflare; el dominio está comprado en GoDaddy. `ar` sigue en Netlify, con un registro CNAME sin proxy.

| Qué | Dónde |
|-----|-------|
| Páginas, código e imágenes | Archivos fijos del Worker `territorios-vivos` (`dist/`) |
| API (`api/`) | El mismo Worker (`cloudflare/worker.ts` reparte cada dirección a su función) |
| Videos y audios de `public/media` | R2, `territorios-vivos-medios`, directo desde `videos.territoriosvivos.com.co` (ver `src/content/medios.ts`); `/media/…` sigue sirviendo por el Worker, de respaldo |
| Archivos de historias y fotos de la tienda | R2, `territorios-vivos-archivos`: privado, solo con enlace firmado |
| Base de datos | Neon, la misma. Se creó desde Vercel: **no borrar el proyecto `web` ni la integración de Neon** sin moverla antes |

`public/.assetsignore` deja los videos y audios fuera de los archivos fijos; su lista es la misma de `PESADO` en
`cloudflare/worker.ts`. `public/_headers` y `public/_redirects` hacen lo que antes hacía `vercel.json`.

## Claves

Van como secretos (`npx wrangler secret put NOMBRE`), nunca en el código: `DATABASE_URL`, `ADMIN_PASSWORD`,
`ADMIN_SESSION_SECRET`, `ADMIN_TOKEN`, `WOMPI_PUBLIC_KEY`, `WOMPI_INTEGRITY_SECRET`, `WOMPI_EVENTS_SECRET` (y, si se
quieren cambiar, `ADMIN_USER`, `HASH_SALT` y `TIENDA_URL`). En local, las mismas en `.dev.vars`.

## Probar y publicar

- `npm run dev:api` compila y abre todo junto en http://localhost:3000. Ojo: usa la base que diga `.dev.vars`.
- `npm run publicar` compila y publica. Solo desde un equipo con los medios generados y cuando el usuario lo pida.
- Un video o audio nuevo hay que subirlo además a R2, con la misma ruta que tiene dentro de `public/media`.

## Límites del plan gratis

100.000 llamadas al servidor al día (API y direcciones del recorrido; las imágenes y el código no cuentan, ni los videos y
audios, que salen directo de R2). En R2: 10 GB y 10 millones de lecturas al mes; no cobra descargas, y lo que pase de ahí se
cobra a la tarjeta de la cuenta.

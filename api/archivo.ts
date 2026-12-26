// /api/archivo?ruta=…&vence=…&firma=… — un archivo del almacén privado (historias y fotos de la tienda), solo con un
// enlace firmado por el servidor (ver `enlace` en _lib/archivos.ts).

import { env } from 'cloudflare:workers';
import { enlaceValido, entregar } from './_lib/archivos.js';

export function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const ruta = q.get('ruta') ?? '';
  if (!enlaceValido(ruta, q.get('vence') ?? '', q.get('firma') ?? '')) return new Response('El enlace venció.', { status: 403 });
  return entregar(env.ARCHIVOS, ruta, request, {
    'cache-control': 'private, max-age=3600',
    // Lo subió otra persona: si alguien lo abre solo, el navegador no le deja correr código en nuestro sitio.
    'content-security-policy': "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox",
  });
}

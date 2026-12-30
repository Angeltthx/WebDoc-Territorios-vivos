// El servidor en Cloudflare Workers: reparte cada petición a su función de api/ y entrega los videos y audios desde R2.
// Las páginas, el código y las imágenes son archivos fijos y no pasan por aquí (ver wrangler.jsonc).

import { env } from 'cloudflare:workers';
import * as adminHistorias from '../api/admin/historias.js';
import * as adminPedidos from '../api/admin/pedidos.js';
import * as adminProductos from '../api/admin/productos.js';
import * as adminResumen from '../api/admin/resumen.js';
import * as adminSesion from '../api/admin/sesion.js';
import * as adminSubir from '../api/admin/subir.js';
import * as archivo from '../api/archivo.js';
import * as historias from '../api/historias/index.js';
import * as historiasSubir from '../api/historias/subir.js';
import * as tiendaPedidos from '../api/tienda/pedidos.js';
import * as tiendaProductos from '../api/tienda/productos.js';
import * as tiendaWompi from '../api/tienda/wompi.js';
import * as visita from '../api/visita.js';
import { json } from '../api/_lib/util.js';
import { entregar } from '../api/_lib/archivos.js';

type Ruta = Partial<Record<string, (request: Request) => Response | Promise<Response>>>;

const RUTAS: Record<string, Ruta> = {
  '/api/admin/historias': adminHistorias,
  '/api/admin/pedidos': adminPedidos,
  '/api/admin/productos': adminProductos,
  '/api/admin/resumen': adminResumen,
  '/api/admin/sesion': adminSesion,
  '/api/admin/subir': adminSubir,
  '/api/archivo': archivo,
  '/api/historias': historias,
  '/api/historias/subir': historiasSubir,
  '/api/tienda/pedidos': tiendaPedidos,
  '/api/tienda/productos': tiendaProductos,
  '/api/tienda/wompi': tiendaWompi,
  '/api/visita': visita,
};

/** Lo pesado de /media, que vive en R2 (lo mismo que deja fuera public/.assetsignore). */
const PESADO = /\.(mp4|ts|m3u8|mp3|m4a)$/i;
const UN_ANO = 'public, max-age=31536000, immutable';

interface Contexto { waitUntil(p: Promise<unknown>): void }

async function api(request: Request, path: string, ctx: Contexto) {
  const ruta = Object.hasOwn(RUTAS, path) ? RUTAS[path] : undefined;
  if (!ruta) return json({ error: 'No existe.' }, 404);
  const funcion = ruta[request.method === 'HEAD' ? 'GET' : request.method];
  if (!funcion) return json({ error: 'Método no permitido.' }, 405);

  // Las historias del mapa se guardan unos minutos en Cloudflare (lo dice su s-maxage): no se consulta la base cada vez.
  if (path === '/api/historias' && request.method === 'GET') {
    const cache = (caches as unknown as { default: Cache }).default;
    const clave = new URL(path, request.url).href;
    const guardada = await cache.match(clave);
    if (guardada) return guardada;
    const res = await funcion(request);
    if (res.ok) ctx.waitUntil(cache.put(clave, res.clone()));
    return res;
  }
  return funcion(request);
}

export default {
  async fetch(request: Request, _env: unknown, ctx: Contexto) {
    const url = new URL(request.url);
    const path = url.pathname.length > 1 ? url.pathname.replace(/\/$/, '') : url.pathname;
    if (path.startsWith('/api/')) {
      try {
        return await api(request, path, ctx);
      } catch (e) {
        console.error(path, e);
        return json({ error: 'Algo falló en el servidor. Intenta de nuevo.' }, 500);
      }
    }
    if (path.startsWith('/media/') && PESADO.test(path)) {
      return entregar(env.MEDIOS, decodeURIComponent(path.slice('/media/'.length)), request, { 'cache-control': UN_ANO });
    }
    // Un archivo que no existe es un 404 (si se respondiera la página, el navegador la guardaría con ese nombre).
    if (/\.[^/]+$/.test(path) || path.startsWith('/media/') || path.startsWith('/assets/')) return new Response('No existe.', { status: 404 });
    // Cualquier otra dirección es del recorrido: abre la misma página.
    return (await env.ASSETS.fetch(new URL('/', url).href)) as unknown as Response;
  },
};

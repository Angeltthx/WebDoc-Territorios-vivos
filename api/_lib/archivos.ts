// Los archivos en Cloudflare R2: guardar lo que llega, entregarlo (completo o por partes, como lo piden los videos) y
// los enlaces firmados del almacén privado.

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { env } from 'cloudflare:workers';
import type { R2Bucket } from '@cloudflare/workers-types';
import { json } from './util.js';

const TIPOS: Record<string, string> = {
  mp4: 'video/mp4', ts: 'video/mp2t', m3u8: 'application/vnd.apple.mpegurl', mp3: 'audio/mpeg', m4a: 'audio/mp4',
};

/** Entrega un archivo de R2; entiende los pedidos por partes (Range) y «¿cambió?» (If-None-Match). */
export async function entregar(bucket: R2Bucket, key: string, request: Request, extra: Record<string, string>) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 });
  const info = await bucket.head(key);
  if (!info) return new Response('No existe.', { status: 404 });
  const headers = new Headers({
    'accept-ranges': 'bytes',
    'content-type': TIPOS[key.split('.').pop()?.toLowerCase() ?? ''] ?? info.httpMetadata?.contentType ?? 'application/octet-stream',
    etag: info.httpEtag,
    'x-content-type-options': 'nosniff',
    ...extra,
  });
  if (request.headers.get('if-none-match') === info.httpEtag) return new Response(null, { status: 304, headers });

  let start = 0;
  let end = info.size - 1;
  let status = 200;
  const m = request.headers.get('range')?.match(/^bytes=(\d*)-(\d*)$/);
  if (m && (m[1] || m[2])) {
    if (m[1]) {
      start = Number(m[1]);
      if (m[2]) end = Math.min(end, Number(m[2]));
    } else {
      start = Math.max(0, info.size - Number(m[2])); // «los últimos N»
    }
    if (start > end) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${info.size}` } });
    status = 206;
    headers.set('content-range', `bytes ${start}-${end}/${info.size}`);
  }
  headers.set('content-length', String(end - start + 1));
  if (request.method === 'HEAD' || !info.size) return new Response(null, { status, headers });
  const obj = await bucket.get(key, { range: { offset: start, length: end - start + 1 } });
  if (!obj) return new Response('No existe.', { status: 404 });
  return new Response(obj.body as unknown as ReadableStream, { status, headers });
}

/** Un error que se le puede mostrar a la persona. */
export class ErrorSubida extends Error {}

/**
 * Guarda en el almacén privado el archivo que viene en el cuerpo de la petición (?ruta=carpeta/…/nombre.ext).
 * `permiso` corre después de revisar el archivo y antes de guardarlo.
 */
export async function guardar(request: Request, carpeta: string, tipos: string[], maxMb: number, permiso?: () => Promise<void>) {
  try {
    const ruta = new URL(request.url).searchParams.get('ruta') ?? '';
    if (!ruta.startsWith(`${carpeta}/`) || ruta.length > 250 || ruta.includes('..') || !/^[\w./-]+$/.test(ruta)) throw new ErrorSubida('Ruta no válida.');
    const tipo = (request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
    // Nada de SVG: puede traer código escondido.
    if (!tipos.some((t) => tipo.startsWith(t)) || tipo.includes('svg')) throw new ErrorSubida('Ese tipo de archivo no se puede subir.');
    const bytes = Number(request.headers.get('content-length'));
    if (!bytes || !request.body) throw new ErrorSubida('El archivo está vacío.');
    if (bytes > maxMb * 1024 * 1024) throw new ErrorSubida(`El archivo pesa más de ${maxMb} MB.`);
    await permiso?.();
    // Un sufijo al azar: nadie puede adivinar la ruta ni pisar el archivo de otra persona.
    const pathname = ruta.replace(/(\.\w+)?$/, (ext) => `-${randomBytes(12).toString('hex')}${ext}`);
    await env.ARCHIVOS.put(pathname, request.body as never, { httpMetadata: { contentType: tipo } });
    return json({ pathname });
  } catch (e) {
    if (e instanceof ErrorSubida) return json({ error: e.message }, 400);
    console.error('subida', e);
    return json({ error: 'No se pudo subir.' }, 500);
  }
}

export const borrar = (pathnames: string[]) => env.ARCHIVOS.delete(pathnames);

// ── Enlaces firmados ──
const HORA = 3600 * 1000;
const HORAS = 6;
const firma = (pathname: string, vence: string) => {
  const secreto = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_TOKEN;
  if (!secreto) throw new Error('Falta ADMIN_SESSION_SECRET.');
  return createHmac('sha256', secreto).update(`archivo|${vence}|${pathname}`).digest('base64url');
};

/** Enlace para ver un archivo privado; vence en unas horas (en punto, para que el navegador lo pueda reutilizar). */
export function enlace(pathname: string) {
  const vence = String((Math.ceil(Date.now() / HORA) + HORAS) * HORA);
  return `/api/archivo?${new URLSearchParams({ ruta: pathname, vence, firma: firma(pathname, vence) })}`;
}

export function enlaceValido(pathname: string, vence: string, recibida: string) {
  if (!(Number(vence) > Date.now())) return false;
  const a = Buffer.from(firma(pathname, vence));
  const b = Buffer.from(recibida);
  return a.length === b.length && timingSafeEqual(a, b);
}

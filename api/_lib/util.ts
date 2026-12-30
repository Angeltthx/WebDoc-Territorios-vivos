// Utilidades de las funciones de la API: respuestas JSON, la huella anónima de quien envía y los enlaces firmados a
// los archivos privados.

import { createHash } from 'node:crypto';
import { enlace } from './archivos.js';
import type { Archivo } from './db.js';

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });

/** La IP de quien pide: la pone Cloudflare y nadie la puede falsear (`x-forwarded-for`, sí). */
export const ipDe = (request: Request) => request.headers.get('cf-connecting-ip') ?? 'local';

/**
 * Huella de quien envía, para limitar envíos seguidos: la IP mezclada con una sal secreta (no se guarda la IP, y la
 * huella no sirve para saber cuál era).
 */
export function ipHash(request: Request) {
  return createHash('sha256').update(`${process.env.HASH_SALT ?? process.env.ADMIN_TOKEN ?? ''}|${ipDe(request)}`).digest('hex').slice(0, 32);
}

/** Los archivos de una historia o de un producto, cada uno con su enlace firmado (vence en unas horas). */
export const signed = (archivos: Archivo[]) => archivos.map((a) => ({ ...a, url: enlace(a.pathname) }));

/** Texto limpio: sin espacios de más ni caracteres de control, y con un tope. */
export const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim().slice(0, max) : '';

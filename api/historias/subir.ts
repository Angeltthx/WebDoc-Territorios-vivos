// /api/historias/subir?ruta=historias/… — guarda en el almacén privado un archivo de una historia (voz, foto o video; va
// en el cuerpo). Se revisa qué es, cuánto pesa y quién lo manda; el archivo pasa de largo a R2, sin cargarse en memoria.

import { ErrorSubida, guardar } from '../_lib/archivos.js';
import { sql } from '../_lib/db.js';
import { ipHash } from '../_lib/util.js';

const MAX_MB = 50;
/** Archivos por persona (huella de IP) en una hora: una historia lleva hasta 8. */
const POR_HORA = 24;
/** Fotos, audios y videos de cualquier formato (los del celular varían: HEIC, 3GP, M4A…). */
const TIPOS = ['image/', 'audio/', 'video/'];

export async function POST(request: Request) {
  return guardar(request, 'historias', TIPOS, MAX_MB, async () => {
    const huella = ipHash(request);
    const db = sql();
    const [{ n }] = (await db`select count(*)::int as n from subidas where ip_hash = ${huella} and creada > now() - interval '1 hour'`) as { n: number }[];
    if (n >= POR_HORA) throw new ErrorSubida('Demasiados archivos seguidos. Intenta en un rato.');
    await db`insert into subidas (ip_hash) values (${huella})`;
  });
}

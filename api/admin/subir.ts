// /api/admin/subir?ruta=productos/… — el panel sube una foto de producto al almacén (el archivo va en el cuerpo).
// Solo con la sesión del equipo; solo imágenes, hasta 15 MB.

import { isAdmin, noSession } from '../_lib/admin.js';
import { guardar } from '../_lib/archivos.js';

const MAX_MB = 15;

export async function POST(request: Request) {
  if (!isAdmin(request)) return noSession();
  return guardar(request, 'productos', ['image/'], MAX_MB);
}

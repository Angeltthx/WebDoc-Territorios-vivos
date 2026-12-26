// Visitas: un contador propio en la base (/api/visita) con las visitas por día y las páginas vistas, para el resumen del
// panel. No usa cookies ni guarda datos personales, y el panel del equipo (/admin) no se cuenta. (El detalle de países y
// dispositivos se activa en el tablero de Cloudflare → Web Analytics; no necesita código aquí.)
// Una página cuenta si la persona se queda en ella al menos STAY_MS (las que se pasan de largo, no).

import { appPath } from './base';

const STAY_MS = 1500;
const skip = (path: string) => path.startsWith('/admin');

/** Suma al contador propio (sin esperar respuesta; si falla, no pasa nada). */
function countOwn(path: string) {
  try {
    const body = new Blob([JSON.stringify({ ruta: path })], { type: 'application/json' });
    if (!navigator.sendBeacon?.('/api/visita', body)) void fetch('/api/visita', { method: 'POST', body, keepalive: true }).catch(() => {});
  } catch {
    // Sin conexión o sin servidor (p. ej. con `vite` solo): no se cuenta.
  }
}

let timer = 0;
/** Cuenta una página vista. `at`: la dirección real, si se cuenta con otro nombre (las vueltas de un pedido). */
export function countPage(path: string, { at = path } = {}) {
  if (skip(path)) return;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    if (appPath(location.pathname) !== at) return;
    countOwn(path);
  }, STAY_MS);
}

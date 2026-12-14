// Los cortes de pantalla del sitio, en un solo lugar. Son los mismos que usan los estilos (ver el comienzo de
// src/ui/styles/global.css): si uno cambia allá, se cambia aquí.

/** Celular de pie (hasta 640 px de ancho). */
export const PHONE = '(max-width: 640px)';
/** Tableta y celular (hasta 900 px de ancho). */
export const TABLET = '(max-width: 900px)';
/** Celular acostado: poca altura. */
export const PHONE_LANDSCAPE = '(max-height: 500px) and (orientation: landscape)';
/** Pantalla táctil sin mouse (celular, tableta). */
export const TOUCH = '(hover: none) and (pointer: coarse)';
/** Se apunta con el dedo, aunque haya también mouse o lápiz. */
export const COARSE = '(pointer: coarse)';

/**
 * Si la pantalla cumple la condición en este momento. Se pregunta una vez: sirve para decisiones que no deben cambiar
 * a mitad de la visita (qué calidad de video bajar, si el navegador ajusta las páginas solo). Lo que se ve distinto al
 * girar el teléfono va en los estilos.
 */
export const matches = (query: string) => typeof window !== 'undefined' && window.matchMedia(query).matches;

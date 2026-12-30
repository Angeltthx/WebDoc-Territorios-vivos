// Créditos de los mapas y de los sonidos (30/12/2026). Los de los mapas son obligatorios: OpenStreetMap (ODbL), y
// geoBoundaries, el DANE y GeoNames (CC BY 4.0) piden que se les nombre a la vista, con enlace a la licencia. El relieve
// (SRTM), Natural Earth y los sonidos no lo exigen: se nombran por cortesía.
// Los límites salen de geoBoundaries 9469f09 (scripts/map-locator.mjs y map-world.mjs): según sus metadatos, los
// departamentos vienen de OpenStreetMap y los municipios, del DANE.

export interface Credit {
  /** Qué parte del mapa (o qué sonido) es. */
  what: string;
  who: { name: string; href?: string }[];
  license?: { name: string; href: string };
}

const ODBL = { name: 'ODbL', href: 'https://opendatacommons.org/licenses/odbl/' };
const CC_BY = { name: 'CC BY 4.0', href: 'https://creativecommons.org/licenses/by/4.0/deed.es' };

const OSM = { name: '© colaboradores de OpenStreetMap', href: 'https://www.openstreetmap.org/copyright' };
const GEOBOUNDARIES = { name: 'geoBoundaries', href: 'https://www.geoboundaries.org/' };

export const MAP_CREDITS: Credit[] = [
  { what: 'Departamentos y lugares', who: [OSM, GEOBOUNDARIES], license: ODBL },
  { what: 'Municipios', who: [{ name: 'DANE', href: 'https://geoportal.dane.gov.co/' }, GEOBOUNDARIES], license: CC_BY },
  { what: 'Pueblos', who: [{ name: 'GeoNames', href: 'https://www.geonames.org/' }], license: CC_BY },
  { what: 'Relieve', who: [{ name: 'SRTM, NASA/USGS' }] },
  { what: 'Países', who: [{ name: 'Natural Earth', href: 'https://www.naturalearthdata.com/' }] },
];

export const SOUND_CREDITS: Credit[] = [
  { what: 'Selva y ranas', who: [{ name: 'Pierre Sibanarco y Joseph Sardin (BigSoundBank)', href: 'https://bigsoundbank.com/' }] },
  { what: 'Olas', who: [{ name: 'DRAGON-STUDIO, solarmusic y MesacBertrand (Pixabay)', href: 'https://pixabay.com/' }] },
];

/** Se adaptaron (se simplificaron y se redibujaron): las licencias CC BY piden decirlo. */
export const MAP_CREDITS_NOTE = 'Los datos se simplificaron y se redibujaron para este mapa.';

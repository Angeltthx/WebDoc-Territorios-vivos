// Catálogo del webdoc "Relatos del Pacífico".
// Textos tomados de los wireframes v3 (10/09/2026). Lo que falta se marca como pendiente;
// no se inventan recetas, créditos ni guiones.

import { medio } from './medios';
import type { Photo, Station, Transition } from '../domain/types';
import galleries from './galleries.json';

const p = (id: string, alt: string, extra: Partial<Photo> = {}): Photo => ({ id, alt, ...extra });

// Galerías: la selección del cliente por estación (30/09/2026), en src/content/galleries.json,
// generado por `npm run media` desde ../Contenido/Galerias/estacion-N.
// Las fotos ya descritas conservan su texto; las demás llevan uno genérico hasta el inventario editorial.
const DESCRIBED: Record<string, Pick<Photo, 'alt' | 'caption'>> = {
  '6i3a3478': { alt: 'Orfelina Marmolejo abraza a una niña', caption: 'Orfelina Marmolejo' },
  '6i3a3497-mejorado-nr': { alt: 'El grupo de danza reunido', caption: 'El grupo de danza' },
  '6i3a3560': { alt: 'Una bailarina de amarillo sonríe', caption: 'Danza' },
  '6i3a3563': { alt: 'Bailarinas con flores rojas en el cabello', caption: 'Flores rojas' },
  '6i3a3782': { alt: 'Retrato de Lizandro Dumasa', caption: 'Lizandro Dumasa' },
  '6i3a3790': { alt: 'Un hombre y un niño pilan en un mortero de madera', caption: 'Pilar en familia' },
  '6i3a3815': { alt: 'Una mujer siembra en una huerta elevada de madera', caption: 'La huerta sobre el río' },
  '6i3a3993-mejorado-nr': { alt: 'Una mujer embera junto a racimos de plátano', caption: 'Plátano y fuego' },
  '6i3a4017': { alt: 'Una mujer prepara alimentos junto al fogón', caption: 'El fogón' },
  '6i3a4281': { alt: 'Una mujer toca las ramas del manglar', caption: 'El manglar' },
  '6i3a4376': { alt: 'Una cocinera en la playa', caption: 'Cocina de playa' },
  '6i3a4466': { alt: 'El mar abierto con una lancha a lo lejos', caption: 'Mar abierto' },
  '6i3a4535': { alt: 'Un pescador rema una canoa frente a una isla', caption: 'Nuquí' },
  '6i3a5048': { alt: 'Un hombre sonríe con un racimo al hombro', caption: 'Cosecha' },
  '6i3a5069': { alt: 'El manglar reflejado en el agua, con garzas', caption: 'Garzas en el manglar' },
  '6i3a5166': { alt: 'Dos mujeres preparan viche en una olla', caption: 'Viche curao' },
  '6i3a5513': { alt: 'Una mujer frente al mar al atardecer', caption: 'Atardecer' },
  '6i3a5623': { alt: 'Retrato de una mujer con turbante frente al mar', caption: 'Frente al mar' },
  '6i3a5631': { alt: 'Un niño abraza a su perro en la playa', caption: 'La playa' },
  '6i3a5673': { alt: 'Harold Vergara junto a las canoas', caption: 'Harold Vergara' },
  '6i3a5677': { alt: 'Harold Vergara sentado sobre una canoa azul', caption: 'Harold Vergara' },
  'dji-0181': { alt: 'Comunidad embera entre la selva, vista desde el aire', caption: 'Chorí desde el aire' },
  'dji-0498': { alt: 'El río Atrato bajo un cielo de nubes', caption: 'El río grande' },
  'dji-0504': { alt: 'El malecón de Quibdó sobre el Atrato', caption: 'Quibdó' },
  'humpback-whale-s-tail-peeking-out-of-the-sea-in-summer': { alt: 'La cola de una ballena jorobada sobre el mar', caption: 'Ballena jorobada' },
  'ovidio-hinestroza-choncai-la-marea': { alt: 'Ovidio Hinestroza en su tienda de frutas', caption: 'Ovidio Hinestroza · Choncai La Marea' },
};

const PLACES: Record<string, string> = {
  'estacion-1': 'Chorí', 'estacion-2': 'Atrato', 'estacion-3': 'Nuquí', 'estacion-4': 'Panguí',
};

// Descripción de cada fotografía, escrita por el cliente, en el orden de la galería: la estación 1 el 09/11/2026 y las
// estaciones 2, 3 y 4 el 15/11/2026.
const CAPTIONS: Partial<Record<keyof typeof galleries, string[]>> = {
  'estacion-1': [
    'Garza blanca a orillas del río Chorí.',
    'Indígena Emberá en el tambo.',
    'Lizandro Dumasa.',
    'Vivienda Emberá.',
    'Indígenas jóvenes pilando el arroz que cultivan allí.',
    'Calle de tierra y casas de la comunidad Emberá.',
    'Niña Emberá en casa Emberá.',
    'Calles y casas del pueblo Emberá.',
    'Indígena Emberá con mazo en el pilón.',
    'Indígena Emberá sembrando cebolla en huerta casera.',
    'Indígena Emberá sembrando cebolla en microhuerta.',
    'Niña indígena Emberá en casa.',
    'Niños de la comunidad Emberá.',
    'Niños hermanos de la comunidad Emberá.',
    'Indígena Emberá haciendo artesanías. Bisutería en chaquiras.',
    'Jóvenes Emberá después de jugar un partido de fútbol.',
    'Jóvenes Emberá sonriendo después de jugar un partido de fútbol.',
    'Familias Emberá.',
    'Indígenas Emberá pintando su cuerpo con pintura de jagua (Genipa americana) o kipará.',
    'Las mujeres plasman en la piel (tanto propia como en la de los hombres) intrincados diseños geométricos temporales.',
    'Estas figuras representan ciclos vitales, estados de ánimo, protección contra malas energías o conexión con la naturaleza.',
    'Casa tradicional Emberá, conocida como tambo.',
    'Padre e hijo Emberá caminando en la etnoaldea.',
    'Indígena haciendo hoguera para la preparación de alimentos.',
    'Indígena rallando plátano para su receta.',
    'Danza tradicional Emberá en tambo ceremonial.',
    'Músicos Emberá tocando para la danza tradicional.',
    'Músicos con instrumentos de material reutilizable.',
    'Músico y mujeres Emberá bailando en tambo.',
    'Músicos con tambora y niños Emberá apreciando el baile.',
    'Flauta y mujeres Emberá danzando.',
    'Mujeres Emberá bailando y la comunidad apreciando.',
    'Mujeres de la comunidad Emberá con atuendo de danza.',
    'Río Chorí desde lo alto, comunidad Boca de Jagua.',
    'Vegetación y entorno de la comunidad Boca de Jagua.',
  ],
  'estacion-2': [
    'Pasajeros embarcando en las lanchas del río Atrato.',
    'Lancha llevando pasajeros en el río Atrato.',
    'Harold Vergara, maestro del Bunde.',
    'Harold Vergara, a orillas del río Atrato.',
    'Lanchas a orillas del río Atrato.',
    'Lanchas listas para transportar pasajeros y alimentos.',
    'El río Atrato como sujeto de derechos.',
    'Vista aérea de una parte de Quibdó y del río Atrato.',
  ],
  'estacion-3': [
    'Orfelina junto a su hija.',
    'Orfelina abrazando a su hija.',
    'Orfelina Marmolejo.',
    'Retrato de Orfelina en su fundación.',
    'Niños bailando con sus vestidos típicos.',
    'Niñas bailando bajo la lluvia.',
    'Niñas de la Fundación sonrientes bailando.',
    'Niño y niñas bailando con sus trajes típicos.',
    'Niño y niñas bailando bajo la lluvia de Nuquí.',
    'Jóvenes de la fundación bailando bajo la lluvia.',
    'Niño y niña bailando danza tradicional.',
    'Calles de Nuquí, Chocó.',
    'Compañía de Danza Serranías del Porvenir.',
  ],
  'estacion-4': [
    'Ruth “Chachita” Martínez.',
    'Chachita en los manglares.',
    'Chachita limpiando los manglares de Panguí.',
    'Chachita entre los manglares de Panguí.',
    'Perrita en la playa de Panguí.',
    'Chachita preparando comida tradicional del Chocó.',
    'Chachita con ingredientes típicos de la región.',
    'Ubaldino pescando en mar abierto.',
    'Ubaldino pescando en el amanecer.',
    'Ubaldino intentando pescar con un anzuelo.',
    'Ubaldino, pescador artesanal de Panguí, Chocó.',
    'Ubaldino sonriendo y remando en su bote.',
    'Ubaldino sonriendo.',
    'Ubaldino en el mar, remando.',
    'Pescador artesanal de Panguí, Chocó.',
    'Ubaldino con carnada fresca para lanzar al mar.',
    'Pescador sonriente mostrando el pescado que acaba de capturar.',
    'Ubaldino contento con el pescado que acaba de pescar.',
    'Ubaldino caminando en la playa de Panguí.',
    'Ubaldino arrastrando bote para ir a pescar.',
    'Ubaldino en playa de Panguí.',
    'Retrato de Ubaldino.',
    'Garzas en el mar.',
    'La señora Evarista y la señora Santa Isabel haciendo el Viche.',
    'Chachita junto a las personas de la comunidad de Panguí.',
    'Detrás de cámaras en la Posada Ecoturística de Chachita.',
    'Chachita con plantas medicinales.',
    'Chachita frente a la Posada.',
    'Chachita en el mar de Panguí.',
    'Chachita cantando en el mar.',
    'Chachita viendo el atardecer de Panguí.',
    'Chachita sonriendo frente al atardecer de Panguí.',
    'Chachita cantando en el mar.',
    'Chachita en el mar de Panguí, al fondo el atardecer.',
    'Playa de Panguí.',
    'Chachita en la playa sonriendo.',
    'Atardecer en Panguí.',
    'El nieto de Chachita en la playa junto a su perrita.',
    'Vista aérea de Panguí.',
    'Ovidio Hinestroza en su tienda de frutas.',
  ],
};

const gallery = (key: keyof typeof galleries): Photo[] =>
  galleries[key].map((id, i) => {
    const text = CAPTIONS[key]?.[i];
    if (text) return { id, alt: text, caption: text };
    const d = DESCRIBED[id.replace(/-\d{1,2}$/, '')];
    const drone = id.startsWith('dji-');
    return { id, alt: d?.alt ?? `${PLACES[key]} · fotografía ${i + 1}${drone ? ', vista desde el aire' : ''}`, caption: d?.caption };
  });

export const stations: Station[] = [
  {
    id: 'chori',
    number: 1,
    name: 'El latido',
    place: 'Chorí',
    accent: '#7fb77e',
    where: { lat: 5.8405, lon: -77.2303 }, // el río Chorí, en Nuquí (OpenStreetMap)
    illustration: 'bosque-circulo',
    background: p('dji-0181-2', 'Comunidad embera entre la selva, vista desde el aire'),
    quote: {
      text: 'Embera dóbida significa gente de río, gente que vive a la orilla del río',
      author: 'Lizandro Dumasa',
      portrait: p('6i3a3782', 'Retrato de Lizandro Dumasa', { focus: '62% 35%' }),
    },
    tips: ['Más que conocer un destino, descubre las historias que lo hacen único.'],
    howTo: { image: 'estacion-1', place: 'Kipará Té' },
    sections: [
      { kind: 'pensamiento', label: 'Pensamiento' },
      { kind: 'historia', label: 'Tráiler historia' },
      { kind: 'galeria', label: 'Galería' },
      { kind: 'receta', label: 'Receta' },
    ],
    video: {
      title: 'El latido',
      duration: '08:24',
      poster: p('6i3a3790-1', 'Un hombre y un niño pilan en un mortero de madera'),
    },
    gallery: {
      intro: 'La comunidad embera dóbida',
      background: p('dji-0181-2', 'Comunidad embera entre la selva, vista desde el aire'),
      photos: gallery('estacion-1'),
    },
    // «Receta para la ciudad», del PDF del cliente (Contenido/Receta, 27/10/2026), con sus fotos en el mismo orden.
    recipe: {
      eyebrow: 'Gastronomía embera',
      title: 'Receta para la ciudad',
      intro: 'Hay un ritual que no cambia, sin importar si el suelo que pisas es de tierra húmeda o de asfalto gris.',
      hero: p('receta-20', 'Pescado asado sobre una arepa de plátano, servido en un plato', { focus: '50% 55%' }),
      steps: [
        {
          text: 'En la selva, bajas el plátano con tus manos desde lo alto del árbol; en la ciudad, lo eliges con el mismo cuidado en los estantes del supermercado, buscando el verde más puro.',
          photos: [p('receta-1', 'Un hombre carga racimos de plátano verde'), p('receta-2', 'Un racimo de plátano al hombro, bajo el techo de madera')],
        },
        {
          text: 'Al llegar a la cocina, el gesto es idéntico: rallas la pulpa, dejas que el agua y la sal la conviertan en una masa rústica, amasas hasta que quede uniforme.',
          photos: [
            p('receta-3', 'Manos lavan plátanos pelados en una olla'),
            p('receta-4', 'Manos pelan un plátano verde con un cuchillo'),
            p('receta-5', 'La masa de plátano rallado en una olla'),
            p('receta-7', 'Manos amasan el plátano rallado en una olla'),
          ],
        },
        {
          text: 'Cuando lo pones en la sartén caliente de tu estufa moderna, el sonido del aceite friendo es el mismo eco de las fogatas de la selva. Estás pendiente de que no se queme, guiado por la intuición, el aroma y el color dorado, no por el temporizador del reloj.',
          photos: [p('receta-8', 'La cocina al aire libre, con la sartén sobre el fogón'), p('receta-9', 'La masa de plátano en la sartén sobre las brasas')],
        },
        {
          text: 'El pez, que antes atrapabas en el río cristalino tras horas de silencio, hoy lo traes envuelto desde el mercado local. Lo limpias bajo el grifo, recordando el cauce de la corriente. Ya no tienes una rama recién cortada, pero ensartas el pescado con firmeza en un pincho de metal, cruzándolo de lado a lado.',
          photos: [p('receta-11', 'Una mano tapa la sartén sobre el fogón'), p('receta-12', 'Un pescado ensartado en una vara')],
        },
        {
          text: 'Lo llevas a la parrilla del balcón o al asador de la cocina. No hay piedras alrededor del fuego, pero el calor sigue transformando la carne, y tú giras la vara con la misma paciencia ancestral, esperando que el calor lo dore por ambos lados antes de echarle la sal al gusto.',
          photos: [p('receta-13', 'El pescado se asa junto a las brasas'), p('receta-14', 'La arepa de plátano se dora en la sartén')],
        },
        {
          text: 'Al final, sirves la comida en platos de cerámica en lugar de hojas de árbol de plátano, pero el alma de la receta permanece intacta. Te sientas en la terraza o junto a la ventana. Quizás las luces de la ciudad reemplacen a las luciérnagas, pero cuando pruebas el pescado y el plátano, y levantas la mirada para ver el mismo cielo oscuro, la charla con los que amas sabe a lo mismo: a hogar, a memoria y a raíces.',
          photos: [
            p('receta-16', 'La arepa de plátano servida en un plato junto al fogón'),
            p('receta-22', 'El pescado asado servido en un plato'),
            p('receta-17', 'Manos sirven el plato de pescado y plátano en la mesa'),
            p('receta-20', 'Pescado asado sobre una arepa de plátano, servido en un plato'),
          ],
        },
      ],
    },
  },
  {
    id: 'atrato',
    number: 2,
    name: 'Gente del Río',
    place: 'Atrato',
    accent: '#8fb6d9',
    where: { lat: 5.6913, lon: -76.6531 }, // Quibdó, sobre el Atrato
    illustration: 'rana-con-circulo',
    background: p('dji-0504', 'Quibdó y el río Atrato desde el aire'),
    quote: {
      text: 'El Río Atrato fue declarado sujeto de derecho, para que este río tenga vida',
      author: 'Harold Vergara',
      portrait: p('6i3a5673', 'Retrato de Harold Vergara junto a las canoas', { focus: '50% 35%' }),
    },
    tips: [
      'El mejor viaje es aquel que transforma nuestra manera de mirar el mundo.',
      'Apoya lo local: consume, compra y contrata servicios de las comunidades.',
    ],
    sections: [
      { kind: 'pensamiento', label: 'Pensamiento' },
      { kind: 'historia', label: 'Tráiler historia' },
      { kind: 'galeria', label: 'Galería' },
    ],
    video: {
      title: 'Gente del Río',
      duration: '11:20',
      poster: p('dji-0498', 'El río Atrato bajo un cielo abierto'),
    },
    gallery: {
      intro: 'Quibdó desde el aire y las calles',
      background: p('dji-0504', 'Quibdó y el río Atrato desde el aire'),
      photos: gallery('estacion-2'),
    },
  },
  {
    id: 'nuqui',
    number: 3,
    name: 'El baile de las olas',
    place: 'Nuquí',
    accent: '#e8bb52',
    where: { lat: 5.7125, lon: -77.2708 },
    illustration: 'pava-circulo',
    background: p('6i3a4535', 'Un pescador rema una canoa frente a una isla'),
    quote: {
      text: 'La danza es un arte muy sano, hace que la cultura reviva',
      author: 'Orfelina Marmolejo',
      portrait: p('6i3a3478', 'Orfelina Marmolejo abraza a una niña', { focus: '45% 30%' }),
    },
    tips: ['Las tradiciones se mantienen vivas cuando las conocemos y respetamos.'],
    howTo: { image: 'estacion-3', place: 'Nuquí' },
    sections: [
      { kind: 'pensamiento', label: 'Pensamiento' },
      { kind: 'historia', label: 'Tráiler historia' },
      { kind: 'video-cancion', label: 'Video canción' },
      { kind: 'galeria', label: 'Galería' },
    ],
    video: {
      title: 'El baile de las olas',
      poster: p('6i3a3497-mejorado-nr', 'El grupo de danza posa con sus trajes'),
    },
    scrolly: {
      scenes: [
        { photo: p('6i3a4535', 'Un pescador rema frente a una isla en Nuquí'), text: 'El agua sube al cielo y vuelve a caer, en Nuquí.' },
        { photo: p('6i3a3560', 'Una bailarina de amarillo sonríe'), text: 'Bajo la lluvia, los pies descalzos aprenden a bailar.' },
        { photo: p('6i3a3563', 'Bailarinas con flores rojas en el cabello'), text: 'La danza es un arte muy sano, hace que la cultura reviva.' },
        { photo: p('6i3a3497-mejorado-nr', 'El grupo de danza reunido'), text: 'Texto de la escena pendiente del guion.' },
      ],
    },
    gallery: {
      intro: 'Danza y comunidad',
      background: p('6i3a3563', 'Bailarinas con flores rojas en el cabello'),
      photos: gallery('estacion-3'),
    },
  },
  {
    id: 'pangui',
    number: 4,
    name: 'Marea alta, marea baja',
    place: 'Panguí',
    accent: '#9d93dc',
    where: { lat: 5.6631, lon: -77.3091 },
    illustration: 'manglar-con-circulo',
    background: p('6i3a4281', 'Una mujer toca las ramas del manglar'),
    // Pensamiento en lugar de las escenas Marea alta y Marea baja, con la misma imagen (pedido del cliente, 20/10/2026).
    quote: {
      text: 'Aquí tenemos los elementos de la vida: el agua dulce, el agua salada, todo un tema de tradición, de cultura',
      // El nombre de ella y no el del lugar (pedido del cliente, 27/10/2026).
      author: 'Ruth “Chachita” Martínez',
      portrait: p('6i3a4281', 'Una mujer toca las ramas del manglar', { focus: '55% 30%' }),
    },
    tips: ['Valora los saberes locales: son parte de la riqueza del territorio.'],
    howTo: { image: 'estacion-4', place: 'Panguí' },
    sections: [
      { kind: 'pensamiento', label: 'Pensamiento' },
      { kind: 'historia', label: 'Tráiler historia' },
      { kind: 'galeria', label: 'Galería' },
      { kind: 'cantos', label: 'Manglar - Cantos' },
      { kind: 'video-cancion', label: 'Video canción' },
      { kind: 'viche', label: 'Un regalo de la selva' },
    ],
    video: {
      title: 'Marea alta, marea baja',
      duration: '12:30',
      tint: '#58509a',
    },
    gallery: {
      intro: 'Marea alta, marea baja',
      background: p('6i3a5069', 'El manglar reflejado en el agua, con garzas'),
      photos: gallery('estacion-4'),
    },
    songs: {
      background: p('6i3a5069', 'El manglar reflejado en el agua, con garzas'),
      panorama: {
        title: 'Entrar al manglar 360°',
        sub: 'el que ella limpió',
        src: medio('/media/360/manglar-2026-10-13/master.m3u8'),
        poster: '/media/360/manglar-2026-10-13/poster.webp',
        label: 'Estación 4 · Manglar 360°',
        youtube: 'https://youtu.be/Glh_bb9vrDM',
      },
      songs: [
        // Las grabaciones llegaron el 29/10/2026 (npm run media:audio).
        { title: 'Llorilé', sub: 'Chachita canta', src: medio('/media/audio/cantos/llorile.mp3') },
        { title: 'Morenita Nuquiseña', sub: 'Chachita canta', src: medio('/media/audio/cantos/morenita-nuquisena.mp3') },
      ],
    },
    viche: {
      title: 'Viche curao, un regalo de la selva',
      poster: p('6i3a5166-2', 'Dos mujeres preparan viche en una olla'),
      tint: '#58509a',
    },
  },
];

// Transiciones con los videos del cliente (Contenido/Transiciones). Cada video trae la voz de Chachita integrada y
// sincronizada (la transición 2 desde el 13/10/2026), por eso ya no se superpone `voice`; tampoco se agregan olas.
// `video: 'tN'` → public/media/transiciones/tN-{1080,720}.mp4 (también 'cierre'). El video del intro ya no es una
// transición: es el fondo de la portada (19/10/2026). `label` es el nombre de la parada en el menú del cliente.
export const transitions: Transition[] = [
  {
    number: 1,
    label: 'Río Chorí',
    from: 'Inicio',
    to: 'Chorí',
    symbol: 'wave',
    // Texto del Canva del cliente (13/10/2026); sigue en la transición 2 («…y otras aguas…»).
    lines: ['El agua nos une a todos aquí, naveguemos por el río Chorí…'],
    // Llena la pantalla como las demás (19/10/2026): completa, con franjas de fondo desenfocado a los lados, se veía
    // cortada.
    video: 't1',
  },
  {
    number: 2,
    label: 'Río Atrato',
    from: 'Chorí',
    to: 'Atrato',
    symbol: 'wave',
    lines: ['…y otras aguas imponentes bajan por el río grande, el Atrato'],
    video: 't2',
  },
  {
    number: 3,
    label: 'Nuquí',
    from: 'Atrato',
    to: 'Nuquí',
    symbol: 'rain',
    lines: ['…el agua sube al cielo y vuelve a caer, en Nuquí', 'bajo la lluvia, los pies descalzos aprenden a bailar'],
    video: 't3',
  },
  {
    number: 4,
    label: 'Panguí',
    from: 'Nuquí',
    to: 'Panguí',
    symbol: 'meet',
    lines: ['…donde el agua dulce y la salada se encuentran, mi manglar'],
    video: 't4',
  },
  {
    number: 5,
    label: 'Volver a las raíces',
    from: 'Panguí',
    to: 'Mar',
    symbol: 'sea',
    lines: ['…volver a las raíces. El agua se eleva y vuelve a empezar'],
    video: 'cierre',
  },
];

export const welcome = {
  background: p('6i3a4535', 'Un pescador rema una canoa frente a una isla del Pacífico', { focus: '50% 60%' }),
};

export const closing = {
  background: p('6i3a4466-1', 'El mar abierto con una lancha a lo lejos'),
};

export const getStation = (id: string) => stations.find((s) => s.id === id);

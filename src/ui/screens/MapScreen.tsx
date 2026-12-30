// Mapa 3D: el cierre del recorrido (última página del webdoc) y, aparte, la dirección de prueba. Empieza con el planeta Tierra (arte del afiche): solo el Chocó se puede tocar.
// Al tocarlo o acercarse, el planeta gira hasta Nuquí y baja; a mitad de camino el mapa de la costa sigue la misma
// bajada con el mismo encuadre y las dos escenas se funden, hasta quedar frente a la costa, desde el mar.
// Se carga bajo demanda para que three.js no pese en el resto del recorrido.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { MapPlace } from '../../content/map';
import { EMBLEM_LABEL, type ChocoPoint } from '../../content/choco';
import { Arrow, TopBar } from '../components/Chrome';
import { LineIcon, type Origin } from '../components/Sheet';
import Shop from './Shop';
import StoryForm from './StoryForm';
import StoryCard from '../components/StoryCard';
import { Coach, type CoachStep } from '../components/Coach';
import { MapCredits } from '../components/MapCredits';
import { createGlobe, type GlobeHandle } from '../components/map/GlobeScene';
import { createFlatGlobe } from '../components/map/FlatGlobe';
import { DIVE } from '../components/map/dive';
import { MAP_TOWNS, createMapScene, type MapSceneHandle, type SpotFilter } from '../components/map/MapScene';
import { QUALITY, TIER, TIER_LABEL, rememberCrash } from '../components/map/quality';
import { SOLO, lastSteps, step } from '../components/map/diag';
import { initAudioUnlock, playMapSound, setMapAmbience, type MapSound } from '../../application/sound';

type Phase = 'loading' | 'globe' | 'diving' | 'landing' | 'map' | 'leaving';

/** Lo que suena al tocar cada animal (ver playMapSound): la ballena y la tortuga se zambullen, la rana croa… */
const ANIMAL_SOUND: Record<string, MapSound> = {
  ballena: 'chapuzon', tortuga: 'chapuzon-chico', cangrejo: 'chapuzon-chico', pava: 'pajaro', rana: 'rana',
};

const INVITE_SEEN = 'mapa-invitacion-vista';
/** El tutorial (ver Coach): el del planeta y el de la costa se ven una vez cada uno. */
const COACH_GLOBE = 'mapa-tutorial-planeta';
const COACH_COAST = 'mapa-tutorial-costa';
const COACH_STORIES = 'mapa-tutorial-historias';
const seen = (key: string) => {
  try {
    return !!localStorage.getItem(key);
  } catch {
    return false;
  }
};
const markSeen = (key: string) => {
  try {
    localStorage.setItem(key, '1');
  } catch {
    // Sin almacenamiento: se volverá a ver la próxima vez.
  }
};
const GLOBE_STEPS: CoachStep[] = [
  { target: '.globe-choco', title: 'Empieza por el Chocó', text: 'Toca el Chocó y bajarás a la costa de Nuquí. Antes, si quieres, arrastra para girar el planeta.', waits: true },
];
const COAST_STEPS: CoachStep[] = [
  { title: 'Llegaste a la costa de Nuquí', text: 'Arrastra para recorrerla, de Jurubidá a Coquí. Con la rueda del mouse, o pellizcando en el celular, te acercas o te alejas.' },
  { title: 'Toca lo que veas', text: 'Cada punto, pueblo o animal del mapa cuenta algo: tócalo para saber qué es. Los puntos dorados son historias de la gente.' },
  { target: '.map-filter', title: 'Escoge qué ver', text: 'Todos los puntos, solo los lugares o solo las historias que ha contado la gente.' },
  { target: '.map-towns', title: 'Los pueblos', text: 'De norte a sur: toca uno y el mapa te lleva directo hasta él.' },
  { target: '.map-tools', title: 'Ayuda, tu historia y la tienda', text: 'La ayuda te recuerda cómo moverte. En «Tu historia» puedes contar algo que viviste en el Chocó y aparecerá en el mapa. En la tienda, el afiche-mapa y más.' },
  { target: '.map-planet', title: 'Volver al planeta', text: 'Cuando quieras, vuelve a ver el planeta. También puedes alejarte hasta salir de la costa.' },
];
const FILTER_KEY = 'mapa-filtro';
/** La primera vez que se escogen «Historias»: la cámara va a una y se explica qué es y que cada quien puede contar la suya. */
const STORY_STEPS: CoachStep[] = [
  {
    target: '.tale__paper, .map-card--spot',
    title: 'Una historia de alguien de aquí',
    text: 'Los puntos dorados son historias que contaron personas que viven en el Chocó o pasaron por él: algo que vivieron, a veces con fotos, videos o su voz. Esta es una de ellas.',
  },
  {
    target: '.map-tool--historia',
    title: 'Cuenta la tuya',
    text: 'Tú también puedes contar algo que viviste en el Chocó, escrito o con tu voz. Cuando el equipo la revise, aparecerá en el mapa, en su lugar.',
  },
];

const FILTERS: [SpotFilter, string][] = [['todo', 'Todo'], ['lugares', 'Lugares'], ['historias', 'Historias']];
const SPOT_KIND: Record<ChocoPoint['kind'], string> = {
  municipio: 'Municipio', corregimiento: 'Corregimiento', parque: 'Parque nacional', cerro: 'Cerro', playa: 'Playa', cabo: 'Cabo',
};
/** En equipos modestos, el planeta se suelta al llegar a la costa (y se vuelve a armar al regresar): así nunca están
 * las dos escenas 3D en memoria más que durante el cambio. */
const RELEASE_GLOBE = TIER === 'baja' || TIER === 'minima' || TIER === 'segura';

export default function MapScreen({ embedded = false, active = true, onBack }: {
  /** Dentro del recorrido (última página): ocupa su página y «Volver al recorrido» sube a la anterior. */
  embedded?: boolean;
  /** Dentro del recorrido, si su página es la visible. El planeta se arma desde la página anterior (para que la
   * llegada sea suave) pero la costa, que es lo pesado, solo cuando se llega. */
  active?: boolean;
  onBack?: () => void;
} = {}) {
  const stage = useRef<HTMLDivElement>(null);
  const globeStage = useRef<HTMLDivElement>(null);
  const handle = useRef<MapSceneHandle | null>(null);
  const globe = useRef<GlobeHandle | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  /** La primera vez que se ve el planeta, entra desde lejos y se asienta (después, al volver de la costa, ya no). */
  const [arriving, setArriving] = useState(false);
  const arrived = useRef(false);
  useEffect(() => {
    if (phase !== 'globe' || arrived.current) return;
    arrived.current = true;
    setArriving(true);
    const t = setTimeout(() => setArriving(false), 2600);
    return () => clearTimeout(t);
  }, [phase]);
  const [place, setPlace] = useState<MapPlace | null>(null);
  const [spot, setSpot] = useState<ChocoPoint | null>(null);
  const [town, setTown] = useState('nuqui');
  const [hint, setHint] = useState(true);
  const [pull, setPull] = useState(0);
  /** Lo que se abrió desde los íconos de la costa. La tienda y el formulario tapan el mapa: mientras tanto, se pausa. */
  const [panel, setPanel] = useState<'ayuda' | 'historia' | 'tienda' | null>(null);
  /** Dónde está el botón que abrió la tienda o el formulario: la hoja crece desde ahí. */
  const [origin, setOrigin] = useState<Origin | undefined>();
  /** Qué puntos se ven: todos, solo los lugares (rosados y azules) o solo las historias (dorados). Se recuerda. */
  const [filter, setFilter] = useState<SpotFilter>(() => {
    try {
      const f = localStorage.getItem(FILTER_KEY);
      return FILTERS.some(([id]) => id === f) ? (f as SpotFilter) : 'todo';
    } catch {
      return 'todo';
    }
  });
  const [stories, setStories] = useState(0);
  useEffect(() => {
    handle.current?.setFilter(filter);
    try {
      localStorage.setItem(FILTER_KEY, filter);
    } catch {
      // Sin almacenamiento: vuelve a «Todo» la próxima vez.
    }
  }, [filter]);
  useEffect(() => {
    const cover = panel === 'historia' || panel === 'tienda';
    handle.current?.setActive(!cover);
  }, [panel]);
  /** Dentro del recorrido: el visitante ya está jugando con el planeta (lo tocó o lo giró). Antes de eso, la rueda y
   * deslizar el dedo hacia abajo mueven la página, para poder volver a la historia; después, la rueda acerca el
   * planeta y baja al Chocó. */
  const [engaged, setEngagedState] = useState(!embedded);
  const engagedRef = useRef(!embedded);
  const setEngaged = (on: boolean) => {
    engagedRef.current = on || !embedded;
    setEngagedState(on || !embedded);
  };
  const activeRef = useRef(active);
  const filterRef = useRef(filter);
  filterRef.current = filter;
  /** La costa se arma cuando la página es la visible (ver `active`). */
  const wantMap = useRef<(() => void) | null>(null);
  // La selva suena mientras se ve la costa (no en el planeta) y la página es la visible. Se calla al abrir una
  // historia, el formulario para contar una o la tienda (pedido del cliente, 13/11/2026: las aves seguían sonando).
  const hearing = useRef(false);
  const reading = panel === 'historia' || panel === 'tienda' || !!spot?.tale;
  useEffect(() => {
    hearing.current = active && (phase === 'landing' || phase === 'map') && !reading;
    setMapAmbience(hearing.current);
  }, [active, phase, reading]);
  useEffect(() => () => setMapAmbience(false), []);
  // Fuera del recorrido (la dirección del mapa sola), el audio se desbloquea aquí con el primer toque.
  useEffect(() => {
    if (!embedded) initAudioUnlock();
  }, [embedded]);
  useEffect(() => {
    activeRef.current = active;
    if (!active) setEngaged(false);
    if (active && wantMap.current) {
      wantMap.current();
      wantMap.current = null;
    }
  }, [active]);
  /** El navegador quitó el 3D: se reintenta un nivel más liviano o, si ya era el mínimo, se avisa. */
  const [lost, setLost] = useState<'retry' | 'final' | null>(null);
  const onLost = () => {
    if (rememberCrash()) {
      setLost('retry');
      setTimeout(() => location.reload(), 1200);
    } else setLost('final');
  };
  /** El planeta listo para usar (se vuelve a armar si se soltó, ver RELEASE_GLOBE). */
  const globeReady = useRef<Promise<GlobeHandle> | null>(null);
  const makeGlobe = useRef<() => Promise<GlobeHandle>>(() => Promise.reject(new Error('sin planeta')));
  // La invitación a bajar solo aparece la primera vez: después de entrar una vez, ya no se repite.
  const [invite, setInvite] = useState(() => {
    try {
      return !localStorage.getItem(INVITE_SEEN);
    } catch {
      return true;
    }
  });
  useEffect(() => {
    if (phase !== 'diving' || !invite) return;
    setInvite(false);
    try {
      localStorage.setItem(INVITE_SEEN, '1');
    } catch {
      // Sin almacenamiento: se volverá a ver la próxima vez, no pasa nada.
    }
  }, [phase, invite]);

  // Dirección de prueba: que los buscadores no la indexen.
  useEffect(() => {
    if (embedded) return;
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [embedded]);

  useEffect(() => {
    // Primero el planeta (lo que se ve al entrar) y, cuando ya está listo, la costa se arma por detrás, en pausa, sin
    // congelar la página: así se puede girar el planeta mientras tanto y la llegada es inmediata.
    let live = true;
    let map: Promise<MapSceneHandle> | null = null;
    let earth: GlobeHandle | null = null;
    const buildMap = () =>
      createMapScene(stage.current!, {
        // Probando solo la costa (?solo=costa): arranca andando, sin esperar al planeta.
        paused: SOLO !== 'costa',
        onSelect: (p) => {
          setPlace(p);
          if (p?.kind === 'nature' && ANIMAL_SOUND[p.id]) playMapSound(ANIMAL_SOUND[p.id]);
          if (p?.kind === 'town') setTown(p.id);
        },
        onInteract: () => setHint(false),
        onZoomOut: () => askLeave.current(),
        onPull: setPull,
        onSpot: setSpot,
        onLost,
        // Los saltos de la ballena se oyen más quedos que cuando se la toca: suelen pasar lejos.
        onSplash: (strength) => hearing.current && playMapSound('chapuzon', 0.25 + 0.3 * strength),
      }).then((m) => {
        handle.current = m;
        m.setFilter(filterRef.current);
        setStories(m.storyCount);
        return m;
      });
    makeGlobe.current = () =>
      new Promise<GlobeHandle>((resolve) => {
        // En la versión 5 el planeta es un dibujo plano: una sola escena 3D en la página (la costa).
        const g = (QUALITY.flatGlobe ? createFlatGlobe : createGlobe)(globeStage.current!, {
          onReady: () => {
            if (!live) return;
            resolve(g);
            // La primera vez: se muestra el planeta y se empieza a armar la costa (salvo si se prueba solo el planeta),
            // en cuanto su página sea la visible.
            if (!map && !wantMap.current) {
              setPhase('globe');
              if (SOLO === 'planeta') return;
              const start = () => {
                if (live) map ??= buildMap();
              };
              if (activeRef.current) start();
              else wantMap.current = start;
            }
          },
          onLost,
          wheelGate: () => engagedRef.current,
          onDive: () => {
            step('bajando');
            setPhase('diving');
          },
          onHandoff: (handoff) => {
            // El mapa sigue bajando desde donde va el planeta; el planeta se desvanece encima y luego deja de dibujarse
            // (o se suelta del todo, en equipos modestos). Si la costa aún se está armando, la llegada la espera.
            if (SOLO === 'planeta') return step('planeta: llegó (sin costa)');
            void (map ??= buildMap()).then((m) => {
              if (!live) return;
              m.land(handoff, () => setPhase('map'));
              setPhase('landing');
              setTimeout(() => {
                if (!RELEASE_GLOBE) return g.setActive(false);
                g.dispose();
                if (earth === g) earth = globe.current = globeReady.current = null;
              }, DIVE.fade * 1000 + 200);
            });
          },
        });
        earth = g;
        globe.current = g;
      });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!live) return;
      if (SOLO !== 'costa') {
        globeReady.current = makeGlobe.current();
        return;
      }
      // Probando solo la costa: sin planeta.
      map = buildMap();
      void map.then(() => live && setPhase('map'));
    }));
    return () => {
      live = false;
      void map?.then((m) => m.dispose());
      earth?.dispose();
    };
  }, []);

  const goTown = (id: string) => {
    setTown(id);
    setHint(false);
    handle.current?.select(null);
    handle.current?.focus(id);
  };

  // Vuelta al planeta (con «Ver el planeta» o al alejarse mucho): el mapa sube y, a la altura de la posta, el planeta
  // aparece encima y sigue subiendo. Va en una referencia porque el mapa la llama desde su propio bucle.
  const leave = useRef(() => {});
  leave.current = () => {
    if (phase !== 'map') return;
    setPull(0);
    setPhase('leaving');
    // Si el planeta se soltó al llegar, se vuelve a armar mientras la costa sube.
    const ready = (globeReady.current ??= makeGlobe.current());
    handle.current?.ascend(() => {
      void ready.then((g) => {
        g.setActive(true);
        g.ascend();
        setPhase('globe');
        setEngaged(false);
        setTimeout(() => handle.current?.setActive(false), DIVE.fade * 1000 + 400);
      });
    });
  };

  // Alejarse mucho ya no lleva directo al planeta (era brusco en medio de la costa): primero se pregunta. Si dice que no,
  // un par de segundos sin volver a preguntar, mientras el elástico regresa.
  const [askPlanet, setAskPlanet] = useState(false);
  const quietUntil = useRef(0);
  const askLeave = useRef(() => {});
  askLeave.current = () => {
    if (phase !== 'map' || askPlanet || performance.now() < quietUntil.current) return;
    setAskPlanet(true);
  };
  const stayOnCoast = () => {
    setAskPlanet(false);
    quietUntil.current = performance.now() + 2000;
  };
  useEffect(() => {
    if (phase !== 'map') setAskPlanet(false);
  }, [phase]);
  useEffect(() => {
    if (!askPlanet) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && stayOnCoast();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [askPlanet]);

  const onMap = phase === 'map';
  const screen = useRef<HTMLDivElement>(null);
  // El tutorial: en el planeta, cuando ya se asentó y su página es la visible; en la costa, al llegar. Una vez cada uno.
  const [coach, setCoach] = useState<'planeta' | 'costa' | 'historias' | null>(null);
  useEffect(() => {
    if (phase !== 'globe' || !active || arriving || seen(COACH_GLOBE)) return;
    const t = setTimeout(() => setCoach('planeta'), 700);
    return () => clearTimeout(t);
  }, [phase, active, arriving]);
  useEffect(() => {
    if (phase === 'diving') {
      markSeen(COACH_GLOBE);
      setCoach(null);
    }
    if (phase !== 'map' || seen(COACH_COAST)) return;
    const t = setTimeout(() => setCoach('costa'), 900);
    return () => clearTimeout(t);
  }, [phase]);
  useEffect(() => {
    if (!active) setCoach(null);
  }, [active]);
  const endCoach = useCallback(() => {
    setCoach((c) => {
      if (c) markSeen(c === 'planeta' ? COACH_GLOBE : c === 'costa' ? COACH_COAST : COACH_STORIES);
      return null;
    });
  }, []);
  /** «Historias» escogido a mano: la primera vez, la cámara va a una historia y el paso a paso la explica. */
  const storyTour = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const pickFilter = (id: SpotFilter) => {
    setFilter(id);
    if (id !== 'historias' || coach || seen(COACH_STORIES) || !handle.current?.showStory()) return;
    // Que la cámara llegue y la ficha se abra antes de alumbrarla.
    clearTimeout(storyTour.current);
    storyTour.current = setTimeout(() => setCoach('historias'), 1300);
  };
  useEffect(() => () => clearTimeout(storyTour.current), []);
  const trackTale = useCallback((el: HTMLElement | null) => handle.current?.track(el), []);
  const closeSpot = useCallback(() => handle.current?.select(null), []);
  const closePanel = () => setPanel(null);

  return (
    // En el recorrido, la costa usa las flechas del teclado (no pasan de página: ver `data-no-arrows`); en el planeta,
    // las flechas siguen moviendo el recorrido.
    <div
      ref={screen}
      className={`map-screen is-${phase}${embedded ? ' map-screen--embedded' : ''}${engaged ? ' is-engaged' : ''}${arriving ? ' is-arriving' : ''}`}
      data-no-arrows={(embedded && phase !== 'globe' && phase !== 'loading') || undefined}
    >
      <div ref={stage} className="map-stage" />
      {/* Tocar o girar el planeta (sin deslizar la página) es la señal de que se quiere explorar. */}
      <div ref={globeStage} className="globe-stage" aria-hidden={onMap} onPointerUp={() => phase === 'globe' && setEngaged(true)} />
      <p className={`map-loading${phase !== 'loading' ? ' is-hidden' : ''}`}>Cargando el mapa…</p>
      {lost === 'retry' && (
        <div className="map-lost" role="status">
          <p>Ajustando el mapa a tu teléfono…</p>
        </div>
      )}
      {lost === 'final' && (
        <div className="map-lost" role="alert">
          <p>Este equipo se quedó sin memoria para el mapa 3D.</p>
          <p className="map-lost__hint">Cierra otras pestañas o aplicaciones y vuelve a intentarlo.</p>
          <button type="button" className="btn btn--dark" onClick={() => location.reload()}>↻ Volver a intentar</button>
          <Link className="ghost-link" to="/">← Volver al recorrido</Link>
          {/* Para diagnosticar: qué nivel se usó y por qué (una captura de esto basta). */}
          <p className="map-lost__diag">{TIER_LABEL}</p>
          <p className="map-lost__diag">{lastSteps()}</p>
        </div>
      )}

      {/* Título como el del afiche, sobre el planeta. */}
      <div className="globe-title" aria-hidden={onMap}>
        <p className="poster-title">
          <span className="poster-title__big">Nuquí</span>
          <span className="poster-title__script">Chocó</span>
        </p>
        {invite && coach !== 'planeta' && <p className="globe-title__hint">El sol se está poniendo sobre Nuquí. Toca el Chocó y baja a la costa.</p>}
        {embedded && (
          <p className="globe-title__gate">
            {engaged ? 'Acércate con la rueda o pellizca para bajar a Nuquí' : 'Toca el planeta para explorarlo · sube para volver a la historia'}
          </p>
        )}
      </div>

      <TopBar
        plain
        label={onMap ? 'Mapa interactivo - Nuquí, Chocó' : 'Mapa interactivo - Pacífico colombiano'}
        right={
          <>
            {onMap && (
              <button type="button" className="ghost-link map-planet" onClick={() => leave.current()}>
                <span aria-hidden="true">◍</span> Ver el planeta
              </button>
            )}
            {onBack ? (
              // La misma flecha de «Sigue navegando» del recorrido, hacia arriba.
              <button type="button" className="ghost-link ghost-link--back" onClick={onBack}>
                {/* En los celulares más angostos queda solo «Volver» (ver mapa.css). */}
                <Arrow dir="up" /> Volver<span className="ghost-link__more"> al recorrido</span>
              </button>
            ) : (
              <Link className="ghost-link" to="/">
                <span aria-hidden="true">←</span> Volver al recorrido
              </Link>
            )}
          </>
        }
      />

      {/* De dónde salen los datos del mapa. Con una ficha abierta se quita: va en el mismo lado. */}
      {(phase === 'globe' || onMap) && !place && !spot && <MapCredits />}

      {/* Una historia: su ficha flota encima de su figurita. */}
      {onMap && spot?.tale && !place && <StoryCard key={spot.id} spot={{ ...spot, tale: spot.tale }} track={trackTale} onClose={closeSpot} />}
      {onMap && spot && !spot.tale && !place && (
        <aside className="map-card map-card--spot" aria-live="polite">
          <div className="map-card__head">
            <p className="eyebrow">{spot.story ? `Historia · ${EMBLEM_LABEL[spot.story]}` : `${spot.subregion} · ${SPOT_KIND[spot.kind]}`}</p>
            <h2 className="map-card__title">{spot.name}</h2>
          </div>
          {!spot.story && spot.municipio && spot.municipio !== spot.name && (
            <p className="map-card__sci">{spot.kind === 'municipio' ? 'Cabecera de' : 'Municipio de'} {spot.municipio}</p>
          )}
          {spot.info && <p className="map-card__info">{spot.info}</p>}
          <button type="button" className="map-card__back" onClick={() => handle.current?.select(null)}>
            <Arrow dir="left" /> Volver a la costa
          </button>
          <button type="button" className="map-card__close" aria-label="Cerrar" onClick={() => handle.current?.select(null)}>
            ×
          </button>
        </aside>
      )}
      {onMap && place && (
        <aside className={`map-card map-card--${place.kind}`} aria-live="polite">
          <div className="map-card__head">
            <p className="eyebrow">{place.kind === 'town' ? 'Pueblo' : place.kind === 'nature' ? 'Naturaleza del Pacífico' : `Cerca de ${place.near}`}</p>
            <h2 className="map-card__title">{place.name}</h2>
          </div>
          {place.scientific && <p className="map-card__sci">{place.scientific}</p>}
          {place.handle && (
            <p className="map-card__body">
              <a className="map-card__handle" href={`https://www.instagram.com/${place.handle}/`} target="_blank" rel="noopener noreferrer">
                @{place.handle}
              </a>
            </p>
          )}
          <button type="button" className="map-card__back" onClick={() => handle.current?.select(null)}>
            <Arrow dir="left" /> Volver a la costa
          </button>
          <button type="button" className="map-card__close" aria-label="Cerrar" onClick={() => handle.current?.select(null)}>
            ×
          </button>
        </aside>
      )}

      {onMap && (
        <>
          <p className="map-pull" style={{ opacity: askPlanet ? 0 : Math.min(1, pull * 3) }} aria-hidden={pull === 0 || askPlanet}>
            Sigue alejándote para ver el planeta
            <span className="map-pull__bar" style={{ transform: `scaleX(${pull})` }} />
          </p>
          <p className={`map-hint${hint && !place && !coach ? '' : ' is-hidden'}`}>Arrastra para recorrer la costa · rueda o pellizca para acercarte · toca un lugar</p>
          {/* Ayuda, contar una historia y la tienda: en la barra de abajo, con la letra de los pueblos. */}
          <nav className="map-tools" aria-label="Más del mapa">
            {([
              ['ayuda', 'help', 'Ayuda', 'Cómo moverte por el mapa y qué hay en cada lugar.'],
              ['historia', 'story', 'Tu historia', 'Un espacio para contar algo que viviste en el Chocó, escrito o con tu voz, y que aparezca en el mapa en su lugar.'],
              ['tienda', 'shop', 'Tienda', 'Afiches, postales y objetos del recorrido para llevarte un pedazo del Pacífico.'],
            ] as const).map(([id, icon, label, tip]) => (
              <button
                key={id}
                type="button"
                className={`tab map-tool map-tool--${id}${panel === id ? ' is-active' : ''}`}
                onClick={(e) => {
                  const b = e.currentTarget.getBoundingClientRect();
                  const host = e.currentTarget.closest('.map-screen')!.getBoundingClientRect();
                  setOrigin({ x: b.left + b.width / 2 - host.left, y: b.top + b.height / 2 - host.top });
                  setPanel(panel === id ? null : id);
                }}
                aria-pressed={panel === id}
              >
                <LineIcon name={icon} size={16} />
                <span>{label}</span>
                <span className="map-tool__tip" aria-hidden="true"><strong>{label}</strong>{tip}</span>
              </button>
            ))}
          </nav>
          {panel === 'ayuda' && (
            <aside className="map-help" aria-label="Ayuda">
              <p className="eyebrow">Cómo moverse</p>
              <ul>
                <li><strong>Arrastra</strong> para recorrer la costa, de Jurubidá a Coquí.</li>
                <li><strong>Rueda o pellizca</strong> para acercarte; sigue alejándote para volver al planeta.</li>
                <li><strong>Toca un lugar</strong> o un animal para saber qué es.</li>
                <li>Abajo, <strong>los pueblos</strong> te llevan directo a cada uno.</li>
              </ul>
              <p className="eyebrow">También</p>
              <ul>
                <li><strong>Tu historia:</strong> cuéntanos algo que viviste en el Chocó y aparecerá en el mapa.</li>
                <li><strong>Tienda:</strong> lleva un pedazo del Pacífico.</li>
              </ul>
              <button type="button" className="map-help__tour" onClick={() => { closePanel(); setCoach('costa'); }}>Ver el tutorial otra vez</button>
              <button type="button" className="map-card__close" aria-label="Cerrar ayuda" onClick={closePanel}>×</button>
            </aside>
          )}
          {/* Qué puntos del Chocó se ven: los lugares, las historias de la gente o todos. */}
          <div className="map-filter" role="radiogroup" aria-label="Qué mostrar en el mapa">
            {FILTERS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={filter === id}
                className={`tab map-filter__opt map-filter__opt--${id}${filter === id ? ' is-active' : ''}`}
                onClick={() => pickFilter(id)}
              >
                {id !== 'todo' && <span className="map-filter__dot" aria-hidden="true" />}
                {label}
                {id === 'historias' && <span className="map-filter__count">{stories}</span>}
              </button>
            ))}
          </div>
          {filter === 'historias' && stories === 0 && !spot && !place && (
            <p className="map-filter__empty">
              Aún no hay historias en el mapa.{' '}
              <button type="button" className="map-filter__cta" onClick={() => setPanel('historia')}>Cuenta la primera</button>
            </p>
          )}
          <nav className="map-towns tabs" aria-label="Pueblos de la costa, de norte a sur">
            {MAP_TOWNS.map((t) => (
              <button key={t.id} type="button" className={`tab${t.id === town ? ' is-active' : ''}`} onClick={() => goTown(t.id)}>
                {t.name}
              </button>
            ))}
          </nav>
        </>
      )}
      {coach === 'planeta' && phase === 'globe' && <Coach key="planeta" steps={GLOBE_STEPS} host={screen} onDone={endCoach} />}
      {coach === 'costa' && onMap && !panel && <Coach key="costa" steps={COAST_STEPS} host={screen} onDone={endCoach} finish="Explorar" />}
      {onMap && askPlanet && (
        <div className="map-ask" role="dialog" aria-modal="false" aria-labelledby="map-ask-title">
          <p id="map-ask-title" className="map-ask__title">¿Volver al planeta?</p>
          <p className="map-ask__text">Te alejaste de la costa de Nuquí.</p>
          <div className="map-ask__buttons">
            <button type="button" className="coach__skip" onClick={stayOnCoast}>Seguir en la costa</button>
            <button type="button" className="coach__next" onClick={() => { setAskPlanet(false); leave.current(); }}>Volver al planeta</button>
          </div>
        </div>
      )}
      {coach === 'historias' && onMap && !panel && <Coach key="historias" steps={STORY_STEPS} host={screen} onDone={endCoach} finish="Entendido" />}
      {onMap && panel === 'historia' && <StoryForm onClose={closePanel} origin={origin} />}
      {onMap && panel === 'tienda' && <Shop onClose={closePanel} origin={origin} />}
    </div>
  );
}

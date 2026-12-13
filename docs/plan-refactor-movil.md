# Refactor del sitio en celular

Revisión del 12/12/2026: las 24 páginas, la tienda y «Cuenta tu historia» en 320×568, 360×640, 390×844, 430×932,
844×390 (acostado), 768×1024 y 1440×900. Se hace en dos tandas: primero ordenar sin cambiar lo que se ve (rama
`refactor-movil`) y después los cambios que sí se ven, cada uno en su rama.

## Lo que se encontró

**Funciona bien:** el paso de página con el dedo (ajuste del propio navegador), los bordes del iPhone (notch y barra de
abajo), el alto de pantalla (`dvh`) y casi todo cabe sin desbordarse de lado.

**Problemas, de mayor a menor:**

1. **El CSS estaba armado a punta de parches.** Un solo `global.css` de 2.789 líneas, con 17 bloques `max-width: 640px`
   repartidos y unos 25 cortes de pantalla distintos. Al final, bloques de arreglos por fecha («Celular 28/10»,
   «Pantallas que se pisaban 29/10», «fix 1–3 12/11»…) que corregían las reglas de arriba. Cada arreglo en el celular
   rompía otra cosa.
2. **La barra de arriba, muy cargada:** el rótulo de la página, cuatro botones redondos, «Ver mapa interactivo» y «Una
   producción de Doinmedia» en unos 90 px. En 360 px el rótulo queda en «ESTACIÓN 1 · …» y no dice nada.
3. **Abajo compiten dos indicaciones:** las pestañas en una fila que se desliza de lado, con palabras cortadas
   («REC…», «VIDEO CANCIÓ…»; la estación 4 tiene seis), y justo encima «Desliza para seguir».
4. **Choques puntuales en 360 px:** en Pensamiento el mapa de ubicación tapa la cita; en los tráileres la sinopsis y el
   aviso del estreno quedan muy apretados (el título de la sinopsis desaparece); la receta deja ver medio paso cortado.
5. **Toques chicos:** «Ver mapa interactivo» y «Volver al recorrido» miden 36 px de alto; los botones de los cantos,
   36×36; las marcas del riel de la receta, 22 px de ancho (lo mínimo recomendado es 44).
6. **Letra muy chica:** pestañas, «Ver mapa», «Desliza para seguir», «Sinopsis», «Leer la sinopsis completa» y los
   números de «Cuenta tu historia» van entre 10 y 11,5 px.
7. **Celular acostado:** en general bien; el tráiler pierde la sinopsis.
8. **Sin verificar:** el mapa 3D en el celular (en Chrome sin ventana no hay tarjeta gráfica). Hay que probarlo en un
   teléfono real.

## Fases

| Fase | Qué | Rama |
|---|---|---|
| 0 | `scripts/revisar-movil.mjs`: capturas y «plano» de cada página en siete pantallas, y comparación de dos revisiones | `refactor-movil` |
| 1 | El CSS en un archivo por pieza, con lo del celular al final de cada uno y los mismos cortes; fuera los bloques de parches, las reglas muertas y la doble capa del menú. **Sin cambio visible** (comprobado con la fase 0) | `refactor-movil` |
| 2 | Los cortes de pantalla del código en `src/application/screen.ts` | `refactor-movil` |
| 3 | Barra de arriba: rótulo corto, botones y crédito más compactos | siguiente (verla con la clienta) |
| 4 | Pie de página: pestañas que se lean completas (o un selector de la estación) y una sola indicación para seguir | siguiente (verla con la clienta) |
| 5 | Arreglos por pantalla: mapa de ubicación en Pensamiento, densidad del tráiler, receta, cantos | siguiente |
| 6 | Toques de al menos 44 px y letra de al menos 12 px | siguiente |
| 7 | Prueba en un iPhone y un Android reales (incluido el mapa 3D) | antes de cada PR |

## Notas de la fase 2

Las decisiones que el código toma según la pantalla (qué calidad de video bajar, si el navegador ajusta las páginas
solo, el zoom inicial de la galería completa) se toman una vez, al cargar, y así deben quedar: cambiar la calidad a
mitad de un video lo reiniciaría. Lo que se ve distinto al girar el teléfono va en los estilos. Por eso la fase 2 solo
junta los cortes en un lugar (`PHONE`, `TABLET`, `PHONE_LANDSCAPE`, `TOUCH`, `COARSE`) y no agrega un hook que reaccione.

## Pendiente de decidir

- La marca de agua en el celular todavía tiene tres ubicaciones de prueba (`?marca=arriba|menu|lateral`, del
  29/10/2026); se usa `arriba`. Si ya está decidido, se pueden quitar las otras dos y sus estilos.
- El menú todavía dibuja el agua, la corriente, las fotos y los números de la primera versión, aunque los estilos los
  esconden: se pueden quitar de `SiteMenu`.

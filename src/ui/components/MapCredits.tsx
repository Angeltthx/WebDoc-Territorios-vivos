// Créditos del mapa: una línea discreta sobre el mapa (OpenStreetMap pide que se vea) que abre el detalle de las fuentes,
// con sus enlaces y licencias, y los de los sonidos. El contenido está en src/content/credits.ts.

import { useState } from 'react';
import { MAP_CREDITS, MAP_CREDITS_NOTE, SOUND_CREDITS, type Credit } from '../../content/credits';
import { InfoDialog } from './InfoDialog';

function CreditList({ credits }: { credits: Credit[] }) {
  return (
    <dl className="credits">
      {credits.map((c) => (
        <div key={c.what}>
          <dt>{c.what}</dt>
          <dd>
            {c.who.map((w, i) => (
              <span key={w.name}>
                {i > 0 && ' · '}
                {w.href ? <a href={w.href} target="_blank" rel="noopener noreferrer">{w.name}</a> : w.name}
              </span>
            ))}
            {c.license && <> (<a href={c.license.href} target="_blank" rel="noopener noreferrer">{c.license.name}</a>)</>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function MapCredits() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="map-credits" onClick={() => setOpen(true)} aria-haspopup="dialog">
        © OpenStreetMap <span>y otras fuentes</span>
      </button>
      <InfoDialog open={open} onClose={() => setOpen(false)} label="Créditos del mapa" className="info--card info--credits">
        <p className="eyebrow">Créditos</p>
        <h2>Datos del mapa</h2>
        <CreditList credits={MAP_CREDITS} />
        <p className="credits__note">{MAP_CREDITS_NOTE}</p>
        <h3>Sonidos</h3>
        <CreditList credits={SOUND_CREDITS} />
      </InfoDialog>
    </>
  );
}

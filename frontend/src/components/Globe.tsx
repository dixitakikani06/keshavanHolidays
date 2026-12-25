import { useEffect, useMemo, useRef, useState } from 'react';
import { initGlobe } from '../scene/globe.js';
import { useSite } from '../site';
import { calm } from '../util';

type Route = [name: string, lat: number, lon: number, slug: string, place?: string];
const routes: Route[] = [
  ['Dubai', 25.2, 55.27, 'dubai'], ['Bali', -8.65, 115.2, 'bali'], ['Maldives', 4.17, 73.5, 'maldives'], ['Singapore', 1.35, 103.82, 'singapore'],
  ['Vietnam', 16.05, 108.2, 'vietnam', 'Da Nang'], ['Europe', 47.38, 8.54, 'europe', 'Zurich'], ['East Africa', -1.29, 36.82, 'east-africa', 'Nairobi']
];
const km = ([, lat, lon]: Route) => {
  const D = Math.PI / 180, a = 23.07 * D, b = lat * D, l = (lon - 72.63) * D;
  return Math.round(6371 * Math.acos(Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(l)) / 10) * 10;
};

/** Shows a route only while its trip is on the site. */
export default function Globe() {
  const { trips, text } = useSite();
  const slugs = trips.map(t => t.slug).join();
  const shown = useMemo(() => routes.filter(r => slugs.split(',').includes(r[3])), [slugs]);
  const canvas = useRef<HTMLCanvasElement>(null), globe = useRef<{ pick(i: number): void; dispose(): void }>(null);
  const [cur, setCur] = useState(0);
  useEffect(() => {
    if (!canvas.current) return;
    setCur(0);
    const g = globe.current = initGlobe(canvas.current, shown, { still: calm });
    return () => g.dispose();
  }, [shown]);
  if (!shown.length) return null;
  const measured = shown.filter(r => r[4]).map(r => `${r[0]} is measured to ${r[4]}`).join(', ');
  return (
    <section className="sec globe"><div className="wrap">
      <div><h2 {...text('home.routesTitle')} /><p className="lead" {...text('home.routesText')} />
        {shown.map((r, i) => <button key={r[3]} className="rt" aria-pressed={i === cur} onClick={() => { setCur(i); globe.current?.pick(i); }}>{r[0]}<span>{km(r).toLocaleString('en-IN')} km</span></button>)}
        <p className="note">Straight-line distances.{measured && ` ${measured}.`}</p></div>
      <canvas ref={canvas} role="img" aria-label="Globe with flight routes from Ahmedabad" />
    </div></section>
  );
}

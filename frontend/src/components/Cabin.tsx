import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router';
import { useSite } from '../site';
import type { TripType } from '../types';
import { calm, typeNames, types } from '../util';

/** Destinations as aeroplane windows. Trips marked "show on home" come here. */
export default function Cabin() {
  const { trips, text, draft } = useSite();
  const row = useRef<HTMLDivElement>(null), tabs = useRef<HTMLDivElement>(null);
  const has = types.filter(t => trips.some(x => x.type === t));
  const [picked, setPicked] = useState<TripType>('International');
  const [open, setOpen] = useState(false);
  const type = has.includes(picked) ? picked : has[0];
  const all = trips.filter(t => t.type === type), featured = all.filter(t => t.isFeatured);
  const list = featured.length ? featured : all.slice(0, 10);

  useEffect(() => { if (draft?.kind === 'trips') setPicked(draft.item.type); }, [draft]);
  useEffect(() => {
    if (!row.current) return;
    const seen = new IntersectionObserver(e => { if (e[0].isIntersecting) { setOpen(true); seen.disconnect(); } }, { threshold: .35 });
    seen.observe(row.current);
    return () => seen.disconnect();
  }, []);
  if (!type) return null;

  const choose = (t: TripType) => { setPicked(t); row.current?.scrollTo({ left: 0 }); };
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const n = (has.indexOf(type) + step + has.length) % has.length;
    choose(has[n]);
    (tabs.current!.children[n] as HTMLElement).focus();
  };
  const move = (dir: number) => {
    const c = row.current!;
    c.scrollBy({ left: dir * ((c.firstElementChild as HTMLElement).offsetWidth + 26) * 2, behavior: calm ? 'auto' : 'smooth' });
  };
  return (
    <section className="sec" id="places" data-list="trips">
      <div className="wrap head"><h2 {...text('home.placesTitle')} />
        <div className="tabs" role="tablist" aria-label="Kind of trip" ref={tabs} onKeyDown={onKey}>
          {has.map(t => <button key={t} role="tab" id={'tab-' + t} aria-controls="cabin" aria-selected={t === type} tabIndex={t === type ? 0 : -1} onClick={() => choose(t)}>{typeNames[t]}</button>)}
        </div>
      </div>
      <div className={'cabin' + (open ? ' open' : '')} id="cabin" role="tabpanel" aria-labelledby={'tab-' + type} ref={row}>
        {list.map(t => (
          <Link className="win" key={t.id} to={'/trips/' + t.slug} data-k={'trips-' + t.id}>
            <div className="pane"><i><img src={t.photo} alt={t.title} loading="lazy" style={{ objectPosition: `${t.photoFocus}% 50%` }} /></i></div>
            <h3>{t.title}</h3><p>{t.summary}</p>
          </Link>
        ))}
      </div>
      <div className="wrap more"><Link className="link" to="/tours">See all {trips.length} trips</Link>
        <div><button aria-label="Previous trips" onClick={() => move(-1)}>←</button><button aria-label="More trips" onClick={() => move(1)}>→</button></div>
      </div>
    </section>
  );
}

import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useSite } from '../site';
import type { TripCard as Card } from '../types';
import { rupees } from '../util';

export function PageTop({ page, extra }: { page: string; extra?: ReactNode }) {
  const { text, photo, content } = useSite();
  return (
    <section className="ph"><img {...photo(page + '.photo')} alt="" /><div className="wrap">
      <h1 {...text(page + '.title')} />{content[page + '.text'] && <p {...text(page + '.text')} />}{extra}
    </div></section>
  );
}

export function TripCard({ t }: { t: Card }) {
  const facts = [t.nights && `${t.nights} nights`, t.price != null && `from ${rupees(t.price)}`].filter(Boolean).join(', ');
  return (
    <Link className="card" to={'/trips/' + t.slug} data-k={'trips-' + t.id}>
      <div className="im"><img src={t.photo} alt={t.title} loading="lazy" style={{ objectPosition: `${t.photoFocus}% 50%` }} /></div>
      <h3>{t.title}</h3><p>{t.summary}</p>{facts && <p className="facts">{facts}</p>}<span className="go">See the trip</span>
    </Link>
  );
}

export function ReadyBand() {
  return <section className="sec" style={{ paddingTop: 0 }}><div className="wrap head" style={{ margin: 'auto' }}><h2>Ready when you are</h2><Link className="btn" to="/contact">Plan my trip</Link></div></section>;
}

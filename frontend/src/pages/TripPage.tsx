import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ApiError, getTrip } from '../api';
import { TripCard } from '../components/Blocks';
import EnquiryForm, { emptyPlan } from '../components/EnquiryForm';
import { useSite } from '../site';
import type { Trip } from '../types';
import { paragraphs, rupees, tel, useTitle } from '../util';
import NotFound from './NotFound';

export default function TripPage() {
  const { slug = '' } = useParams();
  const { trips, draft, content: c } = useSite();
  const card = trips.find(t => t.slug === slug);
  const drafted = draft?.kind === 'trips' && draft.item.slug === slug ? draft : null;
  const [loaded, setLoaded] = useState<Trip | null>(null);
  const [error, setError] = useState(0);
  const [plan, setPlan] = useState(emptyPlan);
  useEffect(() => {
    let live = true;
    setLoaded(null); setError(0);
    getTrip(slug).then(t => live && setLoaded(t), e => live && setError(e instanceof ApiError ? e.status : 500));
    return () => { live = false; };
  }, [slug]);
  const trip = drafted ? (drafted.action === 'save' ? drafted.item : null) : loaded?.slug === slug ? loaded : null;
  const title = trip?.title ?? card?.title ?? 'Trip';
  useEffect(() => setPlan(p => ({ ...p, destination: title })), [title]);
  useTitle(`${title} trip | Keshvam Holidays`, trip?.summary);

  if (drafted?.action === 'delete' || (!drafted && error === 404)) return <NotFound />;
  const top = trip ?? card;
  if (!top) return <section className="sec plain"><div className="wrap"><p role="status">{error ? 'We could not load this trip. Please try again.' : 'Loading the trip…'}</p></div></section>;
  const more = trips.filter(t => t.type === top.type && t.slug !== slug).slice(0, 4);
  const included = trip?.inclusions.filter(i => i.isIncluded) ?? [], extra = trip?.inclusions.filter(i => !i.isIncluded) ?? [];
  const facts: [string, string | null | undefined][] = [
    ['Length', trip?.nights ? `${trip.nights} nights, ${trip.nights + 1} days` : 'Your choice'], ['Starts', trip?.startCity], ['Ends', trip?.endCity],
    ['Price', trip?.price != null ? `From ${rupees(trip.price)}` : 'On request']
  ];
  return (
    <>
      <section className="ph"><img src={top.photo} alt={top.title} style={{ objectPosition: `${top.photoFocus}% 50%` }} /><div className="wrap">
        <h1>{top.title}</h1><p>{top.summary}</p></div></section>
      <section className="sec"><div className="wrap detail">
        <div>
          {error > 0 && error !== 404 && <p className="sample">Some details could not be loaded. Refresh the page to try again.</p>}
          {trip?.note && <p className="sample">{trip.note}</p>}
          <section className="story"><h2>About this trip</h2>
            {trip?.description ? paragraphs(trip.description).map((p, i) => <p key={i}>{p}</p>)
              : trip && <p>We plan this one around your dates, budget and who is travelling. Tell us what matters to you and we will suggest the days, the stays and a clear price.</p>}</section>
          {!!trip?.days.length && <section><h2>Day by day</h2>{trip.days.map((d, i) => <div className="day" key={i}><b>Day {i + 1}</b><div><h3>{d.title}</h3><p>{d.text}</p></div></div>)}</section>}
          {included.length > 0 && <section><h2>Included</h2><ul className="inc">{included.map((x, i) => <li key={i}>{x.text}</li>)}</ul></section>}
          {extra.length > 0 && <section><h2>Not included</h2><ul className="inc out">{extra.map((x, i) => <li key={i}>{x.text}</li>)}</ul></section>}
          {!!trip?.photos.length && <section className={'shots' + (trip.photos.length > 1 ? ' many' : '')}>{trip.photos.map((p, i) => <img key={i} src={p.url} alt={p.alt} loading="lazy" />)}</section>}
        </div>
        <aside className="side"><h3>Plan this trip</h3>
          <dl>{facts.map(([k, v]) => v && <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <a className="btn" href="#plan">Ask for a price</a>
          {c['contact.phone1'] && <a className="btn line" href={tel(c['contact.phone1'])}>Call {c['contact.phone1']}</a>}</aside>
      </div></section>
      <section className="sec enq" id="plan"><div className="wrap">
        <div><h2>Make {top.type === 'Custom' ? 'it' : top.title} yours</h2><p className="lead">Send the basics. We will come back with a plan and a clear price.</p></div>
        <EnquiryForm plan={plan} onPlan={setPlan} source={`${top.title} page`.slice(0, 60)} /></div></section>
      {more.length > 0 && <section className="sec"><div className="wrap"><div className="head"><h2>{top.type === 'Custom' ? 'More trip ideas' : top.type === 'India' ? 'More of India' : 'More places abroad'}</h2><Link className="link" to={'/tours?type=' + top.type}>See all</Link></div>
        <div className="grid">{more.map(t => <TripCard key={t.id} t={t} />)}</div></div></section>}
    </>
  );
}

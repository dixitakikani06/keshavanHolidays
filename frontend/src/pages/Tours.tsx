import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { PageTop, TripCard } from '../components/Blocks';
import { useSite } from '../site';
import type { TripType } from '../types';
import { typeNames, types, useTitle } from '../util';

export default function Tours() {
  const { trips } = useSite();
  const [params, setParams] = useSearchParams();
  const [find, setFind] = useState('');
  const type = types.find(t => t === params.get('type')) ?? null;
  useTitle(`${type ? typeNames[type] + ' tours' : 'Tours and destinations'} | Keshvam Holidays`, 'Browse international and Indian holiday destinations and custom trip ideas planned by Keshvam Holidays.');
  const words = find.trim().toLowerCase();
  const list = trips.filter(t => (!type || t.type === type) && `${t.title} ${t.summary}`.toLowerCase().includes(words));
  const choose = (t: TripType | null) => {
    const next = new URLSearchParams(params);
    if (t) next.set('type', t); else next.delete('type');
    setParams(next, { replace: true, preventScrollReset: true });
  };
  return (
    <>
      <PageTop page="tours" />
      <section className="sec" data-list="trips"><div className="wrap">
        <div className="bar"><div className="tabs" role="group" aria-label="Kind of trip">
          {[null, ...types].map(t => <button key={t ?? 'all'} aria-pressed={t === type} onClick={() => choose(t)}>{t ? typeNames[t] : 'All'}</button>)}</div>
          <input type="search" value={find} onChange={e => setFind(e.target.value)} placeholder="Search a place or sight" aria-label="Search trips" /></div>
        <p className="count" role="status">{list.length} {list.length === 1 ? 'trip' : 'trips'}</p>
        <div className="grid">{list.map(t => <TripCard key={t.id} t={t} />)}</div>
        {!list.length && <p className="none">Nothing matches that search. <Link className="link" to="/contact">Ask us about it</Link>, we may still be able to plan it.</p>}
      </div></section>
    </>
  );
}

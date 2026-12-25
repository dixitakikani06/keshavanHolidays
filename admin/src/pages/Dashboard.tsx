import { Link } from 'react-router';
import { useAuth } from '../auth';
import { statuses, type Dashboard as Data } from '../types';
import { useLoad, Waiting, when } from '../ui';

export default function Dashboard() {
  const { me } = useAuth();
  const { data: d, error, reload } = useLoad<Data>('/dashboard');
  if (!d) return <Waiting error={error} retry={reload} />;
  const most = Math.max(1, ...d.topDestinations.map(t => t.count));
  return (
    <>
      <div className="head"><div><h1>Hello, {me!.displayName}</h1><p>{d.enquiries.New ? `${d.enquiries.New} new ${d.enquiries.New === 1 ? 'enquiry is' : 'enquiries are'} waiting for a reply.` : 'Every enquiry has been picked up.'}</p></div>
        <Link className="b main" to="/trips/new">Add trip</Link></div>
      <ul className="tiles">{statuses.map(s => <li key={s} className={s === 'New' && d.enquiries.New ? 'hot' : ''}><Link to={'/enquiries?status=' + s}><b>{d.enquiries[s]}</b>{s}</Link></li>)}</ul>
      <div className="cols">
        <section className="card"><div className="cardhead"><h2>Latest enquiries</h2><Link to="/enquiries">See all</Link></div>
          {!d.recent.length ? <p className="muted">Enquiries from the website will appear here.</p> :
            <ul className="recent">{d.recent.map(e => <li key={e.id}><Link to={'/enquiries?open=' + e.id}><b>{e.name}</b><span>{e.destination ?? 'Not decided yet'}{e.travelMonth && `, ${e.travelMonth}`}</span><time>{when(e.createdAt)}</time><em className={'st ' + e.status}>{e.status}</em></Link></li>)}</ul>}</section>
        <div>
          <section className="card"><h2>Most asked for</h2>{!d.topDestinations.length ? <p className="muted">This fills in as enquiries arrive.</p> :
            <ol className="top5">{d.topDestinations.map(t => <li key={t.name}><span>{t.name}</span><b>{t.count}</b><i style={{ width: `${(t.count / most) * 100}%` }} /></li>)}</ol>}</section>
          <section className="card"><h2>On the website</h2><dl className="facts"><div><dt>Trips</dt><dd>{d.publishedTrips}</dd></div>{d.hiddenTrips > 0 && <div><dt>Hidden trips</dt><dd>{d.hiddenTrips}</dd></div>}<div><dt>Reviews</dt><dd>{d.reviews}</dd></div><div><dt>Team members</dt><dd>{d.teamMembers}</dd></div><div><dt>Enquiries, last 30 days</dt><dd>{d.last30Days}</dd></div></dl></section>
        </div>
      </div>
    </>
  );
}

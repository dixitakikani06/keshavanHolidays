import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { api, problem } from '../api';
import { statuses, type Enquiry, type Status } from '../types';
import { Area, Confirm, Dialog, Field, useLoad, useToast, Waiting, when } from '../ui';

const changed = () => dispatchEvent(new Event('enquiries-changed'));

function Detail({ e, onClose, onSaved }: { e: Enquiry; onClose: () => void; onSaved: () => void }) {
  const [status, setStatus] = useState(e.status), [notes, setNotes] = useState(e.staffNotes ?? '');
  const [busy, setBusy] = useState(false), [asking, setAsking] = useState(false);
  const toast = useToast();
  const run = async (f: () => Promise<unknown>, text: string) => {
    setBusy(true);
    try { await f(); toast(text); changed(); onSaved(); } catch (x) { toast(problem(x), true); setBusy(false); setAsking(false); }
  };
  const digits = e.phone.replace(/\D/g, ''), wa = digits.length === 10 ? '91' + digits : digits;
  const rows: [string, string | null][] = [['Destination', e.destination ?? 'Not decided yet'], ['Travel month', e.travelMonth ?? 'Flexible'], ['Travellers', e.travellers], ['Phone', e.phone], ['Email', e.email], ['Sent from', e.source], ['Received', when(e.createdAt)]];
  return (
    <Dialog title={e.name} onClose={onClose}><div className="body">
      <div className="row"><a className="b main" href={'tel:' + e.phone.replace(/[^\d+]/g, '')}>Call</a><a className="b" href={'https://wa.me/' + wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>{e.email && <a className="b" href={'mailto:' + e.email}>Email</a>}</div>
      <dl className="facts">{rows.map(([k, x]) => x && <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>
      {e.message && <blockquote>{e.message}</blockquote>}
      <div className="stack"><Field label="Status"><select value={status} onChange={x => setStatus(x.target.value as Status)}>{statuses.map(s => <option key={s}>{s}</option>)}</select></Field>
        <Area label="Notes for your team" rows={3} maxLength={2000} value={notes} onText={setNotes} /></div>
      <div className="row between"><button className="b quiet" onClick={() => setAsking(true)}>Delete enquiry</button><button className="b main" disabled={busy} onClick={() => run(() => api(`/enquiries/${e.id}`, 'PUT', { status, staffNotes: notes }), 'Enquiry updated')}>Save</button></div>
    </div>{asking && <Confirm title="Delete this enquiry?" text={`The details from ${e.name} will be deleted for good.`} yes="Delete enquiry" busy={busy} onNo={() => setAsking(false)} onYes={() => run(() => api(`/enquiries/${e.id}`, 'DELETE'), 'Enquiry deleted')} />}</Dialog>
  );
}

export default function Enquiries() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? '', page = Number(params.get('page')) || 1, openId = Number(params.get('open'));
  const [find, setFind] = useState(''), [search, setSearch] = useState('');
  useEffect(() => { const t = setTimeout(() => setSearch(find.trim()), 300); return () => clearTimeout(t); }, [find]);
  const q = new URLSearchParams({ page: String(page), ...(status && { status }), ...(search && { search }) });
  const { data, error, reload } = useLoad<{ items: Enquiry[]; total: number; pageSize: number }>('/enquiries?' + q);
  const go = (c: Record<string, string>) => { const n = new URLSearchParams(params); for (const [k, x] of Object.entries(c)) if (x) n.set(k, x); else n.delete(k); setParams(n, { replace: true }); };
  const open = data?.items.find(e => e.id === openId), pages = data ? Math.ceil(data.total / data.pageSize) : 1;
  return (
    <>
      <div className="head"><div><h1>Enquiries</h1><p>Everyone who filled in a form on the website.</p></div></div>
      <div className="tools"><div className="seg">{['', ...statuses].map(s => <button key={s} aria-pressed={s === status} onClick={() => go({ status: s, page: '' })}>{s || 'All'}</button>)}</div>
        <input type="search" placeholder="Search name, phone or place" aria-label="Search enquiries" value={find} onChange={e => { setFind(e.target.value); go({ page: '' }); }} /></div>
      {!data ? <Waiting error={error} retry={reload} /> : !data.items.length ? <div className="empty"><p>{status || search ? 'No enquiries match.' : 'No enquiries yet. They appear here as soon as a visitor sends the form.'}</p></div> : <>
        <ul className="list enqs">{data.items.map(e => <li key={e.id}><button onClick={() => go({ open: String(e.id) })}><b>{e.name}</b><span>{e.destination ?? 'Not decided yet'}{e.travelMonth && `, ${e.travelMonth}`}</span><span>{e.phone}</span><time>{when(e.createdAt)}</time><em className={'st ' + e.status}>{e.status}</em></button></li>)}</ul>
        {pages > 1 && <div className="row end"><button className="b" disabled={page < 2} onClick={() => go({ page: String(page - 1) })}>Newer</button><span>Page {page} of {pages}</span><button className="b" disabled={page >= pages} onClick={() => go({ page: String(page + 1) })}>Older</button></div>}</>}
      {open && <Detail key={open.id} e={open} onClose={() => go({ open: '' })} onSaved={() => { go({ open: '' }); reload(); }} />}
    </>
  );
}

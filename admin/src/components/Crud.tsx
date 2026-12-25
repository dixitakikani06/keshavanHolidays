import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useBlocker, useNavigate, useParams } from 'react-router';
import { api, ApiError, problem } from '../api';
import type { Item } from '../types';
import { Confirm, useLoad, useToast, Waiting } from '../ui';
import Preview, { type View } from './Preview';

export interface FormProps<T> { v: T; set: (change: Partial<T>) => void; errors: Record<string, string> }
export interface Kind<T extends Item> {
  path: string; name: string; plural: string; intro: string; blank: Omit<T, 'id'>;
  title: (t: T) => string; detail: (t: T) => string; photo: (t: T) => string | null; badge?: (t: T) => string | null;
  /** Gaps in the form that would make the preview misleading. */
  missing: (t: T) => Record<string, string>;
  views: (t: T, removing: boolean) => View[];
  toDraft?: (t: T) => T;
  filter?: { all: string; options: [string, string][]; of: (t: T) => string };
  Form: (p: FormProps<T>) => ReactNode;
}
const NEW = -1;

export function CrudList<T extends Item>({ kind }: { kind: Kind<T> }) {
  const { data, setData, error, reload } = useLoad<T[]>('/' + kind.path);
  const [find, setFind] = useState('');
  const [group, setGroup] = useState('');
  const [removing, setRemoving] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const list = (data ?? []).filter(t => (!group || kind.filter!.of(t) === group) && `${kind.title(t)} ${kind.detail(t)}`.toLowerCase().includes(find.trim().toLowerCase()));

  async function move(i: number, by: number) {
    const a = list[i], b = list[i + by], before = data!;
    const next = [...before], x = next.indexOf(a), y = next.indexOf(b);
    next.splice(x, 1); next.splice(y, 0, a);
    setData(next); setBusy(true);
    try { await api(`/${kind.path}/order`, 'PUT', next.map(t => t.id)); }
    catch (e) { setData(before); toast(problem(e), true); }
    setBusy(false);
  }
  async function remove() {
    setBusy(true);
    try { await api(`/${kind.path}/${removing!.id}`, 'DELETE'); setData(data!.filter(t => t.id !== removing!.id)); toast(`${kind.title(removing!)} removed`); setRemoving(null); }
    catch (e) { toast(problem(e), true); }
    setBusy(false);
  }
  return (
    <>
      <div className="head"><div><h1>{kind.plural}</h1><p>{kind.intro}</p></div><Link className="b main" to="new">Add {kind.name}</Link></div>
      {!data ? <Waiting error={error} retry={reload} /> : <>
        <div className="tools">
          {kind.filter && <div className="seg">{[['', kind.filter.all], ...kind.filter.options].map(([k, l]) => <button key={k} aria-pressed={k === group} onClick={() => setGroup(k)}>{l}</button>)}</div>}
          {data.length > 6 && <input type="search" placeholder={`Search ${kind.plural.toLowerCase()}`} aria-label={`Search ${kind.plural.toLowerCase()}`} value={find} onChange={e => setFind(e.target.value)} />}
        </div>
        {!list.length ? <div className="empty"><p>{data.length ? 'Nothing matches that search.' : `No ${kind.plural.toLowerCase()} yet. Add the first one to show it on the site.`}</p></div> :
          <ul className="list">{list.map((t, i) => (
            <li key={t.id}>
              {kind.photo(t) ? <img src={kind.photo(t)!} alt="" loading="lazy" /> : <div className="noimg" aria-hidden="true">{kind.title(t)[0]}</div>}
              <div className="info"><Link to={String(t.id)}><b>{kind.title(t)}</b></Link><span>{kind.detail(t)}</span></div>
              <div className="tags">{kind.badge?.(t) && <em>{kind.badge(t)}</em>}{!t.isPublished && <em className="off">Hidden</em>}</div>
              <div className="acts">
                <button className="ic" aria-label={`Move ${kind.title(t)} up`} disabled={!i || busy || !!find} onClick={() => move(i, -1)}>↑</button>
                <button className="ic" aria-label={`Move ${kind.title(t)} down`} disabled={i === list.length - 1 || busy || !!find} onClick={() => move(i, 1)}>↓</button>
                <Link className="b" to={String(t.id)}>Edit</Link><button className="b quiet" onClick={() => setRemoving(t)}>Remove</button>
              </div>
            </li>))}</ul>}
      </>}
      {removing && <Preview title={`The site without “${kind.title(removing)}”`} danger yes={`Remove ${kind.name}`} busy={busy}
        note="This is how the site will look. Removing cannot be undone. To keep it for later, edit it and switch off “Show on the website”."
        views={kind.views(removing, true)} draft={{ kind: kind.path, action: 'delete', item: removing }} onYes={remove} onClose={() => setRemoving(null)} />}
    </>
  );
}

export function CrudEdit<T extends Item>({ kind }: { kind: Kind<T> }) {
  const { id = 'new' } = useParams();
  const isNew = id === 'new';
  const nav = useNavigate(), toast = useToast();
  const [v, setV] = useState<T | null>(isNew ? ({ ...kind.blank, id: NEW } as T) : null);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState<T | null>(null);
  const [busy, setBusy] = useState(false);
  const leaving = useRef(false), form = useRef<HTMLFormElement>(null);
  const load = () => { setError(''); api<T>(`/${kind.path}/${id}`).then(setV, e => setError(problem(e))); };
  useEffect(() => { if (!isNew) load(); }, [id]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);
  const block = useBlocker(({ currentLocation: a, nextLocation: b }) => dirty && !leaving.current && a.pathname !== b.pathname);
  if (!v) return <Waiting error={error} retry={load} />;

  const complete = () => {
    const e = kind.missing(v);
    setErrors(e);
    if (!Object.keys(e).length) return true;
    toast('Fill in the marked fields first.', true);
    setTimeout(() => form.current?.querySelector('.bad')?.scrollIntoView({ block: 'center' }));
    return false;
  };
  async function save() {
    if (!v || !complete()) { setPreview(null); return; }
    setBusy(true);
    try {
      await api(`/${kind.path}${isNew ? '' : '/' + v.id}`, isNew ? 'POST' : 'PUT', v);
      leaving.current = true;
      toast(v.isPublished ? 'Saved. It is live on the website.' : 'Saved. It is hidden from visitors.');
      nav('/' + kind.path);
    } catch (e) {
      setPreview(null); setBusy(false);
      if (e instanceof ApiError) setErrors(e.fields);
      toast(problem(e), true);
    }
  }
  return (
    <>
      <Link className="back" to={'/' + kind.path}>← {kind.plural}</Link>
      <div className="head"><h1>{isNew ? `Add ${kind.name}` : kind.title(v)}</h1></div>
      <form ref={form} className="card" noValidate onSubmit={(e: FormEvent) => { e.preventDefault(); if (complete()) setPreview(kind.toDraft ? kind.toDraft(v) : v); }}>
        <div className="fields">{kind.Form({ v, errors, set: c => { setV({ ...v, ...c }); setErrors(e => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in c)))); setDirty(true); } })}</div>
        <div className="bar"><p>{dirty ? 'You have changes that are not saved yet.' : 'No changes yet.'}</p>
          <button type="button" className="b" disabled={busy} onClick={save}>Save without preview</button><button className="b main" disabled={busy}>Preview</button></div>
      </form>
      {preview && <Preview title="Preview before saving" yes="Save to website" busy={busy} views={kind.views(preview, false)} draft={{ kind: kind.path, action: 'save', item: preview }} onYes={save} onClose={() => setPreview(null)}
        note={preview.isPublished ? undefined : '“Show on the website” is off, so visitors will not see this.'} />}
      {block.state === 'blocked' && <Confirm title="Leave without saving?" text="Your changes will be lost." yes="Leave" onYes={() => block.proceed()} onNo={() => block.reset()} />}
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router';
import { api, problem } from '../api';
import PhotoPicker from '../components/PhotoPicker';
import Preview from '../components/Preview';
import type { ContentField } from '../types';
import { Area, Confirm, Text, useLoad, useToast, Waiting } from '../ui';

const paths: Record<string, string> = { Home: '/', Tours: '/tours', 'Custom trip': '/custom-trip', Services: '/services', 'About us': '/about', Contact: '/contact' };

export default function Content() {
  const { data, setData, error, reload } = useLoad<ContentField[]>('/content');
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [page, setPage] = useState('Home');
  const [preview, setPreview] = useState(false), [busy, setBusy] = useState(false);
  const last = useRef(''), toast = useToast();
  const dirty = Object.keys(edits).length > 0;
  useEffect(() => { const w = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); }; addEventListener('beforeunload', w); return () => removeEventListener('beforeunload', w); }, [dirty]);
  const block = useBlocker(({ currentLocation: a, nextLocation: b }) => dirty && a.pathname !== b.pathname);
  if (!data) return <Waiting error={error} retry={reload} />;
  const set = (f: ContentField, v: string) => { last.current = f.key; setEdits(e => { const n = { ...e, [f.key]: v }; if (v === f.value) delete n[f.key]; return n; }); };
  const focus = edits[last.current] !== undefined ? last.current : Object.keys(edits)[0] ?? '';
  const home = data.find(f => f.key === focus)?.page ?? page;
  async function save() {
    setBusy(true);
    try { await api('/content', 'PUT', edits); setData(data!.map(f => ({ ...f, value: (edits[f.key] ?? f.value).trim() }))); setEdits({}); toast('Saved. The website is updated.'); }
    catch (e) { toast(problem(e), true); }
    setPreview(false); setBusy(false);
  }
  return (
    <>
      <div className="head"><div><h1>Pages and photos</h1><p>Change any title, text or photo on the website, and your contact details.</p></div></div>
      <div className="tools"><div className="seg">{Object.keys(paths).map(p => <button key={p} aria-pressed={p === page} onClick={() => setPage(p)}>{p}{data.some(f => f.page === p && edits[f.key] !== undefined) && ' •'}</button>)}</div></div>
      <form className="card" onSubmit={e => { e.preventDefault(); setPreview(true); }}>
        <div className="fields">{data.filter(f => f.page === page).map(f => {
          const value = edits[f.key] ?? f.value;
          return f.kind === 'Photo' ? <PhotoPicker key={f.key} label={f.label} value={value} onValue={v => set(f, v)} />
            : f.kind === 'Paragraph' ? <Area key={f.key} label={f.label} rows={3} maxLength={4000} value={value} onText={v => set(f, v)} />
            : <Text key={f.key} full label={f.label} maxLength={300} value={value} hint={f.kind === 'Link' ? 'Paste the full link, starting with https://' : undefined} onText={v => set(f, v)} />;
        })}</div>
        <div className="bar"><p>{dirty ? `${Object.keys(edits).length} ${Object.keys(edits).length === 1 ? 'change' : 'changes'} not saved yet.` : 'No changes yet.'}</p>
          <button type="button" className="b" disabled={!dirty || busy} onClick={() => setEdits({})}>Undo all</button><button type="button" className="b" disabled={!dirty || busy} onClick={save}>Save without preview</button><button className="b main" disabled={!dirty || busy}>Preview</button></div>
      </form>
      {preview && <Preview title="Preview before saving" yes="Save to website" busy={busy} onYes={save} onClose={() => setPreview(false)} draft={{ kind: 'content', values: edits, focus }}
        views={[home, ...new Set(data.filter(f => edits[f.key] !== undefined).map(f => f.page))].filter((p, i, a) => a.indexOf(p) === i).map(p => [p, paths[p]])} />}
      {block.state === 'blocked' && <Confirm title="Leave without saving?" text="Your changes will be lost." yes="Leave" onYes={() => block.proceed()} onNo={() => block.reset()} />}
    </>
  );
}

import { useRef, useState } from 'react';
import { api, problem } from '../api';
import type { Media } from '../types';
import { Confirm, Dialog, useLoad, useToast, Waiting } from '../ui';

export function Library({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const { data, setData, error, reload } = useLoad<Media[]>('/media');
  const [busy, setBusy] = useState(false);
  const [remove, setRemove] = useState<Media | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const toast = useToast();
  async function upload(f?: File) {
    if (!f) return;
    if (f.size > 12_000_000) { toast('That photo is over 12 MB. Choose a smaller one.', true); return; }
    setBusy(true);
    const form = new FormData();
    form.append('file', f);
    try { const m = await api<Media>('/media', 'POST', form); onPick(m.url); }
    catch (e) { toast(problem(e), true); }
    finally { setBusy(false); if (file.current) file.current.value = ''; }
  }
  async function del() {
    try { await api(`/media/${remove!.id}`, 'DELETE'); setData(data!.filter(m => m.id !== remove!.id)); toast('Photo deleted'); }
    catch (e) { toast(problem(e), true); }
    setRemove(null);
  }
  return (
    <Dialog title="Choose a photo" wide onClose={onClose}>
      <div className="body">
        <div className="row"><button type="button" className="b main" disabled={busy} onClick={() => file.current!.click()}>{busy ? 'Uploading…' : 'Upload from this device'}</button><span className="muted">JPG, PNG or WebP, up to 12 MB. We resize it for you.</span>
          <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e => upload(e.target.files?.[0])} /></div>
        {!data ? <Waiting error={error} retry={reload} /> : <ul className="library">{data.map(m => (
          <li key={m.id}><button type="button" onClick={() => onPick(m.url)} aria-label={'Use ' + m.originalName}><img src={m.url} alt="" loading="lazy" /></button>
            <button type="button" className="x small" aria-label={'Delete ' + m.originalName} onClick={() => setRemove(m)}>×</button><span>{m.originalName}</span></li>))}</ul>}
      </div>
      {remove && <Confirm title="Delete this photo?" text={`${remove.originalName} will be deleted for good. Photos that are in use on the site cannot be deleted.`} yes="Delete photo" onYes={del} onNo={() => setRemove(null)} />}
    </Dialog>
  );
}

export default function PhotoPicker({ label, value, onValue, error, optional, focus }: { label: string; value: string | null; onValue: (url: string) => void; error?: string; optional?: boolean; focus?: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={'field full' + (error ? ' bad' : '')}><span>{label}</span>
      <div className="photo">{value ? <img src={value} alt="" style={{ objectPosition: `${focus ?? 50}% 50%` }} /> : <div className="none">No photo yet</div>}
        <div><button type="button" className="b" onClick={() => setOpen(true)}>{value ? 'Change photo' : 'Add photo'}</button>
          {optional && value && <button type="button" className="b quiet" onClick={() => onValue('')}>Remove photo</button>}</div></div>
      {error && <small className="err" role="alert">{error}</small>}
      {open && <Library onClose={() => setOpen(false)} onPick={u => { onValue(u); setOpen(false); }} />}
    </div>
  );
}

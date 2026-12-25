import { useEffect, useRef, useState } from 'react';
import { Dialog } from '../ui';

const site: string = (import.meta.env.VITE_SITE_URL || location.origin).replace(/\/$/, '');
export type View = [label: string, path: string];

/** Shows the real website with the unsaved change laid over it. */
export default function Preview({ title, note, views, draft, yes, danger, busy, onYes, onClose }: {
  title: string; note?: string; views: View[]; draft: unknown; yes: string; danger?: boolean; busy: boolean; onYes: () => void; onClose: () => void;
}) {
  const [path, setPath] = useState(views[0][1]);
  const [phone, setPhone] = useState(false);
  const [ready, setReady] = useState(false);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const frame = useRef<HTMLIFrameElement>(null), stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== new URL(site).origin || e.source !== frame.current?.contentWindow || e.data?.type !== 'keshvam-ready') return;
      frame.current!.contentWindow!.postMessage({ type: 'keshvam-draft', draft }, new URL(site).origin);
      setReady(true);
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, [draft]);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    o.observe(stage.current!);
    return () => o.disconnect();
  }, []);

  const w = phone ? 390 : 1360, scale = Math.min(1, box.w / w), h = scale ? box.h / scale : 0;
  const [p, hash] = path.split('#');
  const src = `${site}${p}${p.includes('?') ? '&' : '?'}preview=1${hash ? '#' + hash : ''}`;
  const pick = (v: string) => { if (v !== path) { setReady(false); setPath(v); } };
  return (
    <Dialog title={title} wide onClose={onClose}>
      <div className="pv-bar">
        <div className="seg">{views.map(([l, v]) => <button type="button" key={v} aria-pressed={v === path} onClick={() => pick(v)}>{l}</button>)}</div>
        <div className="seg">{[false, true].map(x => <button type="button" key={String(x)} aria-pressed={x === phone} onClick={() => setPhone(x)}>{x ? 'Phone' : 'Computer'}</button>)}</div>
      </div>
      <div className="pv-stage" ref={stage}>
        {box.w > 0 && <iframe key={src} ref={frame} title="Website preview" src={src} style={{ width: w, height: h, transform: `scale(${scale})`, left: (box.w - w * scale) / 2 }} />}
        {!ready && <p className="pv-wait" role="status">Opening the preview…</p>}
      </div>
      <footer className="pv-foot"><p>{note ?? 'Only you can see this. Visitors see it after you save.'}</p>
        <div className="row"><button type="button" className="b" onClick={onClose}>{danger ? 'Keep it' : 'Keep editing'}</button><button type="button" className={'b ' + (danger ? 'danger' : 'main')} disabled={busy} onClick={onYes}>{busy ? 'Working…' : yes}</button></div></footer>
    </Dialog>
  );
}

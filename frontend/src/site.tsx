import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getSite } from './api';
import { applyDraft, listenForDraft, showDraft, type Draft } from './preview';
import type { Site } from './types';

interface Value extends Site {
  draft: Draft | null;
  /** Editable text: <h2 {...text('home.placesTitle')} /> */
  text: (key: string) => { children: string; 'data-k': string };
  /** Editable photo: <img {...photo('tours.photo')} alt="" /> */
  photo: (key: string) => { src: string; 'data-k': string };
}
const Ctx = createContext<Value>(null!);
export const useSite = () => useContext(Ctx);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [site, setSite] = useState<Site | null>(null);
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const load = () => { setFailed(false); getSite().then(setSite, () => setFailed(true)); };
  useEffect(load, []);
  useEffect(() => (site ? listenForDraft(setDraft) : undefined), [site]);
  useEffect(() => {
    if (!draft) return;
    // Wait for the page and its photos to take their place before scrolling to the change.
    const t = [80, 700].map(ms => setTimeout(() => showDraft(draft), ms));
    let r = 0;
    const again = () => { clearTimeout(r); r = window.setTimeout(() => showDraft(draft), 250); }; // computer / phone switch
    addEventListener('resize', again);
    return () => { t.forEach(clearTimeout); clearTimeout(r); removeEventListener('resize', again); };
  }, [draft]);

  const value = useMemo<Value | null>(() => {
    if (!site) return null;
    const s = applyDraft(site, draft), get = (k: string) => s.content[k] ?? '';
    return { ...s, draft, text: k => ({ children: get(k), 'data-k': k }), photo: k => ({ src: get(k), 'data-k': k }) };
  }, [site, draft]);

  if (failed) return (
    <div className="boot"><img src="/logo/logo-dark.svg" alt="Keshvam Holidays" />
      <p>We could not load the site. Check your connection and try again.</p>
      <button className="btn" onClick={load}>Try again</button></div>
  );
  if (!value) return <div className="boot" role="status" aria-label="Loading"><img className="pulse" src="/logo/mark-dark.svg" alt="" /></div>;
  return <Ctx value={value}>{children}</Ctx>;
}

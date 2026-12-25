import type { Member, Review, Service, Site, Trip } from './types';

/**
 * Preview mode. The admin opens this site in a frame with ?preview=1 and posts a draft.
 * The draft is laid over the live data in this browser only; nothing is saved.
 */
type Visible = { isPublished: boolean };
export type Draft =
  | { kind: 'trips'; action: 'save' | 'delete'; item: Trip }
  | { kind: 'reviews'; action: 'save' | 'delete'; item: Review & Visible }
  | { kind: 'services'; action: 'save' | 'delete'; item: Service & Visible }
  | { kind: 'team'; action: 'save' | 'delete'; item: Member & Visible }
  | { kind: 'content'; values: Record<string, string>; focus: string };

export const isPreview = window.parent !== window && new URLSearchParams(location.search).has('preview');
const adminOrigin: string = import.meta.env.VITE_ADMIN_ORIGIN || location.origin;

export function listenForDraft(onDraft: (d: Draft) => void) {
  if (!isPreview) return () => {};
  const on = (e: MessageEvent) => {
    if (e.origin === adminOrigin && e.source === window.parent && e.data?.type === 'keshvam-draft') onDraft(e.data.draft);
  };
  addEventListener('message', on);
  window.parent.postMessage({ type: 'keshvam-ready' }, adminOrigin);
  return () => removeEventListener('message', on);
}

function lay<T extends { id: number }>(list: T[], action: 'save' | 'delete', item: T & Visible): T[] {
  if (action === 'delete' || !item.isPublished) return list.filter(x => x.id !== item.id);
  return list.some(x => x.id === item.id) ? list.map(x => (x.id === item.id ? item : x)) : [...list, item];
}

export function applyDraft(site: Site, d: Draft | null): Site {
  if (!d) return site;
  switch (d.kind) {
    case 'content': return { ...site, content: { ...site.content, ...d.values } };
    case 'trips': return { ...site, trips: lay(site.trips, d.action, d.item) };
    case 'reviews': return { ...site, reviews: lay(site.reviews, d.action, d.item) };
    case 'services': return { ...site, services: lay(site.services, d.action, d.item) };
    case 'team': return { ...site, team: lay(site.team, d.action, d.item) };
  }
}

/** Brings the edited part into view and outlines it. */
export function showDraft(d: Draft) {
  document.querySelectorAll('.kh-focus').forEach(x => x.classList.remove('kh-focus'));
  const key = d.kind === 'content' ? d.focus : `${d.kind}-${d.item.id}`;
  const el = document.querySelector<HTMLElement>(`[data-k="${CSS.escape(key)}"]`);
  if (!el) {
    if (d.kind !== 'content') document.querySelector(`[data-list="${d.kind}"]`)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    return;
  }
  el.classList.add('kh-focus');
  const beat = el.closest('.beat'), hero = el.closest<HTMLElement>('.hero');
  if (beat && hero) scrollTo({ top: (hero.offsetHeight - innerHeight) * (beat.matches('.b2') ? 0.42 : beat.matches('.b3') ? 0.75 : 0), behavior: 'instant' });
  else el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
}

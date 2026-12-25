import type { ReactNode } from 'react';
import type { Kind } from './components/Crud';
import PhotoPicker from './components/PhotoPicker';
import { typeNames, type Member, type Review, type Service, type Trip, type TripType } from './types';
import { Area, Field, Switch, Text } from './ui';

const need = (rules: [string, unknown, string][]) => Object.fromEntries(rules.filter(([, ok]) => !ok).map(([k, , m]) => [k, m]));
const num = (s: string) => (s === '' ? null : Number(s));
const show = (value: boolean, onValue: (v: boolean) => void) => <Switch label="Show on the website" hint="Switch off to keep it here without visitors seeing it." value={value} onValue={onValue} />;
const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function Rows<R>({ label, rows, blank, add, onRows, children }: { label: string; rows: R[]; blank: R; add: string; onRows: (r: R[]) => void; children: (r: R, set: (c: Partial<R>) => void, i: number) => ReactNode }) {
  return (
    <fieldset className="rows"><legend>{label}</legend>
      {rows.map((r, i) => <div className="rowitem" key={i}><div className="fields">{children(r, c => onRows(rows.map((x, n) => (n === i ? { ...x, ...c } : x))), i)}</div>
        <button type="button" className="x" aria-label={`Remove row ${i + 1}`} onClick={() => onRows(rows.filter((_, n) => n !== i))}>×</button></div>)}
      <button type="button" className="b" onClick={() => onRows([...rows, blank])}>{add}</button>
    </fieldset>
  );
}

export const trips: Kind<Trip> = {
  path: 'trips', name: 'trip', plural: 'Trips', intro: 'Every trip gets its own page. The order here is the order on the site.',
  blank: { slug: '', title: '', type: 'International', summary: '', description: '', note: '', photo: '', photoFocus: 50, nights: null, startCity: '', endCity: '', price: null, isFeatured: false, isPublished: true, days: [], inclusions: [], photos: [] },
  title: t => t.title, detail: t => t.summary, photo: t => t.photo, badge: t => typeNames[t.type],
  filter: { all: 'All', options: Object.entries(typeNames), of: t => t.type },
  missing: t => need([['title', t.title.trim(), 'Add a title.'], ['summary', t.summary.trim(), 'Add a short line.'], ['photo', t.photo, 'Add a main photo.'],
    ['days', t.days.every(d => d.title.trim()), 'Give every day a title, or remove the empty day.'], ['inclusions', t.inclusions.every(d => d.text.trim()), 'Fill in or remove the empty line.']]),
  toDraft: t => ({ ...t, slug: t.slug || slugify(t.title) || 'new-trip' }),
  views: (t, removing) => [
    ...(removing || !t.isPublished ? [] : [['Trip page', '/trips/' + t.slug] as [string, string]]),
    ['Tours page', '/tours?type=' + t.type], ...(t.type === 'Custom' ? [['Custom trip page', '/custom-trip'] as [string, string]] : []), ['Home', '/#places']],
  Form: ({ v, set, errors: e }) => <>
    <Field label="Type of trip"><select value={v.type} onChange={x => set({ type: x.target.value as TripType })}>{Object.entries(typeNames).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Field>
    <Text label="Title" value={v.title} maxLength={120} error={e.title} placeholder="Kerala" onText={title => set({ title })} />
    <Text full label="Short line" hint="Shown under the title on cards." value={v.summary} maxLength={200} error={e.summary} placeholder="Backwaters, Munnar, Kovalam" onText={summary => set({ summary })} />
    <PhotoPicker label="Main photo" value={v.photo} error={e.photo} focus={v.photoFocus} onValue={photo => set({ photo })} />
    <Field full label="Which part of the photo to keep in view" hint="Slide left or right until the subject sits inside the frame above."><input type="range" min={0} max={100} value={v.photoFocus} onChange={x => set({ photoFocus: +x.target.value })} /></Field>
    <Area label="About the trip" hint="Leave an empty line between paragraphs." value={v.description ?? ''} maxLength={4000} onText={description => set({ description })} />
    <Text label="Nights" type="number" min={0} max={90} value={v.nights ?? ''} error={e.nights} onText={x => set({ nights: num(x) })} />
    <Text label="Price from (₹)" type="number" min={0} hint="Leave empty to show “On request”." value={v.price ?? ''} error={e.price} onText={x => set({ price: num(x) })} />
    <Text label="Starts in" value={v.startCity ?? ''} maxLength={80} onText={startCity => set({ startCity })} />
    <Text label="Ends in" value={v.endCity ?? ''} maxLength={80} onText={endCity => set({ endCity })} />
    <Rows label="Day by day" rows={v.days} blank={{ title: '', text: '' }} add="Add a day" onRows={days => set({ days })}>{(d, s, i) => <>
      <Text full label={`Day ${i + 1} title`} value={d.title} maxLength={150} onText={title => s({ title })} /><Area label="What happens" rows={2} value={d.text} maxLength={1500} onText={text => s({ text })} /></>}</Rows>
    {e.days && <p className="err full bad">{e.days}</p>}
    <Rows label="Included and not included" rows={v.inclusions} blank={{ text: '', isIncluded: true }} add="Add a line" onRows={inclusions => set({ inclusions })}>{(d, s) => <>
      <Text label="Item" value={d.text} maxLength={200} onText={text => s({ text })} />
      <Field label="In the price?"><select value={d.isIncluded ? 'y' : 'n'} onChange={x => s({ isIncluded: x.target.value === 'y' })}><option value="y">Included</option><option value="n">Not included</option></select></Field></>}</Rows>
    {e.inclusions && <p className="err full bad">{e.inclusions}</p>}
    <fieldset className="rows"><legend>More photos</legend>
      {v.photos.map((p, i) => <div className="rowitem" key={i}><div className="fields"><PhotoPicker label={`Photo ${i + 1}`} value={p.url} onValue={url => set({ photos: v.photos.map((x, n) => (n === i ? { ...x, url } : x)) })} />
        <Text full label="Describe the photo" hint="Read aloud to visitors who cannot see it." value={p.alt} maxLength={200} onText={alt => set({ photos: v.photos.map((x, n) => (n === i ? { ...x, alt } : x)) })} /></div>
        <button type="button" className="x" aria-label={`Remove photo ${i + 1}`} onClick={() => set({ photos: v.photos.filter((_, n) => n !== i) })}>×</button></div>)}
      <PhotoPicker label="Add another photo" value={null} onValue={url => set({ photos: [...v.photos, { url, alt: '' }] })} />
    </fieldset>
    <Text full label="Notice at the top of the trip page (optional)" value={v.note ?? ''} maxLength={300} onText={note => set({ note })} />
    <Text full label="Web address (optional)" hint={`The page will be /trips/${slugify(v.slug || v.title) || '…'}`} value={v.slug} maxLength={140} onText={slug => set({ slug })} />
    <Switch label="Show on the home page" hint="Puts it in the aeroplane windows." value={v.isFeatured} onValue={isFeatured => set({ isFeatured })} />
    {show(v.isPublished, isPublished => set({ isPublished }))}
  </>
};

export const reviews: Kind<Review> = {
  path: 'reviews', name: 'review', plural: 'Reviews', intro: 'Real words from your travellers. Ask before using someone’s name or photo.',
  blank: { customerName: '', tripName: '', quote: '', photo: '', isPublished: true },
  title: r => r.customerName, detail: r => r.quote, photo: r => r.photo, badge: r => r.tripName,
  missing: r => need([['customerName', r.customerName.trim(), 'Add the traveller’s name.'], ['tripName', r.tripName.trim(), 'Add where they went.'], ['quote', r.quote.trim(), 'Add their review.']]),
  views: () => [['Home', '/#reviews']],
  Form: ({ v, set, errors: e }) => <>
    <Text label="Traveller’s name" value={v.customerName} maxLength={100} error={e.customerName} onText={customerName => set({ customerName })} />
    <Text label="Where they went" value={v.tripName} maxLength={120} error={e.tripName} onText={tripName => set({ tripName })} />
    <Area label="Their review" value={v.quote} maxLength={1000} error={e.quote} onText={quote => set({ quote })} />
    <PhotoPicker label="Photo (optional)" optional value={v.photo} onValue={photo => set({ photo })} />
    {show(v.isPublished, isPublished => set({ isPublished }))}
  </>
};

const icons = { bag: 'Suitcase', plane: 'Aeroplane', passport: 'Passport', shield: 'Shield', hotel: 'Hotel bed', ship: 'Ship', people: 'People', support: 'Headset' };
export const services: Kind<Service> = {
  path: 'services', name: 'service', plural: 'Services', intro: 'The first five also appear on the home page.',
  blank: { title: '', summary: '', details: '', icon: 'bag', photo: '', isPublished: true },
  title: s => s.title, detail: s => s.summary, photo: s => s.photo,
  missing: s => need([['title', s.title.trim(), 'Add a title.'], ['summary', s.summary.trim(), 'Add a short line.']]),
  views: () => [['Services page', '/services'], ['Home', '/#services']],
  Form: ({ v, set, errors: e }) => <>
    <Text label="Title" value={v.title} maxLength={100} error={e.title} onText={title => set({ title })} />
    <Field label="Icon"><select value={v.icon} onChange={x => set({ icon: x.target.value })}>{Object.entries(icons).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Field>
    <Text full label="Short line" value={v.summary} maxLength={300} error={e.summary} onText={summary => set({ summary })} />
    <Area label="More detail" hint="Shown on the Services page." value={v.details ?? ''} maxLength={3000} onText={details => set({ details })} />
    <PhotoPicker label="Photo (optional)" optional value={v.photo} onValue={photo => set({ photo })} />
    {show(v.isPublished, isPublished => set({ isPublished }))}
  </>
};

export const team: Kind<Member> = {
  path: 'team', name: 'team member', plural: 'Team', intro: 'Shown on the About us page. The section appears once at least one person is visible.',
  blank: { name: '', role: '', bio: '', photo: '', isPublished: true },
  title: m => m.name, detail: m => m.role, photo: m => m.photo,
  missing: m => need([['name', m.name.trim(), 'Add a name.'], ['role', m.role.trim(), 'Add their role.']]),
  views: () => [['About us page', '/about']],
  Form: ({ v, set, errors: e }) => <>
    <Text label="Name" value={v.name} maxLength={100} error={e.name} onText={name => set({ name })} />
    <Text label="Role" value={v.role} maxLength={100} error={e.role} placeholder="Tour consultant" onText={role => set({ role })} />
    <Area label="A line or two about them (optional)" value={v.bio ?? ''} maxLength={600} onText={bio => set({ bio })} />
    <PhotoPicker label="Photo" optional value={v.photo} onValue={photo => set({ photo })} />
    {show(v.isPublished, isPublished => set({ isPublished }))}
  </>
};

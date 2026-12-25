import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ApiError, sendEnquiry } from '../api';
import { isPreview } from '../preview';
import { useSite } from '../site';
import type { EnquiryDraft } from '../types';
import { groupSizes, months, whatsapp } from '../util';
import TripOptions from './TripOptions';

export const emptyPlan: EnquiryDraft = { destination: '', travelMonth: '', travellers: '2' };
type Errors = Partial<Record<'name' | 'phone' | 'email', string>>;

function check(v: Record<string, string>): Errors {
  const e: Errors = {}, digits = v.phone.replace(/\D/g, '').length;
  if (!v.name.trim()) e.name = 'Please enter your name.';
  if (digits < 10 || digits > 15 || /[^\d\s+()-]/.test(v.phone.trim())) e.phone = 'Enter a number with at least 10 digits.';
  if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) e.email = 'That email address looks incomplete.';
  return e;
}

export default function EnquiryForm({ plan, onPlan, source, title = 'Trip enquiry' }: { plan?: EnquiryDraft; onPlan?: (p: EnquiryDraft) => void; source: string; title?: string }) {
  const { content: c, trips } = useSite();
  const [own, setOwn] = useState(emptyPlan);
  const p = plan ?? own, setP = onPlan ?? setOwn;
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [problem, setProblem] = useState('');
  const [chat, setChat] = useState('');
  const form = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state === 'sent') done.current?.focus(); }, [state]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (state === 'sending') return;
    const v = Object.fromEntries(new FormData(form.current!)) as Record<string, string>;
    const bad = check(v);
    setErrors(bad); setProblem('');
    const first = Object.keys(bad)[0];
    if (first) { (form.current!.elements.namedItem(first) as HTMLElement).focus(); return; }
    if (isPreview) { setProblem('This is a preview, so nothing was sent.'); return; }
    setState('sending');
    try {
      await sendEnquiry({ ...v, source });
      setChat(['Hello Keshvam Holidays, I have just sent an enquiry on your website.', 'Name: ' + v.name, v.destination && 'Destination: ' + v.destination, v.travelMonth && 'Travel month: ' + v.travelMonth, 'Travellers: ' + v.travellers].filter(Boolean).join('\n'));
      setState('sent');
    } catch (err) {
      setState('idle');
      const f = err instanceof ApiError ? err.fields : {};
      setErrors({ name: f.Name?.[0], phone: f.Phone?.[0], email: f.Email?.[0] });
      setProblem(err instanceof ApiError && err.status < 500 ? err.message : `Your enquiry was not sent. Please try again, or call ${c['contact.phone1']}.`);
    }
  }

  const field = (name: 'name' | 'phone' | 'email', label: string, props: object) => (
    <label className={'f' + (errors[name] ? ' bad' : '')}><span>{label}</span>
      <input name={name} aria-invalid={!!errors[name]} {...props} /><small className="err">{errors[name]}</small></label>
  );
  const set = (k: keyof EnquiryDraft) => (e: { target: { value: string } }) => setP({ ...p, [k]: e.target.value });

  if (state === 'sent') return (
    <div className="ticket sent" ref={done} tabIndex={-1} role="status">
      <header><h3>Enquiry received</h3><img src="/logo/mark-dark.svg" alt="" /></header>
      <div className="fields"><div className="f all"><h3>Thank you. Our team has your details.</h3>
        <p>We will call or message you to talk through the plan and the price.</p></div>
        <div className="tear">
          {c['contact.whatsapp'] && <a className="btn" href={whatsapp(c['contact.whatsapp'], chat)} target="_blank" rel="noopener">Continue on WhatsApp</a>}
          <button className="link asbtn" onClick={() => { setP(emptyPlan); setState('idle'); }}>Send another enquiry</button>
        </div></div>
    </div>
  );
  return (
    <form className="ticket" noValidate ref={form} onSubmit={submit}>
      <header><h3>{title}</h3><img src="/logo/mark-dark.svg" alt="" /></header>
      <div className="fields">
        {field('name', 'Your name', { autoComplete: 'name', maxLength: 100, required: true })}
        {field('phone', 'Mobile number', { type: 'tel', autoComplete: 'tel', placeholder: '+91', maxLength: 24, required: true })}
        {field('email', 'Email (optional)', { type: 'email', autoComplete: 'email', maxLength: 200 })}
        <label className="f"><span>Where to?</span><select name="destination" value={trips.some(t => t.title === p.destination) ? p.destination : ''} onChange={set('destination')}><TripOptions /></select></label>
        <label className="f"><span>Travel month</span><select name="travelMonth" value={p.travelMonth} onChange={set('travelMonth')}><option value="">Flexible</option>{months.map(m => <option key={m}>{m}</option>)}</select></label>
        <label className="f"><span>Travellers</span><select name="travellers" value={p.travellers} onChange={set('travellers')}>{groupSizes.map(g => <option key={g}>{g}</option>)}</select></label>
        <label className="f all"><span>Tell us about the trip</span><textarea name="message" maxLength={2000} placeholder="Budget, number of days, who is travelling" /></label>
        <label className="hp" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        {problem && <p className="problem" role="alert">{problem}</p>}
        <div className="tear"><p>We use these details only to plan your trip and reply to you.</p>
          <button className="btn" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send enquiry'}</button></div>
      </div>
    </form>
  );
}

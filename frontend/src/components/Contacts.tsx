import { useSite } from '../site';
import { tel, whatsapp } from '../util';

export default function Contacts() {
  const { content: c, text } = useSite();
  return (
    <dl>
      {[1, 2].map(n => c[`contact.phone${n}`] && <div key={n}><dt {...text(`contact.name${n}`)} /><dd><a href={tel(c[`contact.phone${n}`])} {...text(`contact.phone${n}`)} /></dd></div>)}
      {c['contact.whatsapp'] && <div><dt>WhatsApp</dt><dd><a href={whatsapp(c['contact.whatsapp'])} target="_blank" rel="noopener" {...text('contact.whatsapp')} /></dd></div>}
      {c['contact.email'] && <div><dt>Email</dt><dd><a href={'mailto:' + c['contact.email']} {...text('contact.email')} /></dd></div>}
      {c['contact.address'] && <div><dt>Office</dt><dd className="addr">{c['contact.mapLink'] ? <a href={c['contact.mapLink']} target="_blank" rel="noopener" {...text('contact.address')} /> : <span {...text('contact.address')} />}</dd></div>}
    </dl>
  );
}

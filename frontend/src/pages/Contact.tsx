import { useState } from 'react';
import { useSearchParams } from 'react-router';
import Contacts from '../components/Contacts';
import EnquiryForm, { emptyPlan } from '../components/EnquiryForm';
import { useSite } from '../site';
import { useTitle } from '../util';

export default function Contact() {
  const { text, content: c } = useSite();
  const [params] = useSearchParams();
  const [plan, setPlan] = useState({ ...emptyPlan, destination: params.get('to') ?? '' });
  useTitle('Contact | Keshvam Holidays', 'Call, WhatsApp or visit Keshvam Holidays in Kudasan, Gandhinagar.');
  return (
    <>
      <section className="sec enq first" id="plan"><div className="wrap">
        <div><h1 className="h1s" {...text('contact.title')} /><p className="lead" {...text('contact.text')} /><Contacts /></div>
        <EnquiryForm plan={plan} onPlan={setPlan} source="Contact page" /></div></section>
      {c['contact.address'] && <iframe className="map" title="Map of our office" loading="lazy" src={`https://www.google.com/maps?q=${encodeURIComponent(c['contact.address'])}&output=embed`} />}
    </>
  );
}

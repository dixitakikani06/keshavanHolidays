import { useState } from 'react';
import { Link } from 'react-router';
import Cabin from '../components/Cabin';
import Contacts from '../components/Contacts';
import EnquiryForm, { emptyPlan } from '../components/EnquiryForm';
import Globe from '../components/Globe';
import Hero from '../components/Hero';
import Icon from '../components/Icon';
import Reviews from '../components/Reviews';
import Steps from '../components/Steps';
import { useSite } from '../site';
import { useTitle } from '../util';

export default function Home() {
  const { text, photo, services } = useSite();
  const [plan, setPlan] = useState(emptyPlan);
  useTitle('Keshvam Holidays | Tours across India and abroad from Gandhinagar', 'Domestic and international tour packages, flights, hotels, visas and insurance, planned by Keshvam Holidays in Gandhinagar, Gujarat.');
  return (
    <>
      <Hero plan={plan} onPlan={setPlan} />
      <Cabin />
      {services.length > 0 && (
        <section className="sec serv" id="services" data-list="services"><div className="wrap">
          <div className="pic"><img {...photo('home.servicesPhoto')} alt="" loading="lazy" /></div>
          <div><h2 {...text('home.servicesTitle')} /><ul>{services.slice(0, 5).map(s => <li key={s.id} data-k={'services-' + s.id}><Icon name={s.icon} /><div><h3>{s.title}</h3><p>{s.summary}</p></div></li>)}</ul>
            <Link className="link" to="/services">More about our services</Link></div>
        </div></section>
      )}
      <Globe />
      <Steps />
      <Reviews />
      <section className="sec enq" id="plan"><div className="wrap">
        <div><h2 {...text('home.enquiryTitle')} /><p className="lead" {...text('home.enquiryText')} /><Contacts /></div>
        <EnquiryForm plan={plan} onPlan={setPlan} source="Home page" />
      </div></section>
    </>
  );
}

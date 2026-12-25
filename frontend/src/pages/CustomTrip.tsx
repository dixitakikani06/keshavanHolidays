import { useState } from 'react';
import { PageTop, TripCard } from '../components/Blocks';
import EnquiryForm, { emptyPlan } from '../components/EnquiryForm';
import Steps from '../components/Steps';
import { useSite } from '../site';
import { useTitle } from '../util';

export default function CustomTrip() {
  const { trips, text } = useSite();
  const [plan, setPlan] = useState(emptyPlan);
  const ideas = trips.filter(t => t.type === 'Custom');
  useTitle('Custom trips | Keshvam Holidays', 'Family holidays, honeymoons, corporate tours and adventure trips planned around you by Keshvam Holidays.');
  return (
    <>
      <PageTop page="custom" extra={<a className="btn" href="#plan">Describe your trip</a>} />
      {ideas.length > 0 && <section className="sec" data-list="trips"><div className="wrap"><div className="head"><h2 {...text('custom.ideasTitle')} /></div>
        <div className="grid three">{ideas.map(t => <TripCard key={t.id} t={t} />)}</div></div></section>}
      <Steps />
      <section className="sec enq" id="plan"><div className="wrap">
        <div><h2 {...text('custom.formTitle')} /><p className="lead" {...text('home.enquiryText')} /></div>
        <EnquiryForm plan={plan} onPlan={setPlan} source="Custom trip page" title="Custom trip" /></div></section>
    </>
  );
}

import { PageTop, ReadyBand } from '../components/Blocks';
import Icon from '../components/Icon';
import { useSite } from '../site';
import { paragraphs, useTitle } from '../util';

export default function Services() {
  const { services } = useSite();
  useTitle('Services | Keshvam Holidays', 'Holiday packages, flights, trains, cruises, hotels, visa help and travel insurance from Keshvam Holidays.');
  return (
    <>
      <PageTop page="services" />
      <section className="sec offers" data-list="services"><div className="wrap">{services.map(s => (
        <article className={'offer' + (s.photo ? '' : ' nophoto')} key={s.id} data-k={'services-' + s.id}>
          {s.photo && <img src={s.photo} alt="" loading="lazy" />}
          <div><Icon name={s.icon} /><h2>{s.title}</h2><p className="lead">{s.summary}</p>{s.details && paragraphs(s.details).map((p, i) => <p key={i}>{p}</p>)}</div>
        </article>))}</div></section>
      <ReadyBand />
    </>
  );
}

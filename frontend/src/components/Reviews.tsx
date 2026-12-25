import { useSite } from '../site';

export default function Reviews() {
  const { reviews, text } = useSite();
  if (!reviews.length) return null;
  return (
    <section className="sec" id="reviews" data-list="reviews" style={{ paddingTop: 0 }}><div className="wrap">
      <div className="head"><h2 {...text('home.reviewsTitle')} /></div>
      <div className="passes">{reviews.map(r => (
        <article className={'pass' + (r.photo ? '' : ' plainpass')} key={r.id} data-k={'reviews-' + r.id}>
          {r.photo && <img src={r.photo} alt={`Travellers on the ${r.tripName} trip`} loading="lazy" />}
          <div><blockquote>{r.quote}</blockquote><footer><span><b>{r.customerName}</b>Travelled to {r.tripName}</span></footer></div>
        </article>
      ))}</div>
    </div></section>
  );
}

import { useEffect, useRef } from 'react';
import { useSite } from '../site';
import type { EnquiryDraft } from '../types';
import { calm, groupSizes, months } from '../util';
import TripOptions from './TripOptions';

export default function Hero({ plan, onPlan }: { plan: EnquiryDraft; onPlan: (p: EnquiryDraft) => void }) {
  const { text } = useSite();
  const hero = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = hero.current!, box = stage.current!, root = document.documentElement;
    const beats = ['.b1', '.b2', '.b3'].map(s => box.querySelector(s)!), title = box.querySelector<HTMLElement>('.title')!;
    let scene: { set(p: number): void; dispose(): void } | null = null, gone = false;
    const canvases = ['sky', 'jet'].map(name => {
      const c = document.createElement('canvas');
      c.className = name; c.setAttribute('aria-hidden', 'true');
      return c;
    });
    const still = () => root.classList.add('still');
    if (calm) still();

    const onScroll = () => {
      if (root.classList.contains('still')) return;
      const p = Math.min(1, Math.max(0, scrollY / (el.offsetHeight - innerHeight)));
      scene?.set(p);
      const now = p < .2 ? 0 : p > .3 && p < .53 ? 1 : p > .63 && p < .86 ? 2 : -1;
      beats.forEach((b, i) => b.classList.toggle('on', i === now));
      title.classList.toggle('on', p < .2);
      title.style.setProperty('--lift', String(p));
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // The page is readable at once; the 3D scene joins when it has loaded.
    import('../scene/hero.js').then(({ initHero }) => {
      if (gone) return;
      box.append(...canvases);
      scene = initHero(canvases[0], canvases[1], { still: calm });
      if (calm) scene!.set(0); else onScroll();
    }).catch(() => { still(); canvases.forEach(c => c.remove()); });

    return () => {
      gone = true;
      removeEventListener('scroll', onScroll);
      scene?.dispose();
      canvases.forEach(c => c.remove());
      root.classList.remove('still');
    };
  }, []);

  const set = (k: keyof EnquiryDraft) => (e: { target: { value: string } }) => onPlan({ ...plan, [k]: e.target.value });
  return (
    <section className="hero" aria-label="Introduction" ref={hero}><div className="stage" ref={stage}>
      <img className="poster" src="/hero-poster.webp" alt="" />
      <div className="beat title on"><h1><span {...text('home.line1')} /> <span {...text('home.line2')} /></h1></div>
      <div className="beat b1 on"><div className="wrap">
        <p {...text('home.intro')} />
        <div className="planner" role="group" aria-label="Start planning">
          <label><span>Where to?</span><select value={plan.destination} onChange={set('destination')}><TripOptions /></select></label>
          <label><span>Travel month</span><select value={plan.travelMonth} onChange={set('travelMonth')}><option value="">Flexible</option>{months.map(m => <option key={m}>{m}</option>)}</select></label>
          <label><span>Travellers</span><select value={plan.travellers} onChange={set('travellers')}>{groupSizes.map(g => <option key={g}>{g}</option>)}</select></label>
          <a className="btn" href="#plan">Plan my trip</a>
        </div>
      </div></div>
      <div className="beat b2"><div className="wrap"><div><h2 {...text('home.scene2Title')} /><p {...text('home.scene2Text')} /></div></div></div>
      <div className="beat b3"><div className="wrap"><div><h2 {...text('home.scene3Title')} /><p {...text('home.scene3Text')} /></div></div></div>
    </div></section>
  );
}

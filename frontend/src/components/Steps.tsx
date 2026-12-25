import { useSite } from '../site';

export default function Steps() {
  const { text } = useSite();
  return (
    <section className="sec"><div className="wrap"><h2 {...text('home.stepsTitle')} />
      <div className="track">
        <svg viewBox="0 0 1296 150" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <path d="M6 146C330 128 620 80 1240 26" stroke="#F07F1A" strokeWidth="3" strokeDasharray="2 11" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <g transform="translate(1252 24) rotate(82) scale(.8)"><path fill="#23307F" d="M0-32C3.2-32 5-26 5-19V-8L31 9V15L5 7.5 3.8 20 12 26.5V31L0 28-12 31V26.5L-3.8 20-5 7.5-31 15V9L-5-8V-19C-5-26-3.2-32 0-32Z" /></g>
        </svg>
        <ol className="path">{[1, 2, 3, 4, 5].map(n => <li key={n}><h3 {...text(`step${n}.title`)} /><p {...text(`step${n}.text`)} /></li>)}</ol>
      </div>
    </div></section>
  );
}

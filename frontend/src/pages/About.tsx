import { PageTop, ReadyBand } from '../components/Blocks';
import Steps from '../components/Steps';
import { useSite } from '../site';
import { paragraphs, useTitle } from '../util';

const initials = (n: string) => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();

export default function About() {
  const { text, photo, content: c, team } = useSite();
  useTitle('About us | Keshvam Holidays', 'Keshvam Holidays is a travel agency in Gandhinagar, Gujarat, planning tailor-made tours in India and abroad.');
  return (
    <>
      <PageTop page="about" />
      <section className="sec"><div className="wrap two"><div data-k="about.storyText"><h2 {...text('about.storyTitle')} />{paragraphs(c['about.storyText']).map((p, i) => <p key={i}>{p}</p>)}</div>
        <img {...photo('about.storyPhoto')} alt="" /></div></section>
      {team.length > 0 && <section className="sec" data-list="team" style={{ paddingTop: 0 }}><div className="wrap"><div className="head"><h2 {...text('about.teamTitle')} /></div>
        <ul className="team">{team.map(m => <li key={m.id} data-k={'team-' + m.id}>
          <div className="pane"><i>{m.photo ? <img src={m.photo} alt={m.name} loading="lazy" /> : <span aria-hidden="true">{initials(m.name)}</span>}</i></div>
          <h3>{m.name}</h3><p className="role">{m.role}</p>{m.bio && <p>{m.bio}</p>}</li>)}</ul></div></section>}
      <section className="sec" style={{ paddingTop: 0 }}><div className="wrap"><div className="head"><h2 {...text('about.whyTitle')} /></div>
        <ul className="why">{[1, 2, 3, 4, 5].map(n => <li key={n}><h3 {...text(`why${n}.title`)} /><p {...text(`why${n}.text`)} /></li>)}</ul></div></section>
      <Steps />
      <ReadyBand />
    </>
  );
}

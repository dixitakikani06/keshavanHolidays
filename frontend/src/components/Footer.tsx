import { Link } from 'react-router';
import { useSite } from '../site';
import { tel } from '../util';

export default function Footer() {
  const { content: c } = useSite();
  const social = [['contact.instagram', 'Instagram'], ['contact.facebook', 'Facebook']].filter(([k]) => c[k]);
  return (
    <footer className="foot"><div className="wrap">
      <div className="g">
        <div><img src="/logo/logo-dark.svg" alt="Keshvam Holidays, Your Dream Destination" /></div>
        <div><h3>Tours</h3><ul>
          <li><Link to="/tours?type=International">International</Link></li><li><Link to="/tours?type=India">India</Link></li><li><Link to="/custom-trip">Custom trip</Link></li>
        </ul></div>
        <div><h3>Company</h3><ul>
          <li><Link to="/services">Services</Link></li><li><Link to="/about">About us</Link></li><li><Link to="/contact">Contact</Link></li>
          {social.map(([k, n]) => <li key={k}><a href={c[k]} target="_blank" rel="noopener">{n}</a></li>)}
        </ul></div>
        <div><h3>Visit or call</h3><ul>
          <li>{c['contact.mapLink'] ? <a href={c['contact.mapLink']} target="_blank" rel="noopener">{c['contact.address']}</a> : c['contact.address']}</li>
          {['contact.phone1', 'contact.phone2'].map(k => c[k] && <li key={k}><a href={tel(c[k])}>{c[k]}</a></li>)}
          {c['contact.email'] && <li><a href={'mailto:' + c['contact.email']}>{c['contact.email']}</a></li>}
        </ul></div>
      </div>
      <p className="end">© {new Date().getFullYear()} Keshvam Holidays. All rights reserved.</p>
    </div></footer>
  );
}

import { Link } from 'react-router';
import { useTitle } from '../util';

export default function NotFound() {
  useTitle('Page not found | Keshvam Holidays');
  return <section className="sec plain"><div className="wrap"><h1 className="h1s">This page has flown</h1><p className="lead lost">The trip or page you are looking for is no longer here.</p><Link className="btn" to="/tours">See all trips</Link></div></section>;
}

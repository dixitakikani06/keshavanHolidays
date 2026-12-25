import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';

const links = [
  ['/tours?type=International', 'International'], ['/tours?type=India', 'India'], ['/custom-trip', 'Custom trip'],
  ['/services', 'Services'], ['/about', 'About'], ['/contact', 'Contact']
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname, search } = useLocation();
  useEffect(() => setOpen(false), [pathname, search]);
  return (
    <header className="top"><div className="wrap">
      <Link className="logo" to="/"><img src="/logo/logo-nav-light.svg" alt="Keshvam Holidays home" /></Link>
      <nav id="menu" aria-label="Main" className={open ? 'open' : ''}>
        {links.map(([to, name]) => <Link key={to} to={to} aria-current={pathname + (pathname === '/tours' ? search : '') === to ? 'page' : undefined}>{name}</Link>)}
      </nav>
      <Link className="btn" to={pathname === '/' ? '/#plan' : '/contact'}>Plan my trip</Link>
      <button className="burger" aria-label="Menu" aria-controls="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M1.5 2h17M1.5 12h17" /></svg>
      </button>
    </div></header>
  );
}

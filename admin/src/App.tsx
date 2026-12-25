import { useEffect, useState } from 'react';
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router';
import { api, problem } from './api';
import { useAuth } from './auth';
import { CrudEdit, CrudList } from './components/Crud';
import * as kinds from './kinds';
import Content from './pages/Content';
import Dashboard from './pages/Dashboard';
import Enquiries from './pages/Enquiries';
import { FirstPassword, Login } from './pages/Login';
import Settings from './pages/Settings';
import type { Dashboard as Data } from './types';
import { useToast } from './ui';

const menu = [['/', 'Dashboard'], ['/enquiries', 'Enquiries'], ['/trips', 'Trips'], ['/reviews', 'Reviews'], ['/services', 'Services'], ['/team', 'Team'], ['/content', 'Pages and photos'], ['/settings', 'Settings']];
const site: string = import.meta.env.VITE_SITE_URL || '/';

export default function App() {
  const { me, setMe } = useAuth();
  if (!me) return <Login />;
  if (me.mustChangePassword) return <FirstPassword />;
  return <Desk name={me.displayName} onOut={() => setMe(null)} />;
}

function Desk({ name, onOut }: { name: string; onOut: () => void }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false), [fresh, setFresh] = useState(0);
  const toast = useToast();
  useEffect(() => { setOpen(false); scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const count = () => { if (!document.hidden) api<Data>('/dashboard').then(d => setFresh(d.enquiries.New), () => {}); };
    count();
    const t = setInterval(count, 60000);
    addEventListener('enquiries-changed', count);
    return () => { clearInterval(t); removeEventListener('enquiries-changed', count); };
  }, []);
  const out = async () => { try { await api('/auth/logout', 'POST'); onOut(); } catch (e) { toast(problem(e), true); } };
  const all = [kinds.trips, kinds.reviews, kinds.services, kinds.team];
  return (
    <div className="desk">
      <aside className={open ? 'open' : ''}>
        <div className="brand"><img src={import.meta.env.BASE_URL + 'logo/logo-nav-dark.svg'} alt="Keshvam Holidays" /><button className="menu" aria-expanded={open} onClick={() => setOpen(!open)}>Menu{fresh > 0 && <i>{fresh}</i>}</button></div>
        <nav aria-label="Admin">{menu.map(([to, n]) => <NavLink key={to} to={to} end={to === '/'}>{n}{to === '/enquiries' && fresh > 0 && <i>{fresh}</i>}</NavLink>)}</nav>
        <div className="who"><a href={site} target="_blank" rel="noopener">Open website</a><span>{name}</span><button onClick={out}>Log out</button></div>
      </aside>
      <main><Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/enquiries" element={<Enquiries />} />
        {all.map(k => [
          <Route key={k.path} path={k.path} element={<CrudList key={k.path} kind={k as never} />} />,
          <Route key={k.path + 'e'} path={k.path + '/:id'} element={<CrudEdit key={pathname} kind={k as never} />} />
        ])}
        <Route path="/content" element={<Content />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes></main>
    </div>
  );
}

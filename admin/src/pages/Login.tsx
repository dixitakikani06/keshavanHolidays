import { useState, type FormEvent, type ReactNode } from 'react';
import { api, problem } from '../api';
import { useAuth } from '../auth';
import type { Me } from '../types';
import { Text } from '../ui';

const logo = import.meta.env.BASE_URL + 'logo/logo-nav-light.svg';
const Gate = ({ children }: { children: ReactNode }) => <main className="gate"><div className="box"><img src={logo} alt="Keshvam Holidays" />{children}</div></main>;

export function Login() {
  const { setMe } = useAuth();
  const [username, setUser] = useState(''), [password, setPass] = useState('');
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function go(e: FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password) { setError('Enter your username and password.'); return; }
    setBusy(true); setError('');
    try { setMe(await api<Me>('/auth/login', 'POST', { username, password })); }
    catch (x) { setError(problem(x)); setBusy(false); }
  }
  return <Gate><h1>Staff login</h1><form onSubmit={go} noValidate>
    <Text label="Username" autoComplete="username" autoCapitalize="none" autoFocus value={username} onText={setUser} />
    <Text label="Password" type="password" autoComplete="current-password" value={password} onText={setPass} />
    {error && <p className="problem" role="alert">{error}</p>}<button className="b main" disabled={busy}>{busy ? 'Checking…' : 'Log in'}</button></form></Gate>;
}

export function PasswordForm({ onDone, first }: { onDone?: () => void; first?: boolean }) {
  const { setMe } = useAuth();
  const [cur, setCur] = useState(''), [next, setNext] = useState(''), [again, setAgain] = useState('');
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function go(e: FormEvent) {
    e.preventDefault();
    if (next.length < 10) { setError('Use at least 10 characters for the new password.'); return; }
    if (next !== again) { setError('The two new passwords do not match.'); return; }
    setBusy(true); setError('');
    try { const m = await api<Me>('/auth/change-password', 'POST', { currentPassword: cur, newPassword: next }); setCur(''); setNext(''); setAgain(''); onDone?.(); setMe(m); }
    catch (x) { setError(problem(x)); }
    setBusy(false);
  }
  return <form onSubmit={go} noValidate className="stack">
    <Text label={first ? 'Temporary password' : 'Current password'} type="password" autoComplete="current-password" value={cur} onText={setCur} />
    <Text label="New password" type="password" autoComplete="new-password" hint="At least 10 characters. A few unrelated words work well." value={next} onText={setNext} />
    <Text label="New password again" type="password" autoComplete="new-password" value={again} onText={setAgain} />
    {error && <p className="problem" role="alert">{error}</p>}<button className="b main" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button></form>;
}
export function FirstPassword() { return <Gate><h1>Choose your password</h1><p>The one you were given only works once. Pick your own to continue.</p><PasswordForm first /></Gate>; }

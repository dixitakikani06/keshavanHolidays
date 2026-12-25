import { useState, type FormEvent } from 'react';
import { api, ApiError, problem } from '../api';
import { useAuth } from '../auth';
import type { User } from '../types';
import { Confirm, Dialog, Switch, Text, useLoad, useToast, Waiting, when } from '../ui';
import { PasswordForm } from './Login';

function UserForm({ user, onClose, onSaved }: { user: User | null; onClose: () => void; onSaved: () => void }) {
  const [username, setUsername] = useState(''), [name, setName] = useState(user?.displayName ?? ''), [password, setPassword] = useState('');
  const [active, setActive] = useState(user?.isActive ?? true), [errors, setErrors] = useState<Record<string, string>>({}), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const toast = useToast();
  async function go(e: FormEvent) {
    e.preventDefault(); setBusy(true); setErrors({}); setError('');
    try {
      if (!user) await api('/users', 'POST', { username: username.trim(), displayName: name, password });
      else {
        if (password) await api(`/users/${user.id}/password`, 'PUT', { password });
        await api(`/users/${user.id}`, 'PUT', { displayName: name, isActive: active });
      }
      toast(user ? 'User updated' : `${name} can now log in`); onSaved();
    } catch (x) { if (x instanceof ApiError) setErrors(x.fields); setError(problem(x)); setBusy(false); }
  }
  return <Dialog title={user ? `Edit ${user.displayName}` : 'Add a user'} onClose={onClose}><form className="body stack" noValidate onSubmit={go}>
    {!user && <Text label="Username" autoComplete="off" autoCapitalize="none" value={username} error={errors.username} onText={setUsername} />}
    <Text label="Name" value={name} maxLength={100} error={errors.displayName} onText={setName} />
    <Text label={user ? 'New temporary password (optional)' : 'Temporary password'} type="password" autoComplete="new-password" hint="At least 10 characters. They must choose their own at first login." value={password} error={errors.password} onText={setPassword} />
    {user && <Switch label="Can log in" value={active} onValue={setActive} />}
    {error && <p className="problem" role="alert">{error}</p>}
    <div className="row end"><button type="button" className="b" onClick={onClose}>Cancel</button><button className="b main" disabled={busy}>{user ? 'Save user' : 'Add user'}</button></div></form></Dialog>;
}

export default function Settings() {
  const { me } = useAuth();
  const { data, error, reload } = useLoad<User[]>('/users');
  const [edit, setEdit] = useState<User | 'new' | null>(null), [remove, setRemove] = useState<User | null>(null);
  const toast = useToast();
  async function del() { try { await api(`/users/${remove!.id}`, 'DELETE'); toast('User removed'); reload(); } catch (e) { toast(problem(e), true); } setRemove(null); }
  return (
    <>
      <div className="head"><div><h1>Settings</h1><p>Who can log in here. Passwords are stored scrambled, so nobody can read them, not even you.</p></div><button className="b main" onClick={() => setEdit('new')}>Add user</button></div>
      {!data ? <Waiting error={error} retry={reload} /> : <ul className="list">{data.map(u => <li key={u.id}><div className="noimg round" aria-hidden="true">{u.displayName[0]}</div>
        <div className="info"><b>{u.displayName}{u.id === me!.id && ' (you)'}</b><span>{u.username}. {u.lastLoginAt ? `Last login ${when(u.lastLoginAt)}` : 'Has not logged in yet'}</span></div>
        <div className="tags">{!u.isActive && <em className="off">Switched off</em>}{u.mustChangePassword && <em>Temporary password</em>}</div>
        <div className="acts">{u.id !== me!.id && <><button className="b" onClick={() => setEdit(u)}>Edit</button><button className="b quiet" onClick={() => setRemove(u)}>Remove</button></>}</div></li>)}</ul>}
      <section className="card narrow"><h2>Change my password</h2><PasswordForm onDone={() => toast('Password changed')} /></section>
      {edit && <UserForm user={edit === 'new' ? null : edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
      {remove && <Confirm title={`Remove ${remove.displayName}?`} text="They will be logged out and will not be able to log in again." yes="Remove user" onYes={del} onNo={() => setRemove(null)} />}
    </>
  );
}

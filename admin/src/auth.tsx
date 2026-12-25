import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, ApiError, problem } from './api';
import type { Me } from './types';

const Ctx = createContext<{ me: Me | null; setMe: (m: Me | null) => void }>(null!);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null | undefined>();
  const [error, setError] = useState('');
  useEffect(() => {
    api<Me>('/auth/me').then(setMe, e => (e instanceof ApiError && e.status === 401 ? setMe(null) : setError(problem(e))));
    const out = () => setMe(null);
    addEventListener('signed-out', out);
    return () => removeEventListener('signed-out', out);
  }, []);
  if (error) return <div className="gate"><div className="box"><p>{error}</p><button className="b main" onClick={() => location.reload()}>Try again</button></div></div>;
  if (me === undefined) return <div className="gate" role="status" aria-label="Loading" />;
  return <Ctx value={{ me, setMe }}>{children}</Ctx>;
}

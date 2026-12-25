import { createContext, useCallback, useContext, useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { api, problem } from './api';

/* Messages at the bottom of the screen */
const Toast = createContext<(text: string, bad?: boolean) => void>(() => {});
export const useToast = () => useContext(Toast);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [t, setT] = useState<{ text: string; bad?: boolean } | null>(null);
  const timer = useRef(0);
  const show = useCallback((text: string, bad?: boolean) => {
    clearTimeout(timer.current); setT({ text, bad });
    timer.current = window.setTimeout(() => setT(null), bad ? 8000 : 4000);
  }, []);
  return <Toast value={show}>{children}<div className="toasts" role="status">{t && <div className={'toast' + (t.bad ? ' bad' : '')}>{t.text}</div>}</div></Toast>;
}

/* Loads from the API and can load again */
export function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    setError('');
    api<T>(path).then(d => live && setData(d), e => live && setError(problem(e)));
    return () => { live = false; };
  }, [path, tick]);
  return { data, setData, error, reload: useCallback(() => setTick(t => t + 1), []) };
}
export function Waiting({ error, retry }: { error: string; retry: () => void }) {
  return error ? <div className="empty"><p>{error}</p><button className="b" onClick={retry}>Try again</button></div> : <p className="empty" role="status">Loading…</p>;
}

export function Dialog({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} className={wide ? 'wide' : ''} aria-label={title} onCancel={e => { if (e.target === ref.current) { e.preventDefault(); onClose(); } }}>
      <header><h2>{title}</h2><button type="button" className="x" aria-label="Close" onClick={onClose}>×</button></header>{children}
    </dialog>
  );
}
export function Confirm({ title, text, yes, busy, onYes, onNo }: { title: string; text: string; yes: string; busy?: boolean; onYes: () => void; onNo: () => void }) {
  return <Dialog title={title} onClose={onNo}><div className="body"><p>{text}</p><div className="row end"><button type="button" className="b" onClick={onNo}>Cancel</button><button type="button" className="b danger" disabled={busy} onClick={onYes}>{yes}</button></div></div></Dialog>;
}

/* Form fields */
export function Field({ label, hint, error, children, full }: { label: string; hint?: string; error?: string; children: ReactNode; full?: boolean }) {
  return <label className={'field' + (full ? ' full' : '') + (error ? ' bad' : '')}><span>{label}</span>{children}{hint && <small>{hint}</small>}{error && <small className="err" role="alert">{error}</small>}</label>;
}
type Common = { label: string; hint?: string; error?: string; full?: boolean };
export function Text({ label, hint, error, full, onText, ...p }: Common & { onText: (v: string) => void } & InputHTMLAttributes<HTMLInputElement>) {
  return <Field {...{ label, hint, error, full }}><input aria-invalid={!!error} {...p} onChange={e => onText(e.target.value)} /></Field>;
}
export function Area({ label, hint, error, onText, ...p }: Common & { onText: (v: string) => void } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <Field {...{ label, hint, error }} full><textarea rows={4} aria-invalid={!!error} {...p} onChange={e => onText(e.target.value)} /></Field>;
}
export function Switch({ label, hint, value, onValue }: { label: string; hint?: string; value: boolean; onValue: (v: boolean) => void }) {
  return <label className="switch"><input type="checkbox" role="switch" checked={value} onChange={e => onValue(e.target.checked)} /><i aria-hidden="true" /><span>{label}{hint && <small>{hint}</small>}</span></label>;
}
export const when = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

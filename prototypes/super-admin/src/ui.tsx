import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';

export function Page({ title, sub, fr, actions, children }: { title: string; sub?: string; fr: string; actions?: ReactNode; children: ReactNode }) {
  useEffect(() => { document.title = `${title} · Super Admin`; }, [title]);
  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{title}</h1>
          {sub && <p>{sub}</p>}
          <div className="fr">{fr}</div>
        </div>
        {actions && <div className="row">{actions}</div>}
      </div>
      {children}
    </>
  );
}

export function Panel({ title, actions, children, pad = false }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; pad?: boolean }) {
  return (
    <section className="panel">
      {(title || actions) && <header>{typeof title === 'string' ? <h2>{title}</h2> : title}{actions && <div className="row">{actions}</div>}</header>}
      {pad ? <div className="body">{children}</div> : children}
    </section>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error ? <span className="err" role="alert">{error}</span> : hint ? <span className="hint">{hint}</span> : null}
    </label>
  );
}

export function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: ReactNode; disabled?: boolean }) {
  return (
    <span className="switch">
      <button type="button" role="switch" aria-checked={on} disabled={disabled} onClick={() => onChange(!on)} aria-label={typeof label === 'string' ? label : undefined} />
      <span>{label}</span>
    </span>
  );
}

export function Tag({ kind, children }: { kind?: 'ok' | 'warn' | 'bad' | 'info'; children: ReactNode }) {
  return <span className={`tag ${kind ?? ''}`}>{children}</span>;
}

export function Tabs({ tabs, value, onChange, counts }: { tabs: string[]; value: string; onChange: (t: string) => void; counts?: Record<string, number> }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t} role="tab" aria-selected={value === t} className={value === t ? 'on' : ''} onClick={() => onChange(t)}>
          {t}{counts?.[t] ? <span className="n">{counts[t]}</span> : null}
        </button>
      ))}
    </div>
  );
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: T[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => <button key={o} role="radio" aria-checked={value === o} className={value === o ? 'on' : ''} onClick={() => onChange(o)}>{o}</button>)}
    </div>
  );
}

export function Dialog({ title, onClose, children, footer, wide }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`dialog ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header><h2>{title}</h2><button className="iconbtn" aria-label="Close" onClick={onClose}><X size={18} /></button></header>
        <div className="body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty">{children}</div>;
}

const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 3200); return () => clearTimeout(t); }, [msg]);
  return (
    <ToastCtx.Provider value={setMsg}>
      {children}
      {msg && <div className="toast" role="status"><Check size={16} />{msg}</div>}
    </ToastCtx.Provider>
  );
}

/** Ask for a reason before an action that is audited (suspend, remove a code, ask for changes). */
export function ReasonDialog({ title, label, action, danger, presets, onClose, onConfirm, children }: {
  title: string; label: string; action: string; danger?: boolean; presets?: string[]; onClose: () => void; onConfirm: (reason: string) => void; children?: ReactNode;
}) {
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');
  const go = () => { if (reason.trim().length < 5) return setErr('Write a reason of at least 5 characters. It goes in the audit log.'); onConfirm(reason.trim()); };
  return (
    <Dialog title={title} onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className={`btn ${danger ? 'danger' : 'primary'}`} onClick={go}>{action}</button></>}>
      {children}
      {presets && <div className="chips">{presets.map((p) => <button key={p} className="btn sm" onClick={() => { setReason(p); setErr(''); }}>{p}</button>)}</div>}
      <Field label={label} error={err}><textarea rows={3} value={reason} aria-invalid={!!err} onChange={(e) => { setReason(e.target.value); setErr(''); }} /></Field>
    </Dialog>
  );
}

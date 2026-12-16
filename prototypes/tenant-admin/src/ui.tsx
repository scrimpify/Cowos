import { Check, HelpCircle, Inbox, Lightbulb, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

const GUIDE_KEY = 'cowos-proto-guides-hidden';
const hiddenGuides = (): string[] => { try { return JSON.parse(localStorage.getItem(GUIDE_KEY) ?? '[]'); } catch { return []; } };

/** A short, plain-language note on what a page is for. Staff can hide it; a link brings it back. */
export function Guide({ id, points }: { id: string; points: ReactNode[] }) {
  const [hidden, setHidden] = useState(() => hiddenGuides().includes(id));
  const set = (h: boolean) => { const all = hiddenGuides().filter((x) => x !== id); localStorage.setItem(GUIDE_KEY, JSON.stringify(h ? [...all, id] : all)); setHidden(h); };
  if (hidden) return <button className="guide-open" onClick={() => set(false)}><HelpCircle size={15} />How this page works</button>;
  return (
    <aside className="guide" aria-label="How this page works">
      <span className="guide-ic"><Lightbulb size={18} /></span>
      <div className="guide-body">
        <b>How this page works</b>
        <ul>{points.map((p, i) => <li key={i}>{p}</li>)}</ul>
      </div>
      <button className="iconbtn sm" aria-label="Hide this note" title="Hide this note" onClick={() => set(true)}><X size={16} /></button>
    </aside>
  );
}

/** Page header. `feat` (the requirement references) is kept for traceability in code but no longer shown. `help` adds a plain-language guide. */
export function Page({ title, sub, actions, help, children }: { title: string; sub?: string; feat?: string; actions?: ReactNode; help?: ReactNode[]; children: ReactNode }) {
  return (
    <>
      <div className="pagehead">
        <div>
          <h1>{title}</h1>
          {sub && <p>{sub}</p>}
        </div>
        {actions && <div className="row">{actions}</div>}
      </div>
      {help && <Guide id={title} points={help} />}
      {children}
    </>
  );
}

export type Opt<T extends string> = { value: T; title: string; text: string; eg?: string; icon?: ReactElement };

/** A choice shown as cards, each with a plain explanation and an example, instead of a bare select. */
export function OptionCards<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Opt<T>[]; onChange: (v: T) => void }) {
  return (
    <div className="opts" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className="opt" onClick={() => onChange(o.value)}>
          <span className="check">{value === o.value && <Check size={14} />}</span>
          <span className="opt-h">{o.icon}{o.title}</span>
          <p>{o.text}</p>
          {o.eg && <span className="eg">{o.eg}</span>}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && <span className="err">{error}</span>}
    </div>
  );
}

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className="switch" onClick={() => onChange(!on)} />;
}

export function Tag({ kind, children }: { kind?: 'ok' | 'warn' | 'bad' | 'info'; children: ReactNode }) {
  return <span className={`tag ${kind ?? ''}`}>{children}</span>;
}

export function Tabs({ tabs, value, onChange, counts }: { tabs: string[]; value: string; onChange: (t: string) => void; counts?: Record<string, number> }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t} role="tab" aria-selected={value === t} className="tab" onClick={() => onChange(t)}>{t}{counts?.[t] != null && <span className="n">{counts[t]}</span>}</button>
      ))}
    </div>
  );
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="sheetback" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="row between" style={{ marginBottom: 16 }}>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <button className="btn ghost sm" onClick={onClose}>Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Dialog({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  // Escape closes; rendered on <body> so no sticky or blurred parent can clip it
  useEffect(() => { const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
  return createPortal(
    <div className="sheetback" style={{ alignItems: 'center', justifyContent: 'center' }} onClick={onClose}>
      <div className={`dialog ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="dialoghead"><h2>{title}</h2><button className="iconbtn sm dialogx" aria-label="Close" onClick={onClose}><X size={18} /></button></div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const show = useCallback((m: string) => { setMsg(m); setTimeout(() => setMsg(null), 2600); }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {msg && <div className="toast" role="status">{msg}</div>}
    </ToastCtx.Provider>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="empty"><Inbox size={32} aria-hidden />{children}</div>;
}

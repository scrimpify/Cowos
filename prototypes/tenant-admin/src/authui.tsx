import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Eye, EyeOff, Loader2, X } from 'lucide-react';

/* Building blocks for the Tenant Admin sign-in and sign-up screens.
   Rules from "Best Practices of Signup and Login Page Building" (SSPL training deck): visible labels, one primary button,
   show-password toggle instead of "repeat password", live password rules, six code boxes that accept paste and submit
   on the sixth digit, a visible resend countdown, and every state designed (busy, field error, server error, throttled). */

export function CowosMark({ light }: { light?: boolean }) {
  return (
    <span className={`cowos-mark ${light ? 'light' : ''}`}>
      <span className="cowos-glyph" aria-hidden>C</span>
      <span>Cowos</span>
    </span>
  );
}

/** Split screen: a quiet product panel on the left (hidden on phones), the form on the right. */
export function AuthShell({ side, children }: { side: ReactNode; children: ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <CowosMark light />
        <div className="auth-side-body">{side}</div>
        <p className="auth-side-foot">admin.cowos.scrimpifysoftware.com</p>
      </aside>
      <main className="auth-main">
        <div className="auth-box">
          <div className="auth-mobile-mark"><CowosMark /></div>
          {children}
        </div>
        <footer className="auth-foot">
          <a href="#/" onClick={(e) => e.preventDefault()}>Privacy</a>
          <a href="#/" onClick={(e) => e.preventDefault()}>Terms</a>
          <a href="#/" onClick={(e) => e.preventDefault()}>Help centre</a>
        </footer>
      </main>
    </div>
  );
}

export function Busy({ busy, children, disabled, kind = 'primary', type = 'submit', onClick }: { busy?: boolean; children: ReactNode; disabled?: boolean; kind?: 'primary' | 'plain'; type?: 'submit' | 'button'; onClick?: () => void }) {
  return (
    <button type={type} className={`btn ${kind === 'primary' ? 'primary' : ''} block lg`} disabled={disabled || busy} aria-busy={busy} onClick={onClick}>
      {busy ? <><Loader2 size={17} className="spin" /> Please wait…</> : children}
    </button>
  );
}

/** Runs `fn` after a short pause so the busy state is visible, as a real network call would be. */
export function useBusy(): [boolean, (fn: () => void, ms?: number) => void] {
  const [busy, setBusy] = useState(false);
  const run = (fn: () => void, ms = 700) => { setBusy(true); setTimeout(() => { setBusy(false); fn(); }, ms); };
  return [busy, run];
}

export function useCountdown(): [number, (s: number) => void] {
  const [left, setLeft] = useState(0);
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  return [left, setLeft];
}
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function GoogleButton({ label = 'Continue with Google', last, onClick, busy }: { label?: string; last?: boolean; onClick: () => void; busy?: boolean }) {
  return (
    <button type="button" className="btn block lg google-btn" onClick={onClick} disabled={busy}>
      {busy ? <Loader2 size={17} className="spin" /> : <GoogleG />} {label}
      {last && <span className="last-used">Last used</span>}
    </button>
  );
}
function GoogleG() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function Divider({ children = 'or' }: { children?: ReactNode }) { return <div className="or"><span>{children}</span></div>; }

/** The identifier the user typed, with a way back to change it (deck slide 12: "Edit link for typos"). */
export function IdChip({ value, onChange }: { value: string; onChange: () => void }) {
  return <div className="id-chip"><span className="id-chip-v">{value}</span><button type="button" className="linklike" onClick={onChange}>Change</button></div>;
}

export function FieldBox({ label, htmlFor, error, hint, aside, children }: { label: string; htmlFor: string; error?: string; hint?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className={`afield ${error ? 'has-err' : ''}`}>
      <div className="afield-top"><label htmlFor={htmlFor}>{label}</label>{aside}</div>
      {children}
      {error ? <p className="afield-err" id={`${htmlFor}-err`} role="alert">{error}</p> : hint ? <p className="afield-hint">{hint}</p> : null}
    </div>
  );
}

export function PasswordInput({ id, value, onChange, autoComplete, autoFocus, invalid }: { id: string; value: string; onChange: (v: string) => void; autoComplete: 'current-password' | 'new-password'; autoFocus?: boolean; invalid?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw">
      <input id={id} type={show ? 'text' : 'password'} autoComplete={autoComplete} value={value} onChange={(e) => onChange(e.target.value)} autoFocus={autoFocus} aria-invalid={invalid} aria-describedby={invalid ? `${id}-err` : undefined} spellCheck={false} />
      <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show}>
        {show ? <EyeOff size={17} /> : <Eye size={17} />}<span>{show ? 'Hide' : 'Show'}</span>
      </button>
    </div>
  );
}

/* NIST SP 800-63B, as the deck sets out: length, not composition. 15 characters when the password is the only factor,
   8 when two-step verification is on. No upper/number/symbol rules. Known-leaked passwords are refused. */
const LEAKED = ['password', 'p@ssw0rd', 'cowos@2026', 'qwerty', '123456', 'iloveyou', 'welcome', 'admin', 'letmein'];
export const isLeaked = (p: string) => { const l = p.toLowerCase().replace(/\s/g, ''); return LEAKED.some((w) => l === w || l.startsWith(w) && l.length - w.length < 6); };
export const minLen = (mfa: boolean) => (mfa ? 8 : 15);
export const passwordOk = (p: string, mfa: boolean) => p.length >= minLen(mfa) && p.length <= 128 && !isLeaked(p);

export function PasswordRules({ pw, mfa }: { pw: string; mfa: boolean }) {
  const need = minLen(mfa) - pw.length;
  const long = need <= 0;
  const leaked = pw.length > 0 && isLeaked(pw);
  return (
    <ul className="rules" aria-live="polite">
      <li className={long ? 'ok' : ''}>{long ? <Check size={14} /> : <span className="dot" />}At least {minLen(mfa)} characters{!long && pw.length > 0 && <span className="muted"> · {need} more</span>}</li>
      <li className={leaked ? 'bad' : pw.length > 0 ? 'ok' : ''}>{leaked ? <X size={14} /> : pw.length > 0 ? <Check size={14} /> : <span className="dot" />}{leaked ? 'This password appears in known leaks. Pick another.' : 'Not a common or leaked password'}</li>
      <li className="tip">Tip: four random words are long and easy to remember, like <span className="mono">mango-train-rainy-tuesday</span>. Spaces and any characters are fine.</li>
    </ul>
  );
}

/** Six boxes. Accepts paste and SMS autofill, moves on as you type, submits on the sixth digit. */
export function CodeInput({ id = 'c0', value, onChange, onComplete, disabled, invalid, label = '6-digit code' }: { id?: string; value: string; onChange: (v: string) => void; onComplete?: (v: string) => void; disabled?: boolean; invalid?: boolean; label?: string }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? '');
  useEffect(() => { if (!disabled) refs.current[Math.min(value.length, 5)]?.focus(); }, [disabled]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (i: number, raw: string) => {
    const c = raw.replace(/\D/g, '');
    let next: string;
    if (c.length > 1) next = (value.slice(0, i) + c).slice(0, 6);
    else { const a = [...digits]; a[i] = c; next = a.join('').slice(0, 6); if (!c) next = value.slice(0, i) + value.slice(i + 1); }
    onChange(next);
    refs.current[Math.min(c ? i + c.length : i, 5)]?.focus();
    if (next.length === 6 && c) onComplete?.(next);
  };
  return (
    <div className={`code ${invalid ? 'invalid' : ''}`} role="group" aria-label={label}>
      {digits.map((d, i) => (
        <input key={i} id={i === 0 ? id : undefined} ref={(el) => { refs.current[i] = el; }} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'} maxLength={6} value={d} disabled={disabled} aria-label={`Digit ${i + 1}`} aria-invalid={invalid}
          onChange={(e) => set(i, e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !d && i > 0) { refs.current[i - 1]?.focus(); onChange(value.slice(0, i - 1)); e.preventDefault(); } }}
          onFocus={(e) => e.target.select()} />
      ))}
    </div>
  );
}

export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const mobileOk = (v: string) => /^[6-9]\d{9}$/.test(v.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, ''));

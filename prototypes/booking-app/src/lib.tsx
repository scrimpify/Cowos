import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarDays, FileText, Home, MessageCircle, Phone, User, X } from 'lucide-react';
import { FONT_PAIRS, rolesFor, todayIso, useDb, type Customer, type Period } from '@cowos/proto-shared';

/* ---------- signed-in customer (prototype only; real sessions are host-only cookies, FR-BA-006) ---------- */
const SKEY = 'cowos-proto-booking-session-v1';
const sl = new Set<() => void>();
const readSession = () => localStorage.getItem(SKEY) ?? '';
export function signInAs(id: string) { localStorage.setItem(SKEY, id); sl.forEach((l) => l()); }
export function signOut() { localStorage.removeItem(SKEY); sl.forEach((l) => l()); }
export function useCustomer(): Customer | undefined {
  const id = useSyncExternalStore((cb) => { sl.add(cb); return () => sl.delete(cb); }, readSession);
  const db = useDb();
  return db.customers.find((c) => c.id === id && !c.erased);
}

/* ---------- the booking being made, kept for the browser tab ---------- */
export interface Draft {
  productId: string;
  period: Period;
  date: string;
  hours: number;
  start?: string;
  unit?: string; // a chosen room; blank = any free room
  qty: number;
  seats: string[];
  seatTypeId?: string;
  anySeat: boolean;
  addOns: string[];
  promo?: string;
  billTo: string; // 'me' or a company id
  renewOf?: string;
  rescheduleOf?: string;
  lost?: string; // a seat that was taken while the customer verified
}
const DKEY = 'cowos-proto-booking-draft-v1';
const dl = new Set<() => void>();
let draftRaw = sessionStorage.getItem(DKEY) ?? '';
export function getDraft(): Draft | undefined { try { return draftRaw ? (JSON.parse(draftRaw) as Draft) : undefined; } catch { return undefined; } }
export function setDraft(d: Draft | undefined) {
  draftRaw = d ? JSON.stringify(d) : '';
  if (d) sessionStorage.setItem(DKEY, draftRaw); else sessionStorage.removeItem(DKEY);
  dl.forEach((l) => l());
}
export function patchDraft(p: Partial<Draft>) { const d = getDraft(); if (d) setDraft({ ...d, ...p }); }
export function useDraft(): Draft | undefined {
  useSyncExternalStore((cb) => { dl.add(cb); return () => dl.delete(cb); }, () => draftRaw);
  return getDraft();
}
export const newDraft = (productId: string, period: Period, extra: Partial<Draft> = {}): Draft => ({
  productId, period, date: todayIso(), hours: 1, qty: 1, seats: [], anySeat: false, addOns: [], billTo: 'me', ...extra,
});

/* One-shot message shown on the next screen. */
export function flash(msg: string, kind: 'info' | 'error' = 'info') { sessionStorage.setItem('cowos-proto-flash', JSON.stringify({ msg, kind })); }
export function takeFlash(): { msg: string; kind: 'info' | 'error' } | undefined {
  const r = sessionStorage.getItem('cowos-proto-flash');
  if (!r) return undefined;
  sessionStorage.removeItem('cowos-proto-flash');
  return JSON.parse(r);
}

/* ---------- prototype clock, so check-in windows can be shown without waiting ---------- */
const CKEY = 'cowos-proto-clock-offset';
export const clockOffset = () => Number(localStorage.getItem(CKEY) ?? 0);
export const getNow = () => new Date(Date.now() + clockOffset());
export function setClockOffset(ms: number) { if (ms) localStorage.setItem(CKEY, String(ms)); else localStorage.removeItem(CKEY); window.dispatchEvent(new Event('cowos-clock')); }
export function useTick(ms = 1000): number {
  const [n, setN] = useState(0);
  useEffect(() => { const t = setInterval(() => setN((x) => x + 1), ms); const h = () => setN((x) => x + 1); window.addEventListener('cowos-clock', h); return () => { clearInterval(t); window.removeEventListener('cowos-clock', h); }; }, [ms]);
  return n;
}

/* ---------- branding from the published site version (FR-BA-045) ---------- */
export function useBrand() {
  const db = useDb();
  return db.tenant.publishedBrand ?? db.tenant.brand;
}

export function BrandStyle() {
  const b = useBrand();
  const [sysDark, setSysDark] = useState(window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);
  useEffect(() => { const m = window.matchMedia?.('(prefers-color-scheme: dark)'); if (!m) return; const h = (e: MediaQueryListEvent) => setSysDark(e.matches); m.addEventListener('change', h); return () => m.removeEventListener('change', h); }, []);
  const dark = b.mode === 'dark' || (b.mode === 'auto' && sysDark);
  const r = rolesFor(b, dark);
  const fp = FONT_PAIRS[b.fontPair] ?? FONT_PAIRS['metro-a'];
  const radius = b.buttonShape === 'pill' ? '999px' : b.buttonShape === 'square' ? '4px' : '10px';
  useEffect(() => {
    const fam = [...new Set([fp.display, fp.body])].map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700`).join('&');
    let l = document.getElementById('brand-font') as HTMLLinkElement | null;
    if (!l) { l = document.createElement('link'); l.id = 'brand-font'; l.rel = 'stylesheet'; document.head.appendChild(l); }
    l.href = `https://fonts.googleapis.com/css2?${fam}&display=swap`;
  }, [fp.display, fp.body]);
  const dim = dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)';
  return <style>{`:root{--bg:${r.bg};--surface:${r.surface};--text:${r.text};--muted:${r.muted};--border:${r.border};--primary:${r.primary};--on-primary:${r.onPrimary};--tint:${r.tint};--accent:${r.accent};--on-accent:${r.onAccent};--radius:${radius};--font-display:'${fp.display}',system-ui,sans-serif;--font-body:'${fp.body}',system-ui,sans-serif;--dim:${dim};color-scheme:${dark ? 'dark' : 'light'};}`}</style>;
}

/* ---------- small UI pieces ---------- */
export function Logo({ size = 32 }: { size?: number }) {
  const b = useBrand();
  return b.logoImage
    ? <img src={b.logoImage} alt="" style={{ width: size, height: size, borderRadius: 8, objectFit: 'cover' }} />
    : <span className="logo" style={{ width: size, height: size, fontSize: size * 0.4 }}>{b.logoText}</span>;
}

export function Tag({ kind, children }: { kind?: 'ok' | 'warn' | 'bad' | 'info'; children: ReactNode }) { return <span className={`tag ${kind ?? ''}`}>{children}</span>; }

export function Sheet({ title, onClose, children }: { title?: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
  return (
    <div className="sheetback" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="grab" aria-hidden />
        {title && <h2>{title}</h2>}
        {children}
      </div>
    </div>
  );
}

/** Help route on every page and error screen: the tenant's own phone and WhatsApp (FR-BA-044). */
export function useSupport() {
  const db = useDb();
  const b = useBrand();
  const phone = db.locations[0].phone;
  const digits = '91' + phone.replace(/\D/g, '').slice(-10);
  return { name: b.name, phone, tel: `tel:+${digits}`, wa: `https://wa.me/${digits}`, email: db.tenant.profile.contactEmail };
}

export function SupportSheet({ onClose }: { onClose: () => void }) {
  const s = useSupport();
  return (
    <Sheet title={`Talk to ${s.name}`} onClose={onClose}>
      <p className="muted">Ask about a booking, a payment or a visit. The team at {s.name} replies in working hours.</p>
      <a className="btn block" href={s.tel}><Phone size={18} /> Call {s.phone}</a>
      <a className="btn block" href={s.wa} target="_blank" rel="noreferrer" style={{ marginTop: 8 }}><MessageCircle size={18} /> WhatsApp</a>
      <p className="small muted" style={{ marginTop: 12 }}>Or write to <a href={`mailto:${s.email}`}>{s.email}</a></p>
    </Sheet>
  );
}

/** Top bar. Without a title it is the branded home header; with one it is a back bar. */
export function Header({ title, back = true, to }: { title?: string; back?: boolean; to?: string }) {
  const nav = useNavigate();
  const b = useBrand();
  const [help, setHelp] = useState(false);
  const here = useLocation().pathname;
  const me = useCustomer();
  return (
    <header className="topbar">
      {title !== undefined ? (
        <>
          {back && <button className="iconbtn" aria-label="Back" onClick={() => (to ? nav(to) : nav(-1))}><ArrowLeft size={22} /></button>}
          {title && <h1 className="bartitle">{title}</h1>}
        </>
      ) : (
        <Link to="/" className="brandlink" aria-label={`${b.name} home`}><Logo /><b>{b.name}</b></Link>
      )}
      <span style={{ flex: 1 }} />
      {me && <nav className="topnav" aria-label="Main">
        {([['/spaces', 'Book'], ['/bookings', 'My bookings'], ['/invoices', 'Invoices'], ['/profile', 'Profile']] as const).map(([to, t]) => <Link key={to} to={to} className={(to === '/spaces' ? here === '/spaces' || here.startsWith('/p/') || here.startsWith('/checkout') : here.startsWith(to)) ? 'on' : ''}>{t}</Link>)}
      </nav>}
      <button className="iconbtn" aria-label={`Talk to ${b.name}`} onClick={() => setHelp(true)}><MessageCircle size={22} /></button>
      {title === undefined && me && <Link className="iconbtn" aria-label="Profile" to="/profile"><User size={22} /></Link>}
      {title === undefined && !me && <Link className="btn primary sm" to="/signin">Sign in</Link>}
      {help && <SupportSheet onClose={() => setHelp(false)} />}
    </header>
  );
}

/** The sticky action bar with the "Powered by Cowos" badge under it (FR-BA-043). */
export function Bar({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="bar">
      {note && <div className="barnote">{note}</div>}
      {children}
      <div className="powered"><i /> Powered by Cowos</div>
    </div>
  );
}

export function Tabbar({ active }: { active: 'book' | 'bookings' | 'invoices' | 'profile' }) {
  const me = useCustomer();
  if (!me) return null;
  const items = [['book', '/spaces', Home, 'Book'], ['bookings', '/bookings', CalendarDays, 'My bookings'], ['invoices', '/invoices', FileText, 'Invoices'], ['profile', '/profile', User, 'Profile']] as const;
  return (
    <nav className="tabbar" aria-label="Main">
      {items.map(([k, to, Ic, label]) => (
        <Link key={k} to={to} className={active === k ? 'on' : ''} aria-current={active === k ? 'page' : undefined}><Ic size={22} /><span>{label}</span></Link>
      ))}
    </nav>
  );
}

export function SupportLine() {
  const s = useSupport();
  return <p className="supportline">Need help? Call <a href={s.tel}>{s.phone}</a> or <a href={s.wa} target="_blank" rel="noreferrer">WhatsApp {s.name}</a>.</p>;
}

/** Test mode ribbon (FR-BA-018). */
export function TestRibbon() {
  const db = useDb();
  if (db.tenant.razorpay.mode !== 'Test') return null;
  return <div className="ribbon">Test mode · no real money moves</div>;
}

const ToastCtx = createContext<(m: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastHost({ children }: { children: ReactNode }) {
  const [m, setM] = useState('');
  const show = useCallback((t: string) => { setM(t); setTimeout(() => setM(''), 3200); }, []);
  return <ToastCtx.Provider value={show}>{children}{m && <div className="toast" role="status">{m}</div>}</ToastCtx.Provider>;
}

export function Banner({ kind = 'info', children, onClose }: { kind?: 'info' | 'warn' | 'bad' | 'ok'; children: ReactNode; onClose?: () => void }) {
  return <div className={`banner ${kind}`} role={kind === 'bad' ? 'alert' : 'status'}><div>{children}</div>{onClose && <button className="iconbtn sm" aria-label="Dismiss" onClick={onClose}><X size={16} /></button>}</div>;
}

export function Skeleton({ rows = 4 }: { rows?: number }) {
  return <div className="list" aria-busy="true" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <div key={i} className="lrow skel"><i /></div>)}</div>;
}

export function download(name: string, text: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}

/** A QR-looking pattern made from the code, so the pass looks like a pass. Not scannable. */
export function QrArt({ value, size = 220 }: { value: string; size?: number }) {
  const n = 25;
  let seed = 0; for (const ch of value) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const cells: boolean[] = [];
  const finder = (r: number, c: number) => (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells.push(finder(r, c) ? false : rnd() > 0.52);
  const f = (r0: number, c0: number) => [[0, 0, 7, 7, true], [1, 1, 5, 5, false], [2, 2, 3, 3, true]].map(([a, b, w, h, on], i) => <rect key={`${r0}${c0}${i}`} x={c0 + (b as number)} y={r0 + (a as number)} width={w as number} height={h as number} fill={on ? '#000' : '#fff'} />);
  return (
    <svg width={size} height={size} viewBox={`-1 -1 ${n + 2} ${n + 2}`} role="img" aria-label="QR code for check-in" shapeRendering="crispEdges">
      <rect x={-1} y={-1} width={n + 2} height={n + 2} fill="#fff" />
      {cells.map((on, i) => on ? <rect key={i} x={i % n} y={Math.floor(i / n)} width={1} height={1} fill="#000" /> : null)}
      {f(0, 0)}{f(0, n - 7)}{f(n - 7, 0)}
    </svg>
  );
}

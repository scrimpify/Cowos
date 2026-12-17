import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, ChevronDown, Clock, FileText, Home, Wallet, MapPin, MessageCircle, Palette, Phone, User, X } from 'lucide-react';
import { Scene } from './Scene';
import { FONT_PAIRS, PALETTES, rolesFor, seatsOf, todayIso, useDb, type Brand, type Customer, type Db, type Period } from '@cowos/proto-shared';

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
  units?: string[]; // several chosen rooms or cabins, booked together
  extras?: { productId: string; unit: string }[]; // cabins or rooms picked on a desk map, booked with the desks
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
/* Prototype only: preview the booking app in another tenant's colours. In the product the space owner picks these in Tenant Admin. */
const PKEY = 'cowos-proto-brand-preview-v1';
const pl = new Set<() => void>();
const readPreview = () => localStorage.getItem(PKEY) ?? '';
export function setBrandPreview(p: Partial<Brand> | undefined) { if (p) localStorage.setItem(PKEY, JSON.stringify(p)); else localStorage.removeItem(PKEY); pl.forEach((l) => l()); }
export function useBrandPreview(): Partial<Brand> | undefined {
  const raw = useSyncExternalStore((cb) => { pl.add(cb); return () => pl.delete(cb); }, readPreview);
  try { return raw ? (JSON.parse(raw) as Partial<Brand>) : undefined; } catch { return undefined; }
}
export function useBrand(): Brand {
  const db = useDb();
  const pv = useBrandPreview();
  const base = db.tenant.publishedBrand ?? db.tenant.brand;
  return pv ? { ...base, ...pv } : base;
}

/* ---------- which branch the customer is booking at ---------- */
const LKEY = 'cowos-proto-ba-branch-v1';
const ll = new Set<() => void>();
export function setBranch(id: string) { localStorage.setItem(LKEY, id); ll.forEach((l) => l()); }
export function useBranchChosen(): boolean {
  return useSyncExternalStore((cb) => { ll.add(cb); return () => ll.delete(cb); }, () => !!localStorage.getItem(LKEY));
}
export function useBranch(): Db['locations'][number] {
  const db = useDb();
  const id = useSyncExternalStore((cb) => { ll.add(cb); return () => ll.delete(cb); }, () => localStorage.getItem(LKEY) ?? '');
  return db.locations.find((l) => l.id === id) ?? db.locations[0];
}

export function BrandStyle() {
  const b = useBrand();
  const [sysDark, setSysDark] = useState(window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);
  useEffect(() => { const m = window.matchMedia?.('(prefers-color-scheme: dark)'); if (!m) return; const h = (e: MediaQueryListEvent) => setSysDark(e.matches); m.addEventListener('change', h); return () => m.removeEventListener('change', h); }, []);
  const dark = b.mode === 'dark' || (b.mode === 'auto' && sysDark);
  const r = rolesFor(b, dark);
  const fp = FONT_PAIRS[b.fontPair] ?? FONT_PAIRS['metro-a'];
  const radius = b.buttonShape === 'pill' ? '999px' : b.buttonShape === 'square' ? '4px' : '12px';
  useEffect(() => {
    const fam = [...new Set([fp.display, fp.body])].map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700`).join('&');
    let l = document.getElementById('brand-font') as HTMLLinkElement | null;
    if (!l) { l = document.createElement('link'); l.id = 'brand-font'; l.rel = 'stylesheet'; document.head.appendChild(l); }
    l.href = `https://fonts.googleapis.com/css2?${fam}&display=swap`;
  }, [fp.display, fp.body]);
  const dim = dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)';
  return <style>{`:root{--bg:${r.bg};--surface:${r.surface};--text:${r.text};--muted:${r.muted};--border:${r.border};--primary:${r.primary};--on-primary:${r.onPrimary};--tint:${r.tint};--secondary:${r.secondary};--soft:color-mix(in srgb, ${r.primary} 7%, ${r.surface});--line:color-mix(in srgb, ${r.border} 70%, ${r.surface});--accent:${r.accent};--on-accent:${r.onAccent};--radius:${radius};--font-display:'${fp.display}',system-ui,sans-serif;--font-body:'${fp.body}',system-ui,sans-serif;--dim:${dim};color-scheme:${dark ? 'dark' : 'light'};}`}</style>;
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
  // rendered on <body>: a sheet opened from the sticky header (blurred, so it traps fixed children) still covers the screen
  useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = o; }; }, []);
  return createPortal(
    <div className="sheetback" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheethead">
          <div className="grab" aria-hidden />
          {title && <h2>{title}</h2>}
          <button className="sheetx" aria-label="Close" onClick={onClose}><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** Help route on every page and error screen: the tenant's own phone and WhatsApp (FR-BA-044). */
export function useSupport() {
  const db = useDb();
  const b = useBrand();
  const branch = useBranch();
  const phone = branch.phone;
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
  const [pick, setPick] = useState(false);
  const here = useLocation().pathname;
  const me = useCustomer();
  const db = useDb();
  const branch = useBranch();
  // C41: four places; Payments holds what is due, refunds, payment history with invoices, and day-pass packs
  const tabs = [['/spaces', 'Book a space'], ['/bookings', 'My bookings'], ['/payments', 'Payments'], ['/profile', 'Profile']] as const;
  return (
    <header className="topbar">
      <div className="topin">
        {title !== undefined ? (
          <>
            {back && <button className="iconbtn" aria-label="Back" onClick={() => (to ? nav(to) : nav(-1))}><ArrowLeft size={22} /></button>}
            {title && <h1 className="bartitle">{title}</h1>}
          </>
        ) : (
          <div className="brandwrap">
            <Link to="/" className="brandlink" aria-label={`${b.name} home`}><Logo size={36} /></Link>
            <div className="brandtext">
              <Link to="/" className="brandname">{b.name}</Link>
              <button className="branchbtn" onClick={() => setPick(true)} aria-haspopup="dialog">{branch.name}{db.locations.length > 1 && <ChevronDown size={14} />}</button>
            </div>
          </div>
        )}
        <span style={{ flex: 1 }} />
        {me && title === undefined && <nav className="topnav" aria-label="Main">
          {tabs.map(([t, l]) => <Link key={t} to={t} className={(t === '/spaces' ? here === '/spaces' || here.startsWith('/p/') || here.startsWith('/checkout') : here.startsWith(t)) ? 'on' : ''}>{l}</Link>)}
        </nav>}
        <button className="iconbtn" aria-label={`Talk to ${b.name}`} title="Need help?" onClick={() => setHelp(true)}><MessageCircle size={21} /></button>
        {title === undefined && me && <Link className="avatar sm" aria-label="Profile" to="/profile">{me.name.split(' ').map((x) => x[0]).slice(0, 2).join('')}</Link>}
        {title === undefined && !me && <Link className="btn primary sm" to="/signin">Sign in</Link>}
      </div>
      {help && <SupportSheet onClose={() => setHelp(false)} />}
      {pick && <BranchPicker onClose={() => setPick(false)} />}
    </header>
  );
}

/** The sticky action bar with the "Powered by Cowos" badge under it (FR-BA-043). */
export function Bar({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <div className="bar">
      <div className="barin">
        {note && <div className="barnote">{note}</div>}
        {children}
        <div className="powered"><i /> Powered by Cowos</div>
      </div>
    </div>
  );
}

export function Tabbar({ active }: { active: 'book' | 'bookings' | 'payments' | 'profile' }) {
  const me = useCustomer();
  const db = useDb();
  if (!me) return null;
  // C41: a dot on Payments when something is waiting to be paid
  const due = db.bookings.filter((b) => b.customerId === me.id && b.status === 'Awaiting payment' && (b.holdUntil == null || b.holdUntil > Date.now())).length;
  const items = [['book', '/spaces', Home, 'Home'], ['bookings', '/bookings', CalendarDays, 'Bookings'], ['payments', '/payments', Wallet, 'Payments'], ['profile', '/profile', User, 'Profile']] as const;
  return (
    <nav className="tabbar" aria-label="Main">
      {items.map(([k, to, Ic, label]) => (
        <Link key={k} to={to} className={active === k ? 'on' : ''} aria-current={active === k ? 'page' : undefined}><span className="ti" style={{ position: 'relative' }}><Ic size={21} />{k === 'payments' && due > 0 && <i aria-label={`${due} to pay`} style={{ position: 'absolute', top: -2, right: -4, width: 9, height: 9, borderRadius: 9, background: 'var(--bad, #c0392b)' }} />}</span><span>{label}</span></Link>
      ))}
    </nav>
  );
}

/** The booking steps, so a customer always knows where they are and what is left. */
export function flowSteps(db: Db, productId: string): string[] {
  const p = db.products.find((x) => x.id === productId);
  const hasMap = !!p && p.seatChoice !== 'Off' && seatsOf(db, productId).length > 0;
  return hasMap ? ['Branch and time', 'Seat', 'Check details', 'Pay'] : ['Branch and time', 'Check details', 'Pay'];
}
export function Progress({ steps, at }: { steps: string[]; at: string }) {
  const i = Math.max(0, steps.indexOf(at));
  return (
    <div className="progress-steps" aria-label={`Step ${i + 1} of ${steps.length}: ${steps[i]}`}>
      <div className="ps-bars" aria-hidden>{steps.map((s, k) => <i key={s} className={k < i ? 'done' : k === i ? 'on' : ''} />)}</div>
      <div className="ps-text"><span>Step {i + 1} of {steps.length}</span><b>{steps[i]}</b>{i < steps.length - 1 && <span className="ps-next">Next: {steps[i + 1]}</span>}</div>
    </div>
  );
}

/** Prototype only: try the booking app in the sample colour sets from Tenant Admin. */
export function ThemeSampler() {
  const [open, setOpen] = useState(false);
  const db = useDb();
  const pv = useBrandPreview();
  const b = useBrand();
  const pub = db.tenant.publishedBrand ?? db.tenant.brand;
  const set = (p: Partial<Brand>) => setBrandPreview({ ...(pv ?? {}), ...p });
  const fonts: [string, string][] = [['pro-a', 'Inter'], ['metro-a', 'Schibsted + Hind'], ['campus-a', 'Bricolage + Karla'], ['campus-b', 'Sora + Hind'], ['suite-b', 'Instrument Sans'], ['courtyard-a', 'Alegreya Sans']];
  return (
    <>
      <button className="themefab" onClick={() => setOpen(true)} aria-haspopup="dialog"><Palette size={13} /> Try another tenant's look</button>
      {open && (
        <Sheet title="Try another tenant's look" onClose={() => setOpen(false)}>
          <p className="small muted" style={{ marginTop: 0 }}>Prototype only. Each space owner picks these in <b>Tenant Admin → Website → Edit website</b>, and the booking app follows. Customers never see this panel.</p>
          <span className="label">Colours</span>
          <div className="palgrid">
            <button className={`pal ${!pv?.primary ? 'on' : ''}`} onClick={() => { const { primary, secondary, accent, background, ...rest } = pv ?? {}; void primary; void secondary; void accent; void background; setBrandPreview(Object.keys(rest).length ? rest : undefined); }}>
              <span className="sw"><i style={{ background: pub.primary }} /><i style={{ background: pub.secondary }} /><i style={{ background: pub.accent }} /></span><span>As published</span>{!pv?.primary && <Check size={14} />}
            </button>
            {PALETTES.map((p) => { const on = pv?.primary === p.primary; return (
              <button key={p.name} className={`pal ${on ? 'on' : ''}`} onClick={() => set({ primary: p.primary, secondary: p.secondary, accent: p.accent, background: p.background })}>
                <span className="sw"><i style={{ background: p.primary }} /><i style={{ background: p.secondary }} /><i style={{ background: p.accent }} /></span><span>{p.name}</span>{on && <Check size={14} />}
              </button>
            ); })}
          </div>
          <span className="label">Font</span>
          <div className="chips">{fonts.map(([k, l]) => <button key={k} className="chip" aria-pressed={b.fontPair === k} onClick={() => set({ fontPair: k })} style={{ fontFamily: `'${FONT_PAIRS[k].display}'` }}>{l}</button>)}</div>
          <span className="label">Button shape</span>
          <div className="seg">{(['rounded', 'pill', 'square'] as const).map((k) => <button key={k} aria-pressed={b.buttonShape === k} onClick={() => set({ buttonShape: k })}>{k[0].toUpperCase() + k.slice(1)}</button>)}</div>
          <span className="label">Light or dark</span>
          <div className="seg">{(['light', 'dark'] as const).map((k) => <button key={k} aria-pressed={(b.mode === 'auto' ? 'light' : b.mode) === k} onClick={() => set({ mode: k })}>{k === 'light' ? 'Light' : 'Dark'}</button>)}</div>
          <div className="row" style={{ display: 'flex', gap: 8, marginTop: 18 }}>
            <button className="btn" style={{ flex: 1 }} onClick={() => setBrandPreview(undefined)}>Back to {pub.name}'s look</button>
            <button className="btn primary" style={{ flex: 1 }} onClick={() => setOpen(false)}>Done</button>
          </div>
        </Sheet>
      )}
    </>
  );
}

export function SupportLine() {
  const s = useSupport();
  return <p className="supportline">Need help? Call <a href={s.tel}>{s.phone}</a> or <a href={s.wa} target="_blank" rel="noreferrer">WhatsApp {s.name}</a>.</p>;
}

/** Test mode ribbon (FR-BA-018). */
export function TestRibbon() {
  const db = useDb();
  return <div className="ribbon"><span>{db.tenant.razorpay.mode === 'Test' ? 'Test mode · no real money moves' : 'Prototype'}</span><ThemeSampler /></div>;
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

/** Choose a branch, like choosing a city: every branch with its photo, address, hours and starting prices. */
export function BranchPicker({ onClose, first }: { onClose: () => void; first?: boolean }) {
  const db = useDb();
  const cur = useBranch();
  const chosen = useBranchChosen();
  const b = useBrand();
  const pick = (id: string) => { setBranch(id); onClose(); };
  const from = (locId: string, t: string, per: 'day' | 'hour') => {
    const ps = db.products.filter((p) => p.locationId === locId && p.visibility === 'Public' && p.type === t && p.prices[per] != null);
    return ps.length ? Math.min(...ps.map((p) => p.prices[per]!)) : undefined;
  };
  return (
    <Sheet title={first ? 'Where do you want to work?' : 'Choose a branch'} onClose={() => (chosen ? onClose() : pick(cur.id))}>
      <p className="muted" style={{ marginTop: 0 }}>{first ? `${b.name} has ${db.locations.length} branches. Pick one; you can change it any time.` : 'Prices, free desks and times change with the branch.'}</p>
      <div className="branchlist">
        {db.locations.map((l, i) => {
          const n = db.products.filter((p) => p.locationId === l.id && p.visibility === 'Public').length;
          const d = from(l.id, 'Hot desk', 'day'), r = from(l.id, 'Meeting room', 'hour');
          return (
            <button key={l.id} className={`branchcard ${l.id === cur.id ? "on" : ""}`} aria-current={l.id === cur.id ? "true" : undefined} onClick={() => pick(l.id)}>
              <div className="bc-img"><Scene kind="hall" variant={i + 1} /></div>
              <div className="bc-body">
                <b>{l.name}{l.id === cur.id && <span className="tag ok" style={{ marginLeft: 8, verticalAlign: "2px" }}>Current</span>}</b>
                <span className="small muted"><MapPin size={13} /> {l.address}, {l.city}</span>
                <span className="small muted"><Clock size={13} /> {l.hours}</span>
                <span className="small">{n} kinds of space{d ? ` · desks from ${'₹' + d.toLocaleString('en-IN')}/day` : ''}{r ? ` · rooms from ${'₹' + r.toLocaleString('en-IN')}/hour` : ''}</span>
              </div>
              {l.id === cur.id && <Check size={18} className="bc-check" />}
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}

/** The branch a space belongs to. */
export function locOf(db: Db, productId: string): Db['locations'][number] {
  const p = db.products.find((x) => x.id === productId);
  return db.locations.find((l) => l.id === p?.locationId) ?? db.locations[0];
}

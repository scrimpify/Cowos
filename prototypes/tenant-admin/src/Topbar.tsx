import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { signOut, useAuth } from './auth';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Building2, CalendarDays, Check, ChevronsUpDown, Inbox, LogOut, Package, Plus, RotateCcw, Search, Settings, User, Users } from 'lucide-react';
import { niceDate, resetDemoData, todayIso, uid, update, useDb } from '@cowos/proto-shared';
import { setLocationId, useLoc } from './loc';
import { Dialog, Field, useToast } from './ui';

const PAGES = [
  ['Home', '/home'], ['Bookings', '/bookings'], ['Customers', '/customers'], ['Enquiries', '/enquiries'], ['Workspaces and prices', '/products'],
  ['Seat maps', '/seat-maps'], ['Floors and desk types', '/floors'], ['Facilities', '/amenities'], ['Cancellation rules', '/policies'], ['Day-pass packs', '/packs'], ['Discount codes', '/promos'],
  ['Edit website', '/site'], ['Customer payments', '/payments'], ['Razorpay KYC', '/payments/kyc'], ['Your Cowos plan', '/billing'], ['Reports', '/reports'],
  ['Team', '/team'], ['Settings', '/settings'],
] as const;

export type NavSection = { label: string; to: string; icon: ReactElement; badge?: number; sub?: [string, string][] };

/** Closes a menu on a click outside it, on Escape, and when the page changes. */
function useOutside(ref: React.RefObject<HTMLElement | null>, close: () => void) {
  const path = useLocation().pathname;
  const last = useRef(close); last.current = close;
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) last.current(); };
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') last.current(); };
    document.addEventListener('mousedown', h); document.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); document.removeEventListener('keydown', k); };
  }, [ref]);
  useEffect(() => { last.current(); }, [path]);
}

/** Branch switcher. Every branch-scoped page follows the branch picked here. */
function BranchMenu() {
  const db = useDb();
  const toast = useToast();
  const loc = useLoc(db);
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useOutside(box, () => setOpen(false));
  return (
    <div className="menuwrap branch" ref={box}>
      <button className="branchbtn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="bi"><Building2 size={16} /></span>
        <span className="bt"><small>Branch</small><b>{loc.name}</b></span>
        <ChevronsUpDown size={15} />
      </button>
      {open && (
        <div className="pop" role="menu">
          <div className="pophead">Your branches</div>
          {db.locations.map((l) => (
            <button key={l.id} role="menuitemradio" aria-checked={l.id === loc.id} className="popitem" onClick={() => { setLocationId(l.id); setOpen(false); toast(`Showing ${l.name}`); }}>
              <Building2 size={18} /><span><b>{l.name}</b><div className="small muted">{l.city} · {db.products.filter((p) => p.locationId === l.id).length} workspaces</div></span>
              {l.id === loc.id && <Check size={18} className="tick" />}
            </button>
          ))}
          <div className="popsep" />
          <button className="popitem" onClick={() => { setOpen(false); setAdding(true); }}><Plus size={18} />Add a branch</button>
        </div>
      )}
      {adding && <AddBranch onClose={() => setAdding(false)} />}
    </div>
  );
}

function AccountMenu() {
  const db = useDb();
  const auth = useAuth();
  const nav = useNavigate();
  const me = db.staff.find((s) => s.id === auth.staffId) ?? db.staff[0];
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useOutside(box, () => setOpen(false));
  const go = (to: string) => { setOpen(false); nav(to); };
  return (
    <div className="menuwrap" ref={box}>
      <button className="me" aria-label="Account menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="avatar">{me.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
        <span className="mename"><b>{me.name}</b><span>{me.role}</span></span>
        <ChevronsUpDown size={15} />
      </button>
      {open && (
        <div className="pop up" role="menu">
          <div className="pophead">{db.tenant.brand.name}</div>
          <button className="popitem" onClick={() => go('/settings')}><Settings size={18} />Settings</button>
          <button className="popitem" onClick={() => go('/team')}><User size={18} />Team</button>
          <div className="popsep" />
          <button className="popitem" onClick={() => { if (confirm('Reset all demo data?')) { resetDemoData(); setLocationId('loc-1'); nav('/home'); } setOpen(false); }}><RotateCcw size={18} />Reset demo data</button>
          <button className="popitem" onClick={() => go('/onboarding')}><RotateCcw size={18} />Replay onboarding</button>
          <button className="popitem" onClick={() => { setOpen(false); signOut(); }}><LogOut size={18} />Sign out</button>
        </div>
      )}
    </div>
  );
}

/** Left sidebar: the tenant, the branch, eight sections. The open section lists its pages underneath. */
export function Sidebar({ sections, current }: { sections: NavSection[]; current?: NavSection }) {
  const db = useDb();
  const t = db.tenant;
  return (
    <aside className="sidebar" aria-label="Main">
      <Link to="/home" className="brandmark" aria-label={`${t.brand.name} home`}>
        <span className="logo">{t.brand.logoText}</span>
        <span><b>{t.brand.name}</b><small>Tenant Admin</small></span>
      </Link>
      <BranchMenu />
      <nav className="sidenav">
        {sections.map((s) => {
          const on = current === s;
          return (
            <div key={s.label} className={`navgroup ${on ? 'open' : ''}`}>
              <NavLink to={s.to} className={() => `navitem ${on ? 'active' : ''}`}>
                {s.icon}<span>{s.label}</span>{!!s.badge && <span className="count">{s.badge}</span>}
              </NavLink>
              {on && s.sub && (
                <div className="navsub">
                  {s.sub.map(([label, to]) => <NavLink key={to} to={to} end={to !== '/payments'} className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink>)}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="sidefoot">
        {t.status === 'Trial' && (
          <Link to="/billing" className="trialcard2">
            <span className="row between"><b>Free trial</b><span>{t.trial.days - t.trial.dayOf} days left</span></span>
            <span className="meterbar"><i style={{ width: `${(t.trial.bookingsSoFar / t.trial.milestone) * 100}%` }} /></span>
            <small>{t.trial.bookingsSoFar} of {t.trial.milestone} bookings · Choose a plan</small>
          </Link>
        )}
        <AccountMenu />
      </div>
    </aside>
  );
}

/** Slim bar above every page: search, alerts and the one action staff use most. */
export function Topbar() {
  const db = useDb();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const [bell, setBell] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const searchBox = useRef<HTMLDivElement>(null);
  const bellBox = useRef<HTMLDivElement>(null);
  useOutside(searchBox, () => setFocus(false));
  useOutside(bellBox, () => setBell(false));

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); input.current?.focus(); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    const out: { icon: ReactElement; title: string; sub: string; to: string }[] = [];
    PAGES.filter(([n]) => n.toLowerCase().includes(s)).forEach(([n, to]) => out.push({ icon: <Settings size={18} />, title: n, sub: 'Page', to }));
    db.customers.filter((c) => [c.name, c.phone, c.email, c.company ?? ''].some((v) => v.toLowerCase().includes(s))).slice(0, 4)
      .forEach((c) => out.push({ icon: <Users size={18} />, title: c.name, sub: `Customer · ${c.phone}`, to: '/customers' }));
    db.bookings.filter((b) => b.ref.toLowerCase().includes(s) || (b.seatLabel ?? '').toLowerCase() === s || db.customers.find((c) => c.id === b.customerId)!.name.toLowerCase().includes(s)).slice(0, 4)
      .forEach((b) => out.push({ icon: <CalendarDays size={18} />, title: `${b.ref} · ${db.customers.find((c) => c.id === b.customerId)!.name}`, sub: `Booking · ${niceDate(b.date)}`, to: `/bookings/${b.id}` }));
    db.products.filter((p) => p.name.toLowerCase().includes(s)).forEach((p) => out.push({ icon: <Package size={18} />, title: p.name, sub: `Workspace · ${db.locations.find((l) => l.id === p.locationId)?.name}`, to: '/products' }));
    return out.slice(0, 8);
  }, [q, db]);

  const go = (to: string) => { nav(to); setQ(''); setFocus(false); input.current?.blur(); };

  const alerts = [
    ...db.enquiries.filter((e) => e.status === 'New').map((e) => ({ icon: <Inbox size={18} />, text: `New ${e.kind.toLowerCase()} from ${e.name}`, to: '/enquiries' })),
    ...db.bookings.filter((b) => b.status === 'Pending').map((b) => ({ icon: <CalendarDays size={18} />, text: `Request to book from ${db.customers.find((c) => c.id === b.customerId)!.name}`, to: `/bookings/${b.id}` })),
    ...db.bookings.filter((b) => b.date === todayIso() && b.status === 'Confirmed').slice(0, 2).map((b) => ({ icon: <Bell size={18} />, text: `${db.customers.find((c) => c.id === b.customerId)!.name} arrives today at ${b.start}`, to: `/bookings/${b.id}` })),
  ];

  return (
    <header className="topbar">
      <Link to="/home" className="brandmark mobile-only" aria-label="Home"><span className="logo">{db.tenant.brand.logoText}</span></Link>
      <div className="mobile-only"><BranchMenu /></div>
      <div className="search" ref={searchBox}>
        <Search size={17} aria-hidden />
        <input ref={input} type="search" value={q} placeholder="Search bookings, customers or pages" aria-label="Search" role="combobox" aria-expanded={focus && results.length > 0}
          onFocus={() => setFocus(true)} onChange={(e) => { setQ(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            if (e.key === 'Enter' && results[active]) go(results[active].to);
            if (e.key === 'Escape') { setQ(''); setFocus(false); input.current?.blur(); }
          }} />
        <kbd>Ctrl K</kbd>
        {focus && q && (
          <div className="pop searchpop" role="listbox">
            {results.length === 0 && <div className="popempty">Nothing matches "{q}".</div>}
            {results.map((r, i) => (
              <button key={i} role="option" aria-selected={i === active} className={`popitem ${i === active ? 'on' : ''}`} onMouseEnter={() => setActive(i)} onClick={() => go(r.to)}>
                {r.icon}<span><b>{r.title}</b><span className="muted small"> {r.sub}</span></span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="spacer" />
      <div className="menuwrap" ref={bellBox}>
        <button className="iconbtn" aria-label={`Notifications, ${alerts.length}`} onClick={() => setBell(!bell)}>
          <Bell size={18} />{alerts.length > 0 && <span className="badge">{alerts.length}</span>}
        </button>
        {bell && (
          <div className="pop right">
            <div className="pophead">Needs your attention</div>
            {alerts.length === 0 && <div className="popempty">You're all caught up.</div>}
            {alerts.map((a, i) => <button key={i} className="popitem" onClick={() => { setBell(false); nav(a.to); }}>{a.icon}<span>{a.text}</span></button>)}
          </div>
        )}
      </div>
    </header>
  );
}

/** A new branch starts empty: no floors, products or seat maps until the owner adds them. */
function AddBranch({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const nav = useNavigate();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const ok = name.trim().length > 1 && address.trim().length > 5;
  return (
    <Dialog title="Add a branch" onClose={onClose}>
      <p className="muted">Each branch has its own floors, seat maps, workspaces, prices and opening hours. Customers pick the branch in the booking app.</p>
      <Field label="Branch name" hint="What customers see, for example Banjara Hills"><input type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
      <Field label="Address"><input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Floor, building, street, area" /></Field>
      <Field label="City"><input type="text" value={city} onChange={(e) => setCity(e.target.value)} /></Field>
      <div className="row">
        <button className="btn primary" disabled={!ok} onClick={() => {
          const id = uid('loc');
          update((d) => { d.locations.push({ id, name: name.trim(), address: address.trim(), city, hours: 'Mon–Sat 9:00–19:00', phone: '', holidays: [], checkInWindowMins: 30, selfCheckIn: false }); d.floors.push({ id: uid('fl'), locationId: id, name: 'Ground floor', planOpacity: 0.4 }); });
          setLocationId(id); onClose(); toast(`${name.trim()} added. Set its workspaces and seat map next.`); nav('/home');
        }}>Add branch</button>
        <button className="btn" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}

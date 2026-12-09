import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { signOut, useAuth } from './auth';
import { useNavigate } from 'react-router-dom';
import { Bell, CalendarDays, ChevronDown, Inbox, LogOut, MapPin, Package, RotateCcw, Search, Settings, User, Users } from 'lucide-react';
import { niceDate, resetDemoData, todayIso, useDb } from '@cowos/proto-shared';

const PAGES = [
  ['Today', '/today'], ['Bookings', '/bookings'], ['Customers', '/customers'], ['Enquiries', '/enquiries'], ['Products and prices', '/products'],
  ['Seat maps', '/seat-maps'], ['Floors and seat types', '/floors'], ['Amenities', '/amenities'], ['Promo codes', '/promos'],
  ['Website builder', '/site'], ['Payments and invoices', '/payments'], ['Staff and notifications', '/team'], ['Settings', '/settings'],
] as const;

function useOutside(ref: React.RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [ref, close]);
}

export function Topbar() {
  const db = useDb();
  const auth = useAuth();
  const me = db.staff.find((s) => s.id === auth.staffId) ?? db.staff[0];
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const [menu, setMenu] = useState<'none' | 'bell' | 'me'>('none');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const searchBox = useRef<HTMLDivElement>(null);
  const bellBox = useRef<HTMLDivElement>(null);
  const meBox = useRef<HTMLDivElement>(null);
  useOutside(searchBox, () => setFocus(false));
  useOutside(bellBox, () => setMenu((m) => (m === 'bell' ? 'none' : m)));
  useOutside(meBox, () => setMenu((m) => (m === 'me' ? 'none' : m)));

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
    db.products.filter((p) => p.name.toLowerCase().includes(s)).forEach((p) => out.push({ icon: <Package size={18} />, title: p.name, sub: 'Product', to: '/products' }));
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
      <div className="loc" title="Locations: one in this prototype"><MapPin size={16} />{db.locations[0].name}<ChevronDown size={14} /></div>
      <div className="search" ref={searchBox}>
        <Search size={18} aria-hidden />
        <input ref={input} type="search" value={q} placeholder="Search bookings, customers, pages" aria-label="Search" role="combobox" aria-expanded={focus && results.length > 0}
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
        <button className="iconbtn" aria-label={`Notifications, ${alerts.length}`} onClick={() => setMenu(menu === 'bell' ? 'none' : 'bell')}>
          <Bell size={20} />{alerts.length > 0 && <span className="badge">{alerts.length}</span>}
        </button>
        {menu === 'bell' && (
          <div className="pop right">
            <div className="pophead">Needs your attention</div>
            {alerts.length === 0 && <div className="popempty">You're all caught up.</div>}
            {alerts.map((a, i) => <button key={i} className="popitem" onClick={() => { setMenu('none'); nav(a.to); }}>{a.icon}<span>{a.text}</span></button>)}
          </div>
        )}
      </div>
      <div className="menuwrap" ref={meBox}>
        <button className="me" aria-label="Account menu" onClick={() => setMenu(menu === 'me' ? 'none' : 'me')}>
          <span className="avatar">{me.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span><span className="mename"><b>{me.name}</b><span>{me.role}</span></span><ChevronDown size={14} />
        </button>
        {menu === 'me' && (
          <div className="pop right">
            <div className="pophead">{db.tenant.brand.name}</div>
            <button className="popitem" onClick={() => { setMenu('none'); nav('/settings'); }}><Settings size={18} />Settings</button>
            <button className="popitem" onClick={() => { setMenu('none'); nav('/team'); }}><User size={18} />Staff and notifications</button>
            <button className="popitem" onClick={() => { if (confirm('Reset all demo data?')) { resetDemoData(); nav('/today'); } setMenu('none'); }}><RotateCcw size={18} />Reset demo data</button>
            <button className="popitem" onClick={() => { setMenu('none'); nav('/onboarding'); }}><RotateCcw size={18} />Replay onboarding</button>
            <button className="popitem" onClick={() => { setMenu('none'); signOut(); }}><LogOut size={18} />Sign out</button>
          </div>
        )}
      </div>
    </header>
  );
}

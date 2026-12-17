import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { BadgeIndianRupee, Building2, ClipboardCheck, ExternalLink, Gauge, History, LayoutGrid, LifeBuoy, LogOut, MoreHorizontal, RotateCcw, Search, Settings, ShieldAlert, Ticket } from 'lucide-react';
import { appUrl, resetDemoData, resetPlatform, todayIso, useDb, usePlatform } from '@cowos/proto-shared';
import { ToastProvider, useToast } from './ui';
import { setSupport, signIn, tenantName, useSession, useSupport, useTenants } from './data';
import { SignIn } from './pages/SignIn';
import { Overview } from './pages/Overview';
import { Tenants } from './pages/Tenants';
import { TenantDetail } from './pages/TenantDetail';
import { Reviews } from './pages/Reviews';
import { BillingOps } from './pages/BillingOps';
import { Plans } from './pages/Plans';
import { Offers } from './pages/Offers';
import { Support } from './pages/Support';
import { SettingsPage } from './pages/SettingsPage';
import { Audit } from './pages/Audit';

export function App() {
  const me = useSession();
  if (!me) return <ToastProvider><SignIn /></ToastProvider>;
  return <ToastProvider><Shell /></ToastProvider>;
}

function Shell() {
  const p = usePlatform();
  const db = useDb();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const waiting = p.reviews.filter((r) => r.status === 'Waiting').length;
  const today = todayIso();
  const overdue = [...p.invoices, ...db.billing.invoices].filter((i) => !i.paid && i.due < today).length;
  const newDemos = p.demos.filter((d) => d.status === 'New').length;

  const NAV: { grp?: string; to: string; label: string; icon: ReactNode; count?: number }[] = [
    { to: '/', label: 'Overview', icon: <Gauge size={18} /> },
    { grp: 'Tenants', to: '/tenants', label: 'Tenants', icon: <Building2 size={18} />, count: newDemos },
    { to: '/reviews', label: 'Publish review', icon: <ClipboardCheck size={18} />, count: waiting },
    { to: '/support', label: 'Support access', icon: <LifeBuoy size={18} /> },
    { grp: 'Money', to: '/billing', label: 'Billing', icon: <BadgeIndianRupee size={18} />, count: overdue },
    { to: '/plans', label: 'Plans and add-ons', icon: <LayoutGrid size={18} /> },
    { to: '/offers', label: 'Offer codes', icon: <Ticket size={18} /> },
    { grp: 'Platform', to: '/settings', label: 'Settings and flags', icon: <Settings size={18} /> },
    { to: '/audit', label: 'Audit log', icon: <History size={18} /> },
  ];

  return (
    <div className="shell">
      <aside className="side" aria-label="Super Admin">
        <div className="brand"><span className="mark" aria-hidden>C</span><div><b>Cowos</b><small>Super Admin</small></div></div>
        <nav className="nav">
          {NAV.map((n) => (
            <div key={n.to} style={{ display: 'contents' }}>
              {n.grp && <div className="grp">{n.grp}</div>}
              <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => (isActive || (n.to !== '/' && pathname.startsWith(n.to)) ? 'active' : '')}>
                {n.icon}<span>{n.label}</span>{!!n.count && <span className="count" aria-label={`${n.count} need action`}>{n.count}</span>}
              </NavLink>
            </div>
          ))}
        </nav>
        <div className="sidefoot"><span className="proto">Prototype</span><div>ops.cowos.scrimpifysoftware.com</div><div>Mock data, nothing is sent.</div></div>
      </aside>
      <div className="content">
        <Topbar />
        <SupportBar />
        <main className="main">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/tenants" element={<Tenants />} />
            <Route path="/tenants/:id" element={<TenantDetail />} />
            <Route path="/reviews" element={<Reviews />} />
            <Route path="/billing" element={<BillingOps />} />
            <Route path="/plans" element={<Plans />} />
            <Route path="/offers" element={<Offers />} />
            <Route path="/support" element={<Support />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/audit" element={<Audit />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
      <nav className="bottomnav" aria-label="Main">
        <NavLink to="/" end><Gauge size={22} />Overview</NavLink>
        <NavLink to="/tenants"><Building2 size={22} />Tenants</NavLink>
        <NavLink to="/reviews"><ClipboardCheck size={22} />Review</NavLink>
        <NavLink to="/billing"><BadgeIndianRupee size={22} />Billing</NavLink>
        <NavLink to="/settings"><MoreHorizontal size={22} />More</NavLink>
      </nav>
    </div>
  );
}

function Topbar() {
  const me = useSession()!;
  const tenants = useTenants();
  const nav = useNavigate();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const hits = q.trim() ? tenants.filter((t) => [t.name, t.slug, t.owner, t.city, t.email, t.phone].join(' ').toLowerCase().includes(q.trim().toLowerCase())).slice(0, 6) : [];
  return (
    <header className="topbar">
      <div className="search" role="search">
        <Search size={16} aria-hidden />
        <input type="search" aria-label="Find a tenant" placeholder="Find a tenant by name, slug, owner or phone" value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => { if (e.key === 'Enter' && hits[0]) { nav(`/tenants/${hits[0].id}`); setQ(''); setOpen(false); } }} />
        {open && q.trim() && (
          <div className="menu" style={{ left: 0, right: 'auto', width: '100%' }}>
            {hits.length === 0 && <div className="who muted">No tenant matches "{q}".</div>}
            {hits.map((t) => <button key={t.id} onMouseDown={() => { nav(`/tenants/${t.id}`); setQ(''); setOpen(false); }}><b>{t.name}</b><span className="mono muted">{t.slug}</span></button>)}
          </div>
        )}
      </div>
      <span className="grow" />
      <a className="btn ghost sm" href={appUrl('admin')} target="_blank" rel="noreferrer"><ExternalLink size={14} />Tenant Admin</a>
      <div ref={box} style={{ position: 'relative' }}>
        <button className="avatar" aria-haspopup="menu" aria-expanded={menu} aria-label={`Account: ${me.name}`} onClick={() => setMenu(!menu)}>{me.name[0]}</button>
        {menu && (
          <div className="menu" role="menu">
            <div className="who"><b>{me.name}</b> · {me.role}<div className="muted">{me.email}</div></div>
            <button role="menuitem" onClick={() => { if (confirmReset()) { resetPlatform(); toast('Platform demo data reset.'); setMenu(false); } }}><RotateCcw size={16} />Reset Super Admin data</button>
            <button role="menuitem" onClick={() => { if (confirmReset()) { resetPlatform(); resetDemoData(); toast('All demo data reset, Tenant Admin included.'); setMenu(false); } }}><RotateCcw size={16} />Reset all demo data</button>
            <button role="menuitem" onClick={() => signIn(null)}><LogOut size={16} />Sign out</button>
          </div>
        )}
      </div>
    </header>
  );
}

// A two-step confirm without a browser dialog: the first click arms, the second within 4 seconds resets.
let armed = 0;
function confirmReset() { const now = Date.now(); if (now - armed < 4000) { armed = 0; return true; } armed = now; alertOnce(); return false; }
function alertOnce() { const el = document.createElement('div'); el.className = 'toast'; el.textContent = 'Click again to confirm the reset.'; document.body.appendChild(el); setTimeout(() => el.remove(), 3000); }

/** Persistent while SSPL holds a support session (FR-SA-030). */
function SupportBar() {
  const s = useSupport();
  const p = usePlatform();
  if (!s) return null;
  const g = p.grants.find((x) => x.id === s.grantId);
  if (!g || g.status !== 'Granted') { setTimeout(() => setSupport(null)); return null; }
  return (
    <div className="supportbar" role="status">
      <ShieldAlert size={18} />
      <span className="grow">Support session: <b>{tenantName(s.tenantId)}</b>, read only, until {s.until.replace('T', ' ')}. Every view is in the tenant's audit log.</span>
      <Link className="btn sm" to={`/tenants/${s.tenantId}`}>Tenant</Link>
      <button className="btn sm" onClick={() => setSupport(null)}>End session</button>
    </div>
  );
}

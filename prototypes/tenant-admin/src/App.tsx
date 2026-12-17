import { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CalendarDays, Armchair, Inbox, Palette, Settings, Users, Wallet, Home as HomeIcon, MoreHorizontal } from 'lucide-react';
import { useDb } from '@cowos/proto-shared';
import { ToastProvider } from './ui';
import { Sidebar, Topbar, type NavSection as Section } from './Topbar';
import { Home } from './pages/Home';
import { Reports } from './pages/Reports';
import { Policies } from './pages/Policies';
import { AccountBanner, Billing } from './pages/Billing';
import { Invite, SignIn } from './pages/SignIn';
import { SignUp } from './pages/SignUp';
import { useAuth } from './auth';
import { Bookings } from './pages/Bookings';
import { SeatMaps } from './pages/SeatMaps';
import { Products } from './pages/Products';
import { Floors } from './pages/Floors';
import { Amenities } from './pages/Amenities';
import { Promos } from './pages/Promos';
import { Packs } from './pages/Packs';
import { Customers } from './pages/Customers';
import { Enquiries } from './pages/Enquiries';
import { Payments } from './pages/Payments';
import { RazorpayKyc } from './pages/RazorpayKyc';
import { Site } from './pages/Site';
import { Team } from './pages/Team';
import { SettingsPage } from './pages/SettingsPage';
import { Onboarding } from './pages/Onboarding';


/** Eight sections instead of twenty links. The open section lists its pages under it in the sidebar. */
function sections(pending: number, newEnq: number): Section[] {
  return [
    { label: 'Home', to: '/home', icon: <HomeIcon size={19} strokeWidth={1.8} /> },
    { label: 'Bookings', to: '/bookings', icon: <CalendarDays size={19} strokeWidth={1.8} />, badge: pending },
    { label: 'Customers', to: '/customers', icon: <Users size={19} strokeWidth={1.8} /> },
    { label: 'Enquiries', to: '/enquiries', icon: <Inbox size={19} strokeWidth={1.8} />, badge: newEnq },
    { label: 'Workspaces', to: '/products', icon: <Armchair size={19} strokeWidth={1.8} />, sub: [['Workspaces and prices', '/products'], ['Seat maps', '/seat-maps'], ['Floors and desk types', '/floors'], ['Facilities', '/amenities'], ['Cancellation rules', '/policies'], ['Day-pass packs', '/packs']] },
    { label: 'Website', to: '/site', icon: <Palette size={19} strokeWidth={1.8} />, sub: [['Edit website', '/site'], ['Discount codes', '/promos']] },
    { label: 'Payments', to: '/payments', icon: <Wallet size={19} strokeWidth={1.8} />, sub: [['Customer payments', '/payments'], ['Reports', '/reports'], ['Your Cowos plan', '/billing']] },
    { label: 'Settings', to: '/settings', icon: <Settings size={19} strokeWidth={1.8} />, sub: [['Business and branch', '/settings'], ['Team', '/team']] },
  ];
}
const owns = (s: Section, path: string) => [s.to, ...(s.sub ?? []).map((x) => x[1])].some((p) => path === p || path.startsWith(p + '/'));

const PHONE_NAV = [
  { to: '/home', label: 'Home', icon: <HomeIcon size={22} /> },
  { to: '/bookings', label: 'Bookings', icon: <CalendarDays size={22} /> },
  { to: '/products', label: 'Workspaces', icon: <Armchair size={22} /> },
  { to: '/customers', label: 'People', icon: <Users size={22} /> },
  { to: '/settings', label: 'More', icon: <MoreHorizontal size={22} /> },
];

/** A brief skeleton on each page change, so the app feels like it is fetching real data. */
function Routed() {
  const loc = useLocation();
  const [loading, setLoading] = useState(true);
  useEffect(() => { setLoading(true); const t = setTimeout(() => setLoading(false), 200); return () => clearTimeout(t); }, [loc.pathname]);
  if (loading) {
    return (
      <div className="skeleton" aria-busy="true" aria-label="Loading">
        <div className="sk sk-title" /><div className="sk sk-sub" />
        <div className="skrow"><div className="sk sk-stat" /><div className="sk sk-stat" /><div className="sk sk-stat" /></div>
        <div className="sk sk-list" />
      </div>
    );
  }
  return (
    <div className="fade" key={loc.pathname}>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/home" element={<Home />} />
        <Route path="/today" element={<Navigate to="/home" replace />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/policies" element={<Policies />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/bookings/*" element={<Bookings />} />
        <Route path="/customers/*" element={<Customers />} />
        <Route path="/enquiries" element={<Enquiries />} />
        <Route path="/products" element={<Products />} />
        <Route path="/seat-maps" element={<SeatMaps />} />
        <Route path="/floors" element={<Floors />} />
        <Route path="/amenities" element={<Amenities />} />
        <Route path="/promos" element={<Promos />} />
        <Route path="/packs" element={<Packs />} />
        <Route path="/site" element={<Site />} />
        <Route path="/payments" element={<Payments />} />
        <Route path="/payments/kyc" element={<RazorpayKyc />} />
        <Route path="/team" element={<Team />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/onboarding" element={<Onboarding />} />
      </Routes>
    </div>
  );
}

export function App() {
  const db = useDb();
  const auth = useAuth();
  const { pathname } = useLocation();

  const me = db.staff.find((s) => s.id === auth.staffId);
  if (!me || !me.active) return (
    <ToastProvider>
      <Routes>
        <Route path="/signup" element={<SignUp />} />
        <Route path="/invite/:id" element={<Invite />} />
        <Route path="*" element={<SignIn />} />
      </Routes>
    </ToastProvider>
  );
  if (!db.tenant.onboardingDone) return <ToastProvider><Onboarding /></ToastProvider>;

  const newEnq = db.enquiries.filter((e) => e.status === 'New').length;
  const pending = db.bookings.filter((b) => b.status === 'Pending').length;
  const all = sections(pending, newEnq);
  const cur = all.find((s) => owns(s, pathname));
  const studio = pathname === '/site';

  return (
    <ToastProvider>
      <div className={`app ${studio ? 'is-studio' : ''}`}>
        <Sidebar sections={all} current={cur} />
        <div className="content">
          <Topbar />
          <main className="main">
            {cur?.sub && !studio && (
              <nav className="subnav" aria-label={`${cur.label} pages`} key={cur.label + (cur.sub.find(([, to]) => window.location.hash.slice(1).startsWith(to))?.[1] ?? '')}
                ref={(n) => { const a = n?.querySelector<HTMLElement>('a.active'); if (n && a) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; }}>
                {cur.sub.map(([label, to]) => <NavLink key={to} to={to} end={to !== '/payments'} className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink>)}
              </nav>
            )}
            {!studio && <AccountBanner />}
            <Routed />
          </main>
        </div>
      </div>
      <nav className="bottomnav" aria-label="Main">
        {PHONE_NAV.map((i) => (
          <NavLink key={i.to} to={i.to} className={({ isActive }) => (isActive ? 'active' : '')}>{i.icon}{i.label}</NavLink>
        ))}
      </nav>
    </ToastProvider>
  );
}

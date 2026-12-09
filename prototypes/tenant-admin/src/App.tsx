import { useEffect, useState, type ReactElement } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  CalendarDays, Armchair, Gauge, Inbox, LayoutGrid, Package, Palette, Settings, Tag as TagIcon, Users, UserCog, Sparkles, Receipt, Layers, Coffee, Home as HomeIcon, CreditCard, ScrollText, BarChart3,
} from 'lucide-react';
import { useDb } from '@cowos/proto-shared';
import { ToastProvider } from './ui';
import { Topbar } from './Topbar';
import { Home } from './pages/Home';
import { Reports } from './pages/Reports';
import { Policies } from './pages/Policies';
import { Billing } from './pages/Billing';
import { SignIn } from './pages/SignIn';
import { useAuth } from './auth';
import { Today } from './pages/Today';
import { Bookings } from './pages/Bookings';
import { SeatMaps } from './pages/SeatMaps';
import { Products } from './pages/Products';
import { Floors } from './pages/Floors';
import { Amenities } from './pages/Amenities';
import { Promos } from './pages/Promos';
import { Customers } from './pages/Customers';
import { Enquiries } from './pages/Enquiries';
import { Payments } from './pages/Payments';
import { Site } from './pages/Site';
import { Team } from './pages/Team';
import { SettingsPage } from './pages/SettingsPage';
import { Onboarding } from './pages/Onboarding';

type Item = { to: string; label: string; icon: ReactElement; badge?: number };

const PHONE_NAV = [
  { to: '/home', label: 'Home', icon: <HomeIcon size={24} /> },
  { to: '/bookings', label: 'Bookings', icon: <CalendarDays size={24} /> },
  { to: '/seat-maps', label: 'Seats', icon: <Armchair size={24} /> },
  { to: '/customers', label: 'People', icon: <Users size={24} /> },
  { to: '/settings', label: 'More', icon: <Settings size={24} /> },
];

/** A brief skeleton on each page change, so the app feels like it is fetching real data. */
function Routed() {
  const loc = useLocation();
  const [loading, setLoading] = useState(true);
  useEffect(() => { setLoading(true); const t = setTimeout(() => setLoading(false), 220); return () => clearTimeout(t); }, [loc.pathname]);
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
        <Route path="/reports" element={<Reports />} />
        <Route path="/policies" element={<Policies />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/today" element={<Today />} />
        <Route path="/bookings/*" element={<Bookings />} />
        <Route path="/customers/*" element={<Customers />} />
        <Route path="/enquiries" element={<Enquiries />} />
        <Route path="/products" element={<Products />} />
        <Route path="/seat-maps" element={<SeatMaps />} />
        <Route path="/floors" element={<Floors />} />
        <Route path="/amenities" element={<Amenities />} />
        <Route path="/promos" element={<Promos />} />
        <Route path="/site" element={<Site />} />
        <Route path="/payments" element={<Payments />} />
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
  const { brand, status, trial } = db.tenant;

  const me = db.staff.find((s) => s.id === auth.staffId);
  if (!me || !me.active) return <ToastProvider><SignIn /></ToastProvider>;
  if (!db.tenant.onboardingDone) return <ToastProvider><Onboarding /></ToastProvider>;

  const newEnq = db.enquiries.filter((e) => e.status === 'New').length;
  const pending = db.bookings.filter((b) => b.status === 'Pending').length;
  const groups: { group: string; items: Item[] }[] = [
    { group: 'Overview', items: [
      { to: '/home', label: 'Home', icon: <HomeIcon size={20} /> },
      { to: '/today', label: 'Today', icon: <Gauge size={20} /> },
      { to: '/bookings', label: 'Bookings', icon: <CalendarDays size={20} />, badge: pending },
      { to: '/customers', label: 'Customers', icon: <Users size={20} /> },
      { to: '/enquiries', label: 'Enquiries', icon: <Inbox size={20} />, badge: newEnq },
    ] },
    { group: 'Space', items: [
      { to: '/products', label: 'Products and prices', icon: <Package size={20} /> },
      { to: '/seat-maps', label: 'Seat maps', icon: <LayoutGrid size={20} /> },
      { to: '/floors', label: 'Floors and seat types', icon: <Layers size={20} /> },
      { to: '/policies', label: 'Policies', icon: <ScrollText size={20} /> },
      { to: '/amenities', label: 'Amenities', icon: <Coffee size={20} /> },
    ] },
    { group: 'Website', items: [
      { to: '/promos', label: 'Promo codes', icon: <TagIcon size={20} /> },
      { to: '/site', label: 'Website builder', icon: <Palette size={20} /> },
    ] },
    { group: 'Money and account', items: [
      { to: '/reports', label: 'Reports', icon: <BarChart3 size={20} /> },
      { to: '/billing', label: 'Plan and billing', icon: <CreditCard size={20} /> },
      { to: '/payments', label: 'Payments and invoices', icon: <Receipt size={20} /> },
      { to: '/team', label: 'Staff and notifications', icon: <UserCog size={20} /> },
      { to: '/settings', label: 'Settings', icon: <Settings size={20} /> },
    ] },
  ];

  return (
    <ToastProvider>
      <div className="shell">
        <nav className="nav" aria-label="Main">
          <div className="brandmark"><span className="logo">{brand.logoText}</span><span className="bn"><b>{brand.name}</b><small>Tenant Admin</small></span></div>
          {groups.map((g) => (
            <div key={g.group}>
              <h4>{g.group}</h4>
              {g.items.map((i) => (
                <NavLink key={i.to} to={i.to} className={({ isActive }) => (isActive ? 'active' : '')}>
                  {i.icon}<span className="grow">{i.label}</span>{!!i.badge && <span className="count">{i.badge}</span>}
                </NavLink>
              ))}
            </div>
          ))}
          <div className="navfoot">
            <div className="small"><b>{db.tenant.planName}</b></div>
            <div className="small muted">{db.tenant.domain.slug}.sites.scrimpifysoftware.com</div>
          </div>
        </nav>
        <div className="col">
          <Topbar />
          {status === 'Trial' && (
            <div className="banner" role="status">
              <Sparkles size={18} />
              <span><b>Free trial:</b> the full product until {trial.milestone} bookings or day {trial.days}.</span>
              <span className="progress" aria-label={`${trial.bookingsSoFar} of ${trial.milestone} bookings`}><i style={{ width: `${(trial.bookingsSoFar / trial.milestone) * 100}%` }} /></span>
              <span className="small">{trial.bookingsSoFar}/{trial.milestone} bookings · day {trial.dayOf}/{trial.days}</span>
            </div>
          )}
          <main className="main"><Routed /></main>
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

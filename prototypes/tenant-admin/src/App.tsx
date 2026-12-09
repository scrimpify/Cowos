import { useEffect, type ReactElement } from 'react';
import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import {
  Bell, CalendarDays, Armchair, Building2, CreditCard, Gauge, Globe, Inbox, LayoutGrid, Package, Palette,
  Settings, Tag as TagIcon, Users, UserCog, Sparkles, Receipt, Layers, Coffee,
} from 'lucide-react';
import { deriveRoles, resetDemoData, useDb } from '@cowos/proto-shared';
import { ToastProvider } from './ui';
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

const NAV: { group: string; items: { to: string; label: string; icon: ReactElement }[] }[] = [
  { group: 'Operate', items: [
    { to: '/today', label: 'Today', icon: <Gauge size={20} /> },
    { to: '/bookings', label: 'Bookings', icon: <CalendarDays size={20} /> },
    { to: '/customers', label: 'Customers', icon: <Users size={20} /> },
    { to: '/enquiries', label: 'Enquiries', icon: <Inbox size={20} /> },
  ] },
  { group: 'Inventory', items: [
    { to: '/products', label: 'Products and prices', icon: <Package size={20} /> },
    { to: '/seat-maps', label: 'Seat maps', icon: <LayoutGrid size={20} /> },
    { to: '/floors', label: 'Floors and seat types', icon: <Layers size={20} /> },
    { to: '/amenities', label: 'Amenities', icon: <Coffee size={20} /> },
  ] },
  { group: 'Grow', items: [
    { to: '/promos', label: 'Promo codes', icon: <TagIcon size={20} /> },
    { to: '/site', label: 'Website and branding', icon: <Palette size={20} /> },
  ] },
  { group: 'Money and team', items: [
    { to: '/payments', label: 'Payments and invoices', icon: <Receipt size={20} /> },
    { to: '/team', label: 'Staff and notifications', icon: <UserCog size={20} /> },
    { to: '/settings', label: 'Location and hosting', icon: <Settings size={20} /> },
  ] },
];

const PHONE_NAV = [
  { to: '/today', label: 'Today', icon: <Gauge size={24} /> },
  { to: '/bookings', label: 'Bookings', icon: <CalendarDays size={24} /> },
  { to: '/seat-maps', label: 'Seats', icon: <Armchair size={24} /> },
  { to: '/customers', label: 'People', icon: <Users size={24} /> },
  { to: '/settings', label: 'More', icon: <Settings size={24} /> },
];

export function App() {
  const db = useDb();
  const { brand, status, trial } = db.tenant;
  const roles = deriveRoles(brand.primary);

  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty('--primary', roles.primary);
    r.setProperty('--on-primary', roles.onPrimary);
    r.setProperty('--primary-tint', roles.tint);
  }, [roles.primary, roles.onPrimary, roles.tint]);

  if (!db.tenant.onboardingDone) {
    return <ToastProvider><Onboarding /></ToastProvider>;
  }

  return (
    <ToastProvider>
      {status === 'Trial' && (
        <div className="banner" role="status">
          <Sparkles size={18} />
          <span><b>Free trial:</b> full product until {trial.milestone} bookings ({trial.bookingsSoFar} so far) or day {trial.days} (day {trial.dayOf}). SSPL will contact you about a plan before then.</span>
        </div>
      )}
      <div className="shell">
        <nav className="nav" aria-label="Main">
          <div className="brandmark"><span className="logo">{brand.logoText}</span><span>{brand.name}</span></div>
          {NAV.map((g) => (
            <div key={g.group}>
              <h4>{g.group}</h4>
              {g.items.map((i) => (
                <NavLink key={i.to} to={i.to} className={({ isActive }) => (isActive ? 'active' : '')}>{i.icon}{i.label}</NavLink>
              ))}
            </div>
          ))}
          <h4>Prototype</h4>
          <a href="#/onboarding" onClick={(e) => { e.preventDefault(); location.hash = '#/onboarding'; }}><Building2 size={20} />Onboarding wizard</a>
          <a href="#" onClick={(e) => { e.preventDefault(); if (confirm('Reset all demo data?')) { resetDemoData(); location.hash = '#/today'; } }}><Bell size={20} />Reset demo data</a>
          <a href="#" onClick={(e) => e.preventDefault()} style={{ pointerEvents: 'none', color: 'var(--muted)' }}><CreditCard size={20} />Billing: SSPL invoices you</a>
          <a href="#" onClick={(e) => e.preventDefault()} style={{ pointerEvents: 'none', color: 'var(--muted)' }}><Globe size={20} />{db.tenant.domain.slug}.sites…</a>
        </nav>
        <main className="main">
          <Routes>
            <Route path="/" element={<Navigate to="/today" replace />} />
            <Route path="/today" element={<Today />} />
            <Route path="/bookings/*" element={<Bookings />} />
            <Route path="/customers" element={<Customers />} />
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
        </main>
      </div>
      <nav className="bottomnav" aria-label="Main">
        {PHONE_NAV.map((i) => (
          <NavLink key={i.to} to={i.to} className={({ isActive }) => (isActive ? 'active' : '')}>{i.icon}{i.label}</NavLink>
        ))}
      </nav>
    </ToastProvider>
  );
}

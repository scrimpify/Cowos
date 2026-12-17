import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { appUrl } from '@cowos/proto-shared';
import { Home } from './pages/Home';
import { Features } from './pages/Features';
import { Pricing } from './pages/Pricing';
import { BookDemo } from './pages/BookDemo';
import { Start } from './pages/Start';
import { Help } from './pages/Help';
import { Legal } from './pages/Legal';

/* Cowos marketing site prototype (cowos.scrimpifysoftware.com), Sprint 2 item P4. F01 and the sign-up start in F02.
   Ink and teal, the Tenant Admin look (owner, 2026-12-17). */

const NAV: [string, string][] = [['/features', 'Features'], ['/pricing', 'Pricing'], ['/themes', 'Demo sites'], ['/help', 'Help'], ['/demo', 'Book a demo']];

export function captureRef(search: string) {
  // FR-MW-006: keep ?ref= and UTM tags for 30 days (a first-party cookie in production; localStorage here)
  const sp = new URLSearchParams(search);
  const keep: Record<string, string> = {};
  for (const k of ['ref', 'utm_source', 'utm_medium', 'utm_campaign']) { const v = sp.get(k); if (v) keep[k] = v; }
  if (Object.keys(keep).length) localStorage.setItem('cowos-mkt-ref', JSON.stringify({ ...keep, until: Date.now() + 30 * 864e5 }));
}
export function savedRef(): string | undefined {
  try { const r = JSON.parse(localStorage.getItem('cowos-mkt-ref') ?? 'null'); return r && r.until > Date.now() ? r.ref : undefined; } catch { return undefined; }
}

function Header() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  return (
    <header className="mhead">
      <div className="wrap">
        <Link to="/" className="mark" aria-label="Cowos home"><span className="logo" aria-hidden>Co</span><b>Cowos</b></Link>
        <nav id="mnav" className={`mnav${open ? ' open' : ''}`} aria-label="Main">
          {NAV.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink>)}
          {open && <a href={appUrl('admin')}>Tenant sign in</a>}
        </nav>
        <span className="spacer" />
        <a className="signin desk" href={appUrl('admin')}>Sign in</a>
        <Link to="/start" className="btn signal">Start free trial</Link>
        <button className="menubtn" aria-expanded={open} aria-controls="mnav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="mfoot">
      <div className="wrap">
        <div className="cols">
          <div>
            <Link to="/" className="mark" style={{ marginBottom: 12 }}><span className="logo" aria-hidden>Co</span><b>Cowos</b></Link>
            <p>Your own website and booking app for your coworking space. 0% commission on your bookings.</p>
            <p className="small">A product of Scrimpify Software Private Limited (SSPL), Hyderabad.</p>
          </div>
          <div><h4>Product</h4><ul><li><Link to="/features">Features</Link></li><li><Link to="/pricing">Pricing</Link></li><li><Link to="/themes">Demo sites</Link></li><li><a href={appUrl('admin')}>Tenant sign in</a></li></ul></div>
          <div><h4>Help</h4><ul><li><Link to="/help">Help centre</Link></li><li><Link to="/demo">Book a demo</Link></li><li><Link to="/help?q=domain">Connect your domain</Link></li><li><Link to="/legal/about">About SSPL</Link></li></ul></div>
          <div><h4>Legal</h4><ul><li><Link to="/legal/terms">Terms</Link></li><li><Link to="/legal/privacy">Privacy</Link></li><li><Link to="/legal/dpa">Data processing agreement</Link></li><li><Link to="/legal/refunds">Refund policy</Link></li></ul></div>
        </div>
        <div className="base"><span>© 2027 Scrimpify Software Private Limited. Prices in ₹, + GST.</span><span>Prototype with sample data · cowos.scrimpifysoftware.com</span></div>
      </div>
    </footer>
  );
}

/** A tiny muted note naming the requirements a page shows, so review comments can be traced (as in Sprint 1). */
export function FeatRef({ children }: { children: ReactNode }) {
  return <div className="wrap"><p className="featref">Prototype · {children}</p></div>;
}

export function App() {
  const loc = useLocation();
  useEffect(() => { captureRef(loc.search || window.location.search); }, [loc.search]);
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1} style={{ outline: 'none' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/features" element={<Features />} />
          <Route path="/themes" element={<Features themesOnly />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/demo" element={<BookDemo />} />
          <Route path="/start" element={<Start />} />
          <Route path="/help" element={<Help />} />
          <Route path="/legal/:doc" element={<Legal />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

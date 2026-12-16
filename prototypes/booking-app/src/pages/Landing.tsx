import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Check, ChevronRight, MapPin, CalendarCheck } from 'lucide-react';
import { useDb } from '@cowos/proto-shared';
import { Scene, sceneFor } from '../Scene';
import { Banner, Header, SupportLine, takeFlash, useBrand, useCustomer, useBranch } from '../lib';
import { fromPrice, typeIcon } from './Home';

/** The public front page. Signed-in customers go straight to the app (Book, My bookings, Invoices, Profile). */
export function Root() {
  const me = useCustomer();
  if (me) return <Navigate to="/spaces" replace />;
  return <Landing />;
}

function Landing() {
  const db = useDb();
  const b = useBrand();
  const [f] = useState(takeFlash);
  const location = useBranch();
  const products = db.products.filter((p) => p.visibility === 'Public' && p.locationId === location.id);
  const amenities = db.amenities.filter((a) => a.on).slice(0, 8);
  return (
    <>
      <Header />
      <main className="page flush">
        <section className="landhero">
          <Scene kind="hall" className="herobg" />
          <div className="landtext">
            <h1>{b.tagline}</h1>
            <p><MapPin size={16} style={{ verticalAlign: '-3px' }} /> {location.address}, {location.city} · {location.hours}</p>
            <div className="landcta">
              <Link className="btn primary" to="/spaces">Browse and book <ChevronRight size={18} /></Link>
              <Link className="btn ghost" to="/signin">Sign in</Link>
            </div>
          </div>
        </section>
        <div className="inner">
          {f && <div style={{ marginTop: 16 }}><Banner kind={f.kind === 'error' ? 'bad' : 'info'}>{f.msg}</Banner></div>}
          <h2 className="sec">Pick the space that fits</h2>
          <div className="landcards">
            {products.map((p, i) => { const Ic = typeIcon(p.type); return (
              <Link key={p.id} to={`/p/${p.id}`} className="landcard">
                <div className="lcimg"><Scene kind={sceneFor(p.type)} variant={i + 1} /></div>
                <div className="lcbody"><div className="t"><Ic size={16} /> {p.name}</div><div className="s">{fromPrice(p)}</div></div>
              </Link>
            ); })}
          </div>
          <h2 className="sec">What's here</h2>
          <ul className="landamen">{amenities.map((a) => <li key={a.id}><Check size={16} /> {a.name}{a.paid ? ' (paid)' : ''}</li>)}</ul>
          <div className="card landtour"><div><b>Not sure yet?</b><div className="muted">Visit us first and meet the team.</div></div><Link className="btn" to="/tour"><CalendarCheck size={18} /> Book a visit</Link></div>
          <p className="small" style={{ textAlign: 'center' }}><a href={`https://${db.tenant.domain.slug}.sites.scrimpifysoftware.com`} target="_blank" rel="noreferrer">Back to {b.name} website</a></p>
          <SupportLine />
        </div>
      </main>
    </>
  );
}

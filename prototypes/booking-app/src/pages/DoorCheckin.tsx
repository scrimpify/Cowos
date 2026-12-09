import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { longDay, validateCheckIn, useDb } from '@cowos/proto-shared';
import { Header, SupportLine, getNow, useBrand, useCustomer } from '../lib';
import { checkInNow } from '../flow';
import { CheckInResult } from './Pass';

/** FR-BA-048 (2): the door QR opens this page from the phone's own camera. A signed-in customer sees today's bookings here. */
export function DoorCheckin() {
  const { locId } = useParams();
  const db = useDb();
  const me = useCustomer();
  const brand = useBrand();
  const [res, setRes] = useState<{ ok: boolean; reason: string; id: string } | null>(null);
  const loc = db.locations.find((l) => l.id === locId);
  if (!loc || !loc.selfCheckIn) return <><Header /><main className="page"><h1 className="big">Check-in at the door isn't on here</h1><p className="muted">Please check in at the front desk.</p><SupportLine /></main></>;
  if (!me) return <Navigate to={`/signin?next=${encodeURIComponent('/checkin/' + loc.id)}`} replace />;
  const n0 = getNow();
  const today = `${n0.getFullYear()}-${String(n0.getMonth() + 1).padStart(2, '0')}-${String(n0.getDate()).padStart(2, '0')}`;
  const mine = db.bookings.filter((b) => b.customerId === me.id && (b.status === 'Confirmed' || b.status === 'Checked in') && b.date <= today && (b.endDate ?? b.date) >= today);
  const due = mine.filter((b) => b.status === 'Confirmed' && validateCheckIn(db, b, getNow()).ok);

  function run(ids: string[]) {
    let last = { ok: false, reason: 'Nothing to check in.', id: '' };
    ids.forEach((id) => { const b = db.bookings.find((x) => x.id === id); const r = validateCheckIn(db, b, getNow()); if (r.ok) checkInNow(id, 'door QR'); last = { ...r, id }; });
    setRes(last);
  }
  return (
    <>
      <Header />
      <main className="page">
        <h1 className="big">Check in at {brand.name}</h1>
        <p className="muted">{loc.name} · {longDay(today)}. Choose the booking to check in.</p>
        {mine.length === 0 ? <div className="card" style={{ padding: 14 }}>You have no booking here today. <Link to="/spaces">Book a seat</Link></div> : (
          <div className="list">
            {mine.map((b) => { const p = db.products.find((x) => x.id === b.productId)!; const v = validateCheckIn(db, b, getNow()); return (
              <div key={b.id} className="lrow"><div className="grow"><div className="t">{p.name}{b.seatLabel ? ` · ${b.seatLabel}` : ''}</div><div className="s">{b.start === '00:00' ? 'Full access' : `${b.start}–${b.end}`} · {b.status === 'Checked in' ? 'Checked in' : v.ok ? 'Check-in open' : v.reason}</div></div>
                <button className="btn primary sm" disabled={b.status === 'Checked in'} onClick={() => run([b.id])}>Check in</button></div>
            ); })}
          </div>
        )}
        {due.length > 1 && <button className="btn block" style={{ marginTop: 12 }} onClick={() => run(due.map((b) => b.id))}>Check in all</button>}
        <details className="demo"><summary>Prototype</summary>This page is what the poster QR at the door opens (<span className="mono">/checkin/{loc.id}</span>). Use "Prototype: clock" on a desk pass to move time into the window.</details>
        <SupportLine />
      </main>
      {res && <CheckInResult ok={res.ok} reason={res.reason} b={db.bookings.find((x) => x.id === res.id)} db={db} onClose={() => setRes(null)} />}
    </>
  );
}

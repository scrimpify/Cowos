import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, XCircle, QrCode, Hash, UserPlus } from 'lucide-react';
import { inr, todayIso, uid, update, useDb, type Booking, type Db } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Tag, useToast } from '../ui';
import { bookingsAt, productsAt, useLoc } from '../loc';

export const codeOf = (b: Booking) => b.ref.slice(2).padStart(6, '0');

function minutes(t: string) { const [h, m] = t.split(':').map(Number); return h * 60 + m; }

/** Check-in rules (F07, C18): today, Confirmed, inside the window the booking's branch set. */
export function validate(db: Db, b: Booking | undefined, now = new Date()): { ok: boolean; reason: string } {
  if (!b) return { ok: false, reason: 'No booking with that code.' };
  if (b.status === 'Checked in') return { ok: false, reason: 'Already checked in.' };
  if (b.status !== 'Confirmed') return { ok: false, reason: `Booking is ${b.status.toLowerCase()}.` };
  if (b.date !== todayIso()) return { ok: false, reason: 'This booking is not for today.' };
  const locId = db.products.find((p) => p.id === b.productId)?.locationId;
  const w = (db.locations.find((l) => l.id === locId) ?? db.locations[0]).checkInWindowMins;
  const n = now.getHours() * 60 + now.getMinutes();
  if (n < minutes(b.start) - w) return { ok: false, reason: `Too early. Check-in opens ${w} minutes before ${b.start}.` };
  if (n > minutes(b.end)) return { ok: false, reason: 'This booking has ended.' };
  return { ok: true, reason: '' };
}

export function checkIn(id: string) {
  update((d) => {
    const b = d.bookings.find((x) => x.id === id)!;
    b.status = 'Checked in';
    b.events.push({ at: new Date().toISOString().slice(0, 16), text: 'Checked in by front desk' });
  });
}

/** The front desk, on Home: check someone in, add a walk-in, and today's arrivals for this branch. */
export function FrontDesk() {
  const db = useDb();
  const toast = useToast();
  const loc = useLoc(db);
  const today = todayIso();
  const todays = bookingsAt(db, loc.id).filter((b) => b.date === today && b.status !== 'Cancelled').sort((a, b) => a.start.localeCompare(b.start));
  const [mode, setMode] = useState<'none' | 'code' | 'scan'>('none');
  const [code, setCode] = useState('');
  const [result, setResult] = useState<{ ok: boolean; reason: string; b?: Booking } | null>(null);
  const [walkin, setWalkin] = useState(false);
  const [show, setShow] = useState<'Still to come' | 'All today'>('Still to come');

  function run(b: Booking | undefined) {
    const v = validate(db, b);
    if (v.ok && b) checkIn(b.id);
    setResult({ ...v, b });
  }
  const rows = show === 'All today' ? todays : todays.filter((b) => b.status === 'Confirmed' || b.status === 'Pending' || b.status === 'Awaiting payment');

  return (
    <>
      <div className="quick">
        <button onClick={() => setMode('scan')}><span className="qi"><QrCode size={22} /></span><span><b>Scan a desk pass</b><span>Customer shows the QR in their app</span></span></button>
        <button onClick={() => { setMode('code'); setCode(''); }}><span className="qi"><Hash size={22} /></span><span><b>Enter a 6-digit code</b><span>When the customer reads it out</span></span></button>
        <button onClick={() => setWalkin(true)}><span className="qi"><UserPlus size={22} /></span><span><b>Add a walk-in</b><span>Book and check in, in one go</span></span></button>
      </div>

      <div className="row between" style={{ marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Arrivals today</h2>
        <div className="seg">{(['Still to come', 'All today'] as const).map((s) => <button key={s} className={show === s ? 'on' : ''} onClick={() => setShow(s)}>{s}</button>)}</div>
      </div>
      <div className="list arrivals">
        {rows.length === 0 && <Empty>{show === 'All today' ? 'No bookings today at this branch.' : 'Everyone booked for today has arrived.'}</Empty>}
        {rows.map((b) => {
          const c = db.customers.find((x) => x.id === b.customerId)!;
          const p = db.products.find((x) => x.id === b.productId)!;
          return (
            <div className="lrow" key={b.id}>
              <span className="timechip">{b.start === '00:00' ? 'All day' : b.start}</span>
              <div className="grow">
                <div className="t">{c.name}</div>
                <div className="s">{p.name}{b.seatLabel ? ` · ${b.seatLabel}` : ''}{b.start !== '00:00' ? ` · until ${b.end}` : ''}</div>
              </div>
              <span className="rowend">
                <Tag kind={b.status === 'Checked in' ? 'ok' : b.status === 'Pending' ? 'warn' : 'info'}>{b.status}</Tag>
                <span className="rowact">{b.status === 'Confirmed' ? <button className="btn sm primary" onClick={() => run(b)}>Check in</button> : b.status === 'Pending' ? <Link className="btn sm" to={`/bookings/${b.id}`}>Review</Link> : null}</span>
                <Link className="iconbtn sm" aria-label="Open booking" title="Open booking" to={`/bookings/${b.id}`}><ChevronRight size={16} /></Link>
              </span>
            </div>
          );
        })}
      </div>

      {mode === 'code' && (
        <Dialog title="Enter the 6-digit code" onClose={() => setMode('none')}>
          <Field label="Code" hint="For the demo, try 004202 or 004204 (today), or 004201 (already checked in)">
            <input className="mono" style={{ fontSize: '1.75rem', textAlign: 'center', letterSpacing: '.3em' }} inputMode="numeric" maxLength={6} autoFocus value={code}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, '');
                setCode(v);
                if (v.length === 6) { setMode('none'); run(db.bookings.find((b) => codeOf(b) === v)); }
              }} />
          </Field>
        </Dialog>
      )}
      {mode === 'scan' && (
        <Dialog title="Scan the customer's desk pass" onClose={() => setMode('none')}>
          <p className="muted">The camera is simulated in this prototype. Pick a booking to scan:</p>
          <div className="list">
            {todays.map((b) => (
              <div key={b.id} className="lrow click" onClick={() => { setMode('none'); run(b); }}>
                <div className="grow"><div className="t">{db.customers.find((c) => c.id === b.customerId)!.name}</div><div className="s mono">{codeOf(b)}</div></div>
              </div>
            ))}
          </div>
        </Dialog>
      )}
      {result && (
        <div role="alertdialog" aria-label="Check-in result" onClick={() => setResult(null)}
          style={{ position: 'fixed', inset: 0, zIndex: 70, background: result.ok ? '#0E7A3E' : '#B42318', color: '#fff', display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24 }}>
          <div>
            {result.ok ? <CheckCircle2 size={96} /> : <XCircle size={96} />}
            <h1 style={{ color: '#fff', marginTop: 16 }}>{result.ok ? 'Checked in' : 'Not checked in'}</h1>
            {result.b && <p style={{ fontSize: '1.25rem' }}>{db.customers.find((c) => c.id === result.b!.customerId)!.name}{result.b.seatLabel ? ` · ${result.b.seatLabel}` : ''}</p>}
            {!result.ok && <p style={{ fontSize: '1.125rem' }}>{result.reason}</p>}
            <button className="btn" style={{ marginTop: 24 }}>Next customer</button>
          </div>
        </div>
      )}
      {walkin && <WalkIn onClose={() => setWalkin(false)} onDone={() => { setWalkin(false); toast('Walk-in booked and checked in'); }} />}
    </>
  );
}

function WalkIn({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const db = useDb();
  const loc = useLoc(db);
  const products = productsAt(db, loc.id);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [seat, setSeat] = useState('');
  const p = db.products.find((x) => x.id === productId);
  const price = p ? p.prices.day ?? p.prices.hour ?? p.prices.month ?? 0 : 0;
  const taken = new Set(db.bookings.filter((b) => b.date === todayIso() && b.status !== 'Cancelled').map((b) => b.seatLabel));
  const free = db.maps.flatMap((m) => m.publishedCells ?? []).filter((c) => c.kind === 'desk' && c.productId === productId && c.label && !taken.has(c.label)).map((c) => c.label!);
  const valid = !!p && name.trim().length > 1 && /^\d[\d ]{8,}$/.test(phone.trim());

  function save() {
    update((d) => {
      let c = d.customers.find((x) => x.phone.replace(/\s/g, '') === phone.replace(/\s/g, ''));
      if (!c) { c = { id: uid('c'), name, phone, email: '', joined: todayIso(), notes: '', consent: { marketing: false, whatsapp: true, at: todayIso(), via: 'Front desk' } }; d.customers.push(c); }
      const n = d.bookings.length + 1;
      d.bookings.push({
        id: uid('b'), ref: `CW${4200 + n}`, customerId: c.id, productId, seatLabel: seat || undefined, date: todayIso(), start: '09:00', end: '18:00',
        amount: price, gst: Math.round(price * 0.18), status: 'Checked in', source: 'Walk-in',
        events: [{ at: new Date().toISOString().slice(0, 16), text: 'Walk-in booked and checked in by front desk' }],
      });
    });
    onDone();
  }

  return (
    <Dialog title={`Walk-in at ${loc.name}`} onClose={onClose}>
      <Field label="Name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
      <Field label="Phone" hint="10 digits" error={phone && !valid && name ? 'Enter a phone number' : undefined}><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
      <Field label="Workspace"><select value={productId} onChange={(e) => { setProductId(e.target.value); setSeat(''); }}>{products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
      {free.length > 0 && <Field label="Seat"><select value={seat} onChange={(e) => setSeat(e.target.value)}><option value="">Any free seat</option>{free.map((s) => <option key={s}>{s}</option>)}</select></Field>}
      <p className="money">{inr(price)} + GST</p>
      <div className="row"><button className="btn primary" disabled={!valid} onClick={save}>Book and check in</button><button className="btn" onClick={onClose}>Cancel</button></div>
    </Dialog>
  );
}

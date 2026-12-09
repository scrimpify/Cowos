import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, XCircle, QrCode, Hash, UserPlus } from 'lucide-react';
import { addDays, inr, todayIso, uid, update, useDb, type Booking, type Db } from '@cowos/proto-shared';
import { Dialog, Empty, Field, Page, Tag, useToast } from '../ui';

export const codeOf = (b: Booking) => b.ref.slice(2).padStart(6, '0');

function minutes(t: string) { const [h, m] = t.split(':').map(Number); return h * 60 + m; }

/** Check-in rules (F07, C18): today, Confirmed, inside the window the tenant set. */
export function validate(db: Db, b: Booking | undefined, now = new Date()): { ok: boolean; reason: string } {
  if (!b) return { ok: false, reason: 'No booking with that code.' };
  if (b.status === 'Checked in') return { ok: false, reason: 'Already checked in.' };
  if (b.status !== 'Confirmed') return { ok: false, reason: `Booking is ${b.status.toLowerCase()}.` };
  if (b.date !== todayIso()) return { ok: false, reason: 'This booking is not for today.' };
  const w = db.locations[0].checkInWindowMins;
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

export function Today() {
  const db = useDb();
  const toast = useToast();
  const today = todayIso();
  const todays = db.bookings.filter((b) => b.date === today && b.status !== 'Cancelled').sort((a, b) => a.start.localeCompare(b.start));
  const [mode, setMode] = useState<'none' | 'code' | 'scan'>('none');
  const [code, setCode] = useState('');
  const [result, setResult] = useState<{ ok: boolean; reason: string; b?: Booking } | null>(null);
  const [walkin, setWalkin] = useState(false);

  const seats = db.maps[0]?.publishedCells?.filter((c) => c.kind === 'desk').length ?? 0;
  const booked = todays.filter((b) => b.productId === 'p-hot').length;
  const newEnq = db.enquiries.filter((e) => e.status === 'New').length;
  const week = Array.from({ length: 7 }, (_, i) => {
    const iso = addDays(today, i);
    const dt = new Date(iso + 'T00:00:00');
    return { iso, label: dt.toLocaleDateString('en-IN', { weekday: 'short' }), n: db.bookings.filter((b) => b.date === iso && b.status !== 'Cancelled').length };
  });
  const maxN = Math.max(1, ...week.map((d) => d.n));
  const activity = db.bookings.flatMap((b) => b.events.map((e) => ({ at: e.at, text: `${db.customers.find((c) => c.id === b.customerId)?.name}: ${e.text}` })))
    .sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);

  function run(b: Booking | undefined) {
    const v = validate(db, b);
    if (v.ok && b) checkIn(b.id);
    setResult({ ...v, b });
  }

  return (
    <Page title="Today" sub={`${db.locations[0].name} · ${new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}`} feat="F07 front desk and check-in, F05 seat map"
      actions={<>
        <button className="btn" onClick={() => setMode('scan')}><QrCode size={20} />Scan QR</button>
        <button className="btn" onClick={() => { setMode('code'); setCode(''); }}><Hash size={20} />Enter code</button>
        <button className="btn primary" onClick={() => setWalkin(true)}><UserPlus size={20} />Walk-in</button>
      </>}>
      <div className="statrow">
        <div className="stat"><div className="v">{todays.length}</div><div className="k">bookings today</div></div>
        <div className="stat"><div className="v">{todays.filter((b) => b.status === 'Checked in').length}</div><div className="k">checked in</div></div>
        <div className="stat"><div className="v">{Math.max(0, seats - booked)}</div><div className="k">desks free of {seats}</div></div>
        <div className="stat"><div className="v">{newEnq}</div><div className="k"><Link to="/enquiries">new enquiries</Link></div></div>
      </div>

      {db.locations[0].selfCheckIn && (
        <div className="alert"><QrCode size={18} /><span>Self check-in is on. Customers scan the poster QR at the door; set it up under <Link to="/settings">Settings</Link>.</span></div>
      )}

      <div className="twocol">
        <div className="panel">
          <div className="row between"><h3 style={{ margin: 0 }}>Bookings, next 7 days</h3><span className="small muted">{week.reduce((s, d) => s + d.n, 0)} total</span></div>
          <div className="chart" role="img" aria-label={`Bookings per day: ${week.map((d) => `${d.label} ${d.n}`).join(', ')}`}>
            {week.map((d) => (
              <div key={d.iso} className={`bar ${d.iso === today ? 'today' : ''}`}><b>{d.n}</b><i style={{ height: `${(d.n / maxN) * 80}%` }} /><span>{d.label}</span></div>
            ))}
          </div>
        </div>
        <div className="panel">
          <h3>Recent activity</h3>
          <ul className="feed">
            {activity.length === 0 && <li className="muted">Nothing yet.</li>}
            {activity.map((a, i) => <li key={i}><time>{a.at.slice(11, 16) || a.at.slice(5, 10)}</time><span>{a.text}</span></li>)}
          </ul>
        </div>
      </div>

      <h2>Arrivals</h2>
      <div className="list">
        {todays.length === 0 && <Empty>No bookings today.</Empty>}
        {todays.map((b) => {
          const c = db.customers.find((x) => x.id === b.customerId)!;
          const p = db.products.find((x) => x.id === b.productId)!;
          return (
            <div className="lrow" key={b.id}>
              <div className="grow">
                <div className="t">{c.name}</div>
                <div className="s">{p.name}{b.seatLabel ? ` · ` : ''}<span className="mono">{b.seatLabel}</span> · {b.start}–{b.end}</div>
              </div>
              <Tag kind={b.status === 'Checked in' ? 'ok' : b.status === 'Pending' ? 'warn' : 'info'}>{b.status}</Tag>
              {b.status === 'Confirmed' && <button className="btn sm" onClick={() => run(b)}>Check in</button>}
              <Link className="btn sm ghost" to={`/bookings/${b.id}`}>Open</Link>
            </div>
          );
        })}
      </div>
      <p className="small muted">Check-in code for the demo: each booking's 6-digit code is shown on its page and on the customer's desk pass.</p>

      {mode === 'code' && (
        <Dialog title="Enter the 6-digit code" onClose={() => setMode('none')}>
          <Field label="Code" hint="Try 004201 (checked in already), 004202 or 004204 (today)">
            <input className="mono" style={{ fontSize: '1.5rem', textAlign: 'center' }} inputMode="numeric" maxLength={6} autoFocus value={code}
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
    </Page>
  );
}

function WalkIn({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const db = useDb();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [productId, setProductId] = useState(db.products[0].id);
  const [seat, setSeat] = useState('');
  const p = db.products.find((x) => x.id === productId)!;
  const price = p.prices.day ?? p.prices.hour ?? p.prices.month ?? 0;
  const taken = new Set(db.bookings.filter((b) => b.date === todayIso() && b.status !== 'Cancelled').map((b) => b.seatLabel));
  const free = (db.maps[0].publishedCells ?? []).filter((c) => c.kind === 'desk' && c.productId === productId && c.label && !taken.has(c.label)).map((c) => c.label!);
  const valid = name.trim().length > 1 && /^\d[\d ]{8,}$/.test(phone.trim());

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
    <Dialog title="Walk-in" onClose={onClose}>
      <Field label="Name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} autoFocus /></Field>
      <Field label="Phone" hint="10 digits" error={phone && !valid && name ? 'Enter a phone number' : undefined}><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
      <Field label="Product"><select value={productId} onChange={(e) => { setProductId(e.target.value); setSeat(''); }}>{db.products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
      {free.length > 0 && <Field label="Seat"><select value={seat} onChange={(e) => setSeat(e.target.value)}><option value="">Any free seat</option>{free.map((s) => <option key={s}>{s}</option>)}</select></Field>}
      <p className="money">{inr(price)} + GST</p>
      <div className="row"><button className="btn primary" disabled={!valid} onClick={save}>Book and check in</button><button className="btn" onClick={onClose}>Cancel</button></div>
    </Dialog>
  );
}

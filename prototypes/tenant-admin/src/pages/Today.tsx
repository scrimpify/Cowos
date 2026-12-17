import { Fragment, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, XCircle, QrCode, Hash, UserPlus } from 'lucide-react';
import { audit, checkInGuest, inr, todayIso, uid, update, useDb, type Booking, type Customer, type Db } from '@cowos/proto-shared';
import { useAuth } from '../auth';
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

/** how: 'code' | 'qr' | 'walk-in', or the reason when a manager checks someone in without the code */
export function checkIn(id: string, how: string = 'code', by?: string, override = false) {
  update((d) => {
    const b = d.bookings.find((x) => x.id === id)!;
    b.status = 'Checked in';
    b.checkedInAt = new Date().toTimeString().slice(0, 5);
    const who = d.customers.find((c) => c.id === b.customerId)?.name ?? b.ref;
    const text = override ? `Checked in without the code by ${by ?? 'a manager'}: ${how}` : how === 'qr' ? 'Checked in by scanning the desk pass' : how === 'walk-in' ? 'Walk-in, checked in at the desk' : 'Checked in with the 6-digit code';
    b.events.push({ at: new Date().toISOString().slice(0, 16), text });
    if (override) audit(d, 'Check-in', `Checked in ${who} (${b.ref}) without the code: ${how}`);
  });
}

const REASONS = ['Phone is dead or lost', "Didn't get the WhatsApp message", 'Known regular, ID checked'];

/**
 * Check one booking in (F07, C18). The customer proves the booking with the 6-digit code or the QR on their pass.
 * Only a Manager or the Owner can check someone in without it, with a reason that goes in the booking history and the audit log.
 */
export function CheckInDialog({ b, onClose, onDone }: { b: Booking; onClose: () => void; onDone: (name: string) => void }) {
  const db = useDb();
  const auth = useAuth();
  const me = db.staff.find((s) => s.id === auth.staffId);
  const canOverride = me?.role === 'Owner' || me?.role === 'Manager';
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [noCode, setNoCode] = useState(false);
  const [why, setWhy] = useState(REASONS[0]);
  const c = db.customers.find((x) => x.id === b.customerId);
  const p = db.products.find((x) => x.id === b.productId);
  const v = validate(db, b);
  const name = c?.name ?? b.ref;
  const done = (how: string, override = false) => { checkIn(b.id, how, me?.name, override); onDone(name); };
  function type(raw: string) {
    const x = raw.replace(/\D/g, '').slice(0, 6);
    setCode(x); setErr('');
    if (x.length < 6) return;
    if (x === codeOf(b)) return done('code');
    const other = db.bookings.find((y) => codeOf(y) === x);
    setErr(other ? `That code is for another booking (${db.customers.find((y) => y.id === other.customerId)?.name ?? other.ref}). Check you opened the right one.` : "That code doesn't match this booking. Ask them to read it again from WhatsApp or the app.");
  }
  return (
    <Dialog title={`Check in ${name}`} onClose={onClose}>
      <p className="muted" style={{ marginTop: -6 }}>{p?.name}{b.seatLabel ? ` · ${b.seatLabel}` : ''}{b.start !== '00:00' ? ` · ${b.start}–${b.end}` : ''} · <span className="mono">{b.ref}</span></p>
      {!v.ok ? <div className="alert warn" role="alert">{v.reason}</div> : !noCode ? (
        <>
          <Field label="Their 6-digit code" hint="It is on their desk pass in the booking app and in the WhatsApp confirmation." error={err || undefined}>
            <input className="mono" style={{ fontSize: '1.75rem', textAlign: 'center', letterSpacing: '.3em' }} inputMode="numeric" maxLength={6} autoFocus value={code} onChange={(e) => type(e.target.value)} aria-label="6-digit code" />
          </Field>
          <details className="demo"><summary>Prototype</summary><p className="small muted" style={{ margin: '6px 0' }}>This booking's code is <b className="mono">{codeOf(b)}</b>.</p></details>
          <div className="row" style={{ marginTop: 12, flexWrap: 'wrap', gap: 8 }}>
            <button className="btn" onClick={() => done('qr')}><QrCode size={16} /> Scan their QR instead</button>
            <button className="linklike" onClick={() => setNoCode(true)}>They can't show the code</button>
          </div>
        </>
      ) : canOverride ? (
        <>
          <p>Check them in without the code only if you are sure it is them. This is saved in the booking history and the activity log with your name.</p>
          <div className="list" role="radiogroup" aria-label="Reason">
            {REASONS.map((r) => <label key={r} className="lrow click" style={{ gap: 10 }}><input type="radio" name="why" checked={why === r} onChange={() => setWhy(r)} /> {r}</label>)}
          </div>
          <div className="row" style={{ marginTop: 14, gap: 8 }}>
            <button className="btn primary" onClick={() => done(why, true)}>Check in without the code</button>
            <button className="btn" onClick={() => setNoCode(false)}>Back</button>
          </div>
        </>
      ) : (
        <>
          <p>Ask a manager or the owner to check them in. They can do it without the code, and it is recorded.</p>
          <p className="muted small">Or ask the customer to open the booking app: the pass and code are under My bookings.</p>
          <button className="btn" onClick={() => setNoCode(false)}>Back</button>
        </>
      )}
    </Dialog>
  );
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
  const [ask, setAsk] = useState<Booking | null>(null);
  const [show, setShow] = useState<'Still to come' | 'All today'>('Still to come');

  // the code or the QR proves the booking, so these check in straight away
  function run(b: Booking | undefined, how: 'code' | 'qr') {
    const v = validate(db, b);
    if (v.ok && b) checkIn(b.id, how);
    setResult({ ...v, b });
  }
  // a booking whose guests haven't all arrived is still to come, even when the booker has checked in (C40)
  const rows = show === 'All today' ? todays : todays.filter((b) => b.status === 'Confirmed' || b.status === 'Pending' || b.status === 'Awaiting payment' || (b.status === 'Checked in' && b.guests?.some((g) => !g.arrivedAt)));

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
            <Fragment key={b.id}>
            <div className="lrow">
              <span className="timechip">{b.start === '00:00' ? 'All day' : b.start}</span>
              <div className="grow">
                <div className="t">{c.name}{b.packPurchaseId && <span className="muted" style={{ fontWeight: 400 }}> · day pass from a pack</span>}</div>
                <div className="s">{p.name}{b.seatLabel ? ` · ${b.seatLabel}` : ''}{b.start !== '00:00' ? ` · until ${b.end}` : ''}{b.guests?.length ? ` · ${b.guests.length} guest${b.guests.length > 1 ? 's' : ''}` : ''}</div>
              </div>
              <span className="rowend">
                <Tag kind={b.status === 'Checked in' ? 'ok' : b.status === 'Pending' ? 'warn' : 'info'}>{b.status}</Tag>
                <span className="rowact">{b.status === 'Confirmed' ? <button className="btn sm primary" onClick={() => setAsk(b)}>Check in</button> : b.status === 'Pending' ? <Link className="btn sm" to={`/bookings/${b.id}`}>Review</Link> : null}</span>
                <Link className="iconbtn sm" aria-label="Open booking" title="Open booking" to={`/bookings/${b.id}`}><ChevronRight size={16} /></Link>
              </span>
            </div>
            {/* C40: meeting-room guests, each checked in on their own; the booker is told on WhatsApp */}
            {(b.guests ?? []).filter((g) => show === 'All today' || !g.arrivedAt).map((g) => (
              <div className="lrow" key={g.id} style={{ paddingLeft: 40 }}>
                <span className="timechip" style={{ visibility: 'hidden' }}>{b.start}</span>
                <div className="grow">
                  <div className="t">{g.name} <span className="muted" style={{ fontWeight: 400 }}>· guest of {c.name.split(' ')[0]}</span></div>
                  <div className="s">{b.seatLabel} · {g.phone}</div>
                </div>
                <span className="rowend">
                  <Tag kind={g.arrivedAt ? 'ok' : 'info'}>{g.arrivedAt ? `Arrived ${g.arrivedAt}` : 'Expected'}</Tag>
                  <span className="rowact">{!g.arrivedAt && (b.status === 'Confirmed' || b.status === 'Checked in') && <button className="btn sm" onClick={() => { checkInGuest(b.id, g.id, 'front desk'); toast(`${g.name} checked in. ${c.name.split(' ')[0]} was told on WhatsApp.`); }}>Check in</button>}</span>
                </span>
              </div>
            ))}
            </Fragment>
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
                if (v.length === 6) { setMode('none'); run(db.bookings.find((b) => codeOf(b) === v), 'code'); }
              }} />
          </Field>
        </Dialog>
      )}
      {mode === 'scan' && (
        <Dialog title="Scan the customer's desk pass" onClose={() => setMode('none')}>
          <p className="muted">The camera is simulated in this prototype. Pick a booking to scan:</p>
          <div className="list">
            {todays.map((b) => (
              <div key={b.id} className="lrow click" onClick={() => { setMode('none'); run(b, 'qr'); }}>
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
      {ask && <CheckInDialog b={ask} onClose={() => setAsk(null)} onDone={(n) => { setAsk(null); toast(`${n} checked in`); }} />}
      {walkin && <WalkIn onClose={() => setWalkin(false)} onDone={(m) => { setWalkin(false); toast(m); }} />}
    </>
  );
}

/* ---------------- Walk-in with phone OTP (C32) ---------------- */

const digits = (p: string) => p.replace(/\D/g, '').slice(-10);
/** A customer whose phone is proven: an OTP at the desk, or signed in to the booking app (which signs in by OTP). */
export const phoneVerified = (db: Db, c?: Customer) => !!c && (!!c.phoneVerifiedAt || db.bookings.some((b) => b.customerId === c.id && b.source === 'Booking app'));
const OTP_TRIES = 3;
const NO_OTP_REASONS = ['No signal or the message did not arrive', 'Customer has no phone with them', 'Known regular, ID checked'];
const newOtp = () => String(Math.floor(100000 + Math.random() * 900000));

/**
 * Book and check in someone standing at the desk (C32). A new phone number is proven with a 6-digit OTP sent on
 * WhatsApp (or SMS), so the pass, invoice and alerts reach a real number and walk-ins can't be made up.
 * Returning customers with a verified phone skip the OTP. Without the OTP only a Manager or the Owner can go on, with a reason.
 */
function WalkIn({ onClose, onDone }: { onClose: () => void; onDone: (msg: string) => void }) {
  const db = useDb();
  const auth = useAuth();
  const me = db.staff.find((s) => s.id === auth.staffId);
  const canOverride = me?.role === 'Owner' || me?.role === 'Manager';
  const loc = useLoc(db);
  const products = productsAt(db, loc.id);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [seat, setSeat] = useState('');
  const [step, setStep] = useState<'details' | 'otp' | 'noOtp'>('details');
  const [otp, setOtp] = useState('');
  const [via, setVia] = useState<'WhatsApp' | 'SMS'>('WhatsApp');
  const [typed, setTyped] = useState('');
  const [tries, setTries] = useState(0);
  const [err, setErr] = useState('');
  const [why, setWhy] = useState(NO_OTP_REASONS[0]);
  const p = db.products.find((x) => x.id === productId);
  const price = p ? p.prices.day ?? p.prices.hour ?? p.prices.month ?? 0 : 0;
  const taken = new Set(db.bookings.filter((b) => b.date === todayIso() && b.status !== 'Cancelled').map((b) => b.seatLabel));
  const free = db.maps.flatMap((m) => m.publishedCells ?? []).filter((c) => c.kind === 'desk' && c.productId === productId && c.label && !taken.has(c.label)).map((c) => c.label!);
  const phoneOk = digits(phone).length === 10;
  const known = phoneOk ? db.customers.find((x) => !x.erased && digits(x.phone) === digits(phone)) : undefined;
  const verified = phoneVerified(db, known);
  const valid = !!p && phoneOk && (known ? true : name.trim().length > 1);
  const masked = `+91 ••••• ${digits(phone).slice(-5)}`;

  function send(how: 'WhatsApp' | 'SMS') { setOtp(newOtp()); setVia(how); setTyped(''); setTries(0); setErr(''); setStep('otp'); }

  function save(how: 'verified' | 'otp' | string, override = false) {
    update((d) => {
      let c = d.customers.find((x) => !x.erased && digits(x.phone) === digits(phone));
      if (!c) { c = { id: uid('c'), name: name.trim(), phone: phone.trim(), email: '', joined: todayIso(), notes: '', consent: { marketing: false, whatsapp: true, at: todayIso(), via: 'Front desk' } }; d.customers.push(c); }
      if (how === 'otp') c.phoneVerifiedAt = todayIso();
      const n = d.bookings.length + 1;
      const proof = how === 'verified' ? 'phone already verified' : how === 'otp' ? `phone verified by OTP on ${via}` : `without the OTP, allowed by ${me?.name ?? 'a manager'}: ${how}`;
      d.bookings.push({
        id: uid('b'), ref: `CW${4200 + n}`, customerId: c.id, productId, seatLabel: seat || undefined, date: todayIso(), start: '09:00', end: '18:00',
        amount: price, gst: Math.round(price * 0.18), status: 'Checked in', source: 'Walk-in', checkedInAt: new Date().toTimeString().slice(0, 5),
        events: [{ at: new Date().toISOString().slice(0, 16), text: `Walk-in booked and checked in by ${me?.name ?? 'front desk'} (${proof})` }],
      });
      if (override) audit(d, 'Check-in', `Walk-in ${c.name} (${c.phone}) booked without the phone OTP: ${how}`);
    });
    onDone(how === 'otp' ? 'Phone verified. Walk-in booked and checked in' : override ? 'Walk-in booked and checked in without the OTP. Saved in the activity log' : 'Walk-in booked and checked in');
  }

  function type(raw: string) {
    const x = raw.replace(/\D/g, '').slice(0, 6);
    setTyped(x); setErr('');
    if (x.length < 6) return;
    if (x === otp) return save('otp');
    const left = OTP_TRIES - tries - 1;
    setTries(tries + 1);
    setErr(left > 0 ? `That OTP doesn't match. ${left} ${left === 1 ? 'try' : 'tries'} left.` : 'Too many wrong tries. Send a new OTP.');
  }

  const summary = <p className="muted" style={{ marginTop: -6 }}>{known?.name ?? name} · {masked} · {p?.name}{seat ? ` · ${seat}` : ''} · {inr(price)} + GST</p>;

  if (step === 'otp') return (
    <Dialog title="Verify their phone" onClose={onClose}>
      {summary}
      <p>We sent a 6-digit OTP to <b>{masked}</b> on {via}. Ask the customer to read it out. It works for 10 minutes.</p>
      <Field label="OTP" error={err || undefined}>
        <input className="mono" style={{ fontSize: '1.75rem', textAlign: 'center', letterSpacing: '.3em' }} inputMode="numeric" autoComplete="off" maxLength={6} autoFocus value={typed} disabled={tries >= OTP_TRIES} onChange={(e) => type(e.target.value)} aria-label="6-digit OTP" />
      </Field>
      <details className="demo"><summary>Prototype</summary><p className="small muted" style={{ margin: '6px 0' }}>The OTP sent is <b className="mono">{otp}</b>.</p></details>
      <div className="row" style={{ marginTop: 12, flexWrap: 'wrap', gap: 8 }}>
        <button className="btn" onClick={() => send(via)}>Send a new OTP</button>
        {via === 'WhatsApp' && <button className="btn" onClick={() => send('SMS')}>Send by SMS instead</button>}
        <button className="linklike" onClick={() => setStep('noOtp')}>They didn't get it</button>
        <button className="linklike" onClick={() => setStep('details')}>Change the number</button>
      </div>
    </Dialog>
  );

  if (step === 'noOtp') return (
    <Dialog title="Continue without the OTP?" onClose={onClose}>
      {summary}
      {canOverride ? (
        <>
          <p>Only if you are sure the number is theirs. This is saved in the booking history and the activity log with your name, and the phone stays unverified.</p>
          <div className="list" role="radiogroup" aria-label="Reason">
            {NO_OTP_REASONS.map((r) => <label key={r} className="lrow click" style={{ gap: 10 }}><input type="radio" name="noOtpWhy" checked={why === r} onChange={() => setWhy(r)} /> {r}</label>)}
          </div>
          <div className="row" style={{ marginTop: 14, gap: 8 }}>
            <button className="btn primary" onClick={() => save(why, true)}>Book without the OTP</button>
            <button className="btn" onClick={() => setStep('otp')}>Back</button>
          </div>
        </>
      ) : (
        <>
          <p>Ask a manager or the owner. They can book the walk-in without the OTP, and it is recorded.</p>
          <p className="muted small">Or try "Send by SMS instead", or check the number with the customer.</p>
          <button className="btn" onClick={() => setStep('otp')}>Back</button>
        </>
      )}
    </Dialog>
  );

  return (
    <Dialog title={`Walk-in at ${loc.name}`} onClose={onClose}>
      <Field label="Phone" hint="10 digits. We send them an OTP to check the number." error={phone && !phoneOk && digits(phone).length > 9 ? 'Enter a 10-digit number' : undefined}>
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoFocus />
      </Field>
      {known
        ? <div className="alert" style={{ marginBottom: 12 }}><span><b>{known.name}</b> is a returning customer. {verified ? 'Their phone is verified, so no OTP is needed.' : 'Their phone is not verified yet, so we send an OTP once.'}</span></div>
        : <Field label="Name"><input type="text" value={name} onChange={(e) => setName(e.target.value)} /></Field>}
      <Field label="Workspace"><select value={productId} onChange={(e) => { setProductId(e.target.value); setSeat(''); }}>{products.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
      {free.length > 0 && <Field label="Seat"><select value={seat} onChange={(e) => setSeat(e.target.value)}><option value="">Any free seat</option>{free.map((s) => <option key={s}>{s}</option>)}</select></Field>}
      <p className="money">{inr(price)} + GST</p>
      <div className="row">
        {known && verified
          ? <button className="btn primary" disabled={!valid} onClick={() => save('verified')}>Book and check in</button>
          : <button className="btn primary" disabled={!valid} onClick={() => send('WhatsApp')}>Send OTP on WhatsApp</button>}
        <button className="btn" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}

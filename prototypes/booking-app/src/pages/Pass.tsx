import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Share2, X, ScanLine, CheckCircle2, XCircle, Wifi, Copy } from 'lucide-react';
import { checkInCode, checkInGuest, checkInOpensAt, longDay, seatsOf, useDb, validateCheckIn, type Booking, type Db } from '@cowos/proto-shared';
import { Logo, QrArt, Sheet, getNow, setClockOffset, clockOffset, useBrand, useCustomer, useTick, useToast, locOf } from '../lib';
import { checkInNow } from '../flow';

const ATTEMPTS = 'cowos-proto-checkin-attempts';
/** FR-BA-048: 10 attempts per pass in 10 minutes. */
function attempt(key: string): boolean {
  const all: Record<string, number[]> = JSON.parse(localStorage.getItem(ATTEMPTS) ?? '{}');
  const now = Date.now();
  const list = (all[key] ?? []).filter((t) => now - t < 600000);
  if (list.length >= 10) return false;
  list.push(now); all[key] = list; localStorage.setItem(ATTEMPTS, JSON.stringify(all));
  return true;
}

/** C39: getting here before check-in; the WiFi and house rules once checked in, so the first question at the desk is already answered. */
export function OnArrival({ db, b, checkedIn }: { db: Db; b: Booking; checkedIn: boolean }) {
  const toast = useToast();
  const me = useCustomer();
  const loc = locOf(db, b.productId);
  const rules = (loc.houseRules ?? []).map((r) => r.trim()).filter(Boolean);
  if (!checkedIn) return loc.arrival ? <div className="card" style={{ padding: 14, textAlign: 'left', margin: '14px 0' }}><b>Getting here</b><p className="small" style={{ margin: '4px 0 0' }}>{loc.arrival}</p></div> : null;
  // the pass link opens without sign-in and can be shared, so the WiFi shows only to the signed-in booker
  const mine = me?.id === b.customerId;
  if ((!loc.wifi?.name || !mine) && !rules.length) return null;
  return (
    <div className="card" style={{ padding: 14, textAlign: 'left', margin: '14px 0' }}>
      {loc.wifi?.name && mine && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Wifi size={20} style={{ flex: 'none' }} />
          <div style={{ flex: 1 }}><div className="small muted">WiFi</div><b>{loc.wifi.name}</b><div className="mono">{loc.wifi.password}</div></div>
          {loc.wifi.password && <button className="btn sm" onClick={() => { navigator.clipboard?.writeText(loc.wifi!.password); toast('WiFi password copied'); }}><Copy size={14} /> Copy</button>}
        </div>
      )}
      {rules.length > 0 && <><div className="small muted" style={{ marginTop: loc.wifi?.name && mine ? 12 : 0 }}>Good to know</div><ul className="small" style={{ margin: '4px 0 0', paddingLeft: 18 }}>{rules.map((r) => <li key={r}>{r}</li>)}</ul></>}
    </div>
  );
}

export function CheckInResult({ ok, reason, b, db, onClose }: { ok: boolean; reason: string; b?: Booking; db: Db; onClose: () => void }) {
  const p = b && db.products.find((x) => x.id === b.productId);
  return (
    <div className={`result ${ok ? 'ok' : 'no'}`} role="alertdialog" aria-label={ok ? 'Checked in' : 'Not checked in'}>
      <div>
        {ok ? <CheckCircle2 size={104} /> : <XCircle size={104} />}
        <h1 style={{ fontSize: '2rem', margin: '12px 0' }}>{ok ? 'You are checked in' : 'Not checked in'}</h1>
        {ok && b && <p style={{ fontSize: '1.25rem', margin: 0 }}>{p?.name}{b.seatLabel ? ` · ${b.seatLabel}` : ''}<br />{b.start === '00:00' ? 'Full access' : `${b.start}–${b.end}`}</p>}
        {!ok && <p style={{ fontSize: '1.125rem' }}>{reason}</p>}
        {ok && b && (() => { const w = locOf(db, b.productId).wifi; return w?.name ? <p style={{ fontSize: '1.125rem', marginTop: 16 }}>WiFi <b>{w.name}</b><br /><span className="mono">{w.password}</span></p> : null; })()}
        <button className="btn" style={{ marginTop: 24 }} onClick={onClose}>{ok ? 'Done' : 'Close'}</button>
      </div>
    </div>
  );
}

/** FR-BA-037, 046, 048: the full-screen pass with the check-in code and "Check in at the door". */
export function PassPage() {
  const { ref = '' } = useParams();
  const db = useDb();
  const nav = useNavigate();
  const toast = useToast();
  const brand = useBrand();
  useTick(1000);
  const b = db.bookings.find((x) => x.ref === ref);
  const [scan, setScan] = useState(false);
  const [res, setRes] = useState<{ ok: boolean; reason: string } | null>(null);
  const first = useRef(true); void first;
  // C40: a guest's own pass for a meeting room (?guest=<id>). It checks in the guest only, never the booker.
  const [sp] = useSearchParams();
  const gid = sp.get('guest');
  const guest = gid ? b?.guests?.find((g) => g.id === gid) : undefined;
  if (gid && (!b || !guest || b.status === 'Cancelled')) return (
    <main className="page"><h1 className="big">This guest pass isn't valid</h1><p className="muted">The booking was cancelled or you were taken off the guest list. Ask the person who invited you.</p></main>
  );
  if (!b || b.status === 'Cancelled' || b.status === 'Awaiting payment' || b.status === 'Pending') return (
    <main className="page"><h1 className="big">This pass isn't valid</h1><p className="muted">It was cancelled, changed or has ended. Open your latest pass from My bookings.</p><Link className="btn" to="/bookings">My bookings</Link></main>
  );
  const now = getNow();
  const code = checkInCode(b);
  // a guest can check in whether or not the booker has; the time window is the booking's
  const v = guest ? (guest.arrivedAt ? { ok: false, reason: 'Already checked in.' } : validateCheckIn(db, { ...b, status: 'Confirmed' }, now)) : validateCheckIn(db, b, now);
  const done = guest ? !!guest.arrivedAt : b.status === 'Checked in';
  const ended = b.status === 'Completed';
  const early = !v.ok && v.reason.startsWith('Too early');
  const seat = seatsOf(db, b.productId).find((s) => s.cell.label === b.seatLabel);
  const p = db.products.find((x) => x.id === b.productId)!;
  const cust = db.customers.find((c) => c.id === b.customerId)!;
  const [fn, ...rest] = cust.name.split(' ');
  const door = locOf(db, b.productId).selfCheckIn;

  function doorScan() {
    if (!attempt(b!.id)) { setScan(false); return setRes({ ok: false, reason: 'Too many tries. Wait a few minutes or ask at the desk.' }); }
    const r = guest ? validateCheckIn(db, { ...b!, status: 'Confirmed' }, getNow()) : validateCheckIn(db, b, getNow());
    if (r.ok) { if (guest) checkInGuest(b!.id, guest.id, 'door QR'); else checkInNow(b!.id, 'door QR'); }
    setScan(false); setRes(r);
  }

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <header className="topbar"><div className="topin"><button className="iconbtn" aria-label="Close pass" onClick={() => nav(-1)}><X size={22} /></button><h1 className="bartitle">{guest ? 'Guest pass' : 'Your entry pass'}</h1><span style={{ flex: 1 }} />
        <button className="iconbtn" aria-label="Share pass" onClick={() => { navigator.clipboard?.writeText(location.href); toast('Pass link copied'); }}><Share2 size={20} /></button></div></header>
      <main className="page" style={{ textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, margin: '8px 0 16px' }}><Logo size={34} /><b style={{ fontSize: '1.25rem' }}>{brand.name}</b></div>
        <div className="qrcard" style={{ opacity: early || ended ? 0.35 : 1 }}><QrArt value={code + b.ref + (guest?.id ?? '')} /></div>
        {!guest && <><div style={{ margin: '14px 0 4px', fontSize: '.8125rem', letterSpacing: '.08em', color: 'var(--muted)', fontWeight: 600 }}>ENTRY CODE</div>
        <div className="code" aria-label={`Check-in code ${code.split('').join(' ')}`}>{code.slice(0, 3)} {code.slice(3)}</div></>}
        {done ? <div className="tag ok" style={{ marginTop: 8 }}>Checked in {guest ? guest.arrivedAt : b.checkedInAt ?? ''}</div> : early ? <div className="tag warn" style={{ marginTop: 8 }}>Check-in opens at {checkInOpensAt(db, b)}</div> : ended ? <div className="tag">This booking has ended</div> : v.ok ? <div className="tag ok" style={{ marginTop: 8 }}>Check-in is open</div> : <div className="tag bad" style={{ marginTop: 8 }}>{v.reason}</div>}
        {guest ? <><h2 style={{ fontSize: '1.625rem', margin: '16px 0 4px' }}>{guest.name.split(' ')[0]} {guest.name.split(' ').slice(1).map((x) => x[0] + '.').join(' ')}</h2><div className="small muted">Guest of {fn} {rest.map((x) => x[0] + '.').join(' ')}</div></>
          : <h2 style={{ fontSize: '1.625rem', margin: '16px 0 4px' }}>{fn} {rest.map((x) => x[0] + '.').join(' ')}</h2>}
        <div className="muted">{longDay(b.date)}{b.endDate ? ` to ${longDay(b.endDate)}` : ` · ${b.start}–${b.end}`}</div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', margin: '12px 0', flexWrap: 'wrap' }}>
          {b.seatLabel && <span className="metaitem">{p.type === 'Meeting room' ? 'Room' : 'Seat'} {b.seatLabel}</span>}
          {seat && <span className="metaitem">{seat.floorName}</span>}
          <span className="metaitem">{p.type === 'Hot desk' ? 'Day pass' : p.name}</span>
        </div>
        <p className="muted small">{guest ? 'Show this at the front desk, or give your name. ' : 'Show this at the front desk. '}Check-in opens {locOf(db, b.productId).checkInWindowMins} minutes before your start time.</p>
        {door && !done && <button className="btn primary block" onClick={() => setScan(true)}><ScanLine size={18} /> Check in at the door</button>}
        <OnArrival db={db} b={b} checkedIn={done} />
        <details className="demo" style={{ textAlign: 'left' }}><summary>Prototype: clock</summary>Now it is {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}{clockOffset() ? ' (shifted)' : ''}.
          <div><button className="btn sm" onClick={() => { const s = new Date(`${b.date}T${b.start === '00:00' ? '09:00' : b.start}:00`).getTime(); setClockOffset(s - 10 * 60000 - Date.now()); }}>Set time to 10 min before start</button> <button className="btn sm" onClick={() => setClockOffset(0)}>Real time</button></div></details>
      </main>
      {scan && (
        <Sheet title="Scan the door QR" onClose={() => setScan(false)}>
          <div className="photo" style={{ height: 200, background: '#111', color: '#aaa' }}><span><ScanLine size={36} /><br />Camera view (simulated). Point at the QR at the door.</span></div>
          <button className="btn primary block" onClick={doorScan}>Scan the door QR</button>
          <p className="small muted">No sign-in needed: your pass identifies the booking. The door code must belong to {brand.name} and the check-in window must be open.</p>
        </Sheet>
      )}
      {res && <CheckInResult ok={res.ok} reason={res.reason} b={b} db={db} onClose={() => setRes(null)} />}
    </div>
  );
}
